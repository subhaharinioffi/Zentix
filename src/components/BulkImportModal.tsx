'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, Check, AlertCircle, X, Download } from 'lucide-react';
import { eventsApi } from '@/services/api';
import styles from './BulkImportModal.module.css';
import { useToast } from '@/components/Toast';

interface BulkImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function BulkImportModal({ isOpen, onClose, onSuccess }: BulkImportModalProps) {
    const { showToast } = useToast();
    const [step, setStep] = useState<'upload' | 'preview' | 'uploading'>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [previewData, setPreviewData] = useState<any[]>([]);
    const [errors, setErrors] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
            parseCSV(selected);
        }
    };

    const parseCSV = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (!text) return;

            const lines = text.split('\n');
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

            const data = [];
            const errs = [];

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                // Handle basic CSV logic (handling commas inside quotes is tricky, simple split for now)
                // For a robust solution, we'd use a library, but sticking to simple regex for this MVP
                const values = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.trim().replace(/^"|"$/g, ''));

                if (values.length < headers.length) {
                    errs.push(`Row ${i + 1}: Missing fields`);
                    continue;
                }

                const entry: any = {};
                headers.forEach((h, idx) => {
                    entry[h] = values[idx];
                });

                // Validation
                if (!entry.title || !entry.date) {
                    errs.push(`Row ${i + 1}: Title and Date are required`);
                } else {
                    // Transform to API format
                    data.push({
                        title: entry.title,
                        description: entry.description || '',
                        venue_id: parseInt(entry.venue_id) || 1,
                        start_time: new Date(entry.date + 'T09:00:00Z').toISOString(),
                        end_time: new Date(entry.date + 'T17:00:00Z').toISOString(),
                        category: entry.category || 'Tech',
                    });
                }
            }

            setPreviewData(data);
            setErrors(errs);
            setStep('preview');
        };
        reader.readAsText(file);
    };

    const downloadTemplate = () => {
        const headers = ['title', 'date', 'description', 'venue_id', 'category'];
        const sample = ['Sample Event,2026-03-15,Description here,1,Tech'];
        const blob = new Blob([[headers.join(','), ...sample].join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'events_template.csv';
        a.click();
    };

    const handleUpload = async () => {
        setStep('uploading');
        try {
            const res = await eventsApi.importEvents(previewData);
            if (res.success) {
                showToast(res.message, 'success');
                onSuccess();
                onClose();
            } else {
                showToast('Upload failed', 'error');
            }
        } catch (e) {
            showToast('Error uploading events', 'error');
        } finally {
            setStep('preview');
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h2>Import Events</h2>
                    <button onClick={onClose} className={styles.closeBtn}><X size={20} /></button>
                </div>

                {step === 'upload' && (
                    <div className={styles.body}>
                        <div
                            className={styles.dropzone}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload size={40} className={styles.icon} />
                            <p>Click to upload CSV</p>
                            <span className={styles.hint}>Supported format: .csv</span>
                        </div>
                        <input
                            type="file"
                            accept=".csv"
                            hidden
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />

                        <button onClick={downloadTemplate} className={styles.templateBtn}>
                            <Download size={16} /> Download Template
                        </button>
                    </div>
                )}

                {step === 'preview' && (
                    <div className={styles.body}>
                        <div className={styles.stats}>
                            <span className={styles.statGood}><Check size={14} /> {previewData.length} valid</span>
                            {errors.length > 0 && (
                                <span className={styles.statBad}><AlertCircle size={14} /> {errors.length} errors</span>
                            )}
                        </div>

                        <div className={styles.tableWrapper}>
                            <table className={styles.previewTable}>
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Date</th>
                                        <th>Category</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {previewData.slice(0, 5).map((row, i) => (
                                        <tr key={i}>
                                            <td>{row.title}</td>
                                            <td>{row.start_time.split('T')[0]}</td>
                                            <td>{row.category}</td>
                                        </tr>
                                    ))}
                                    {previewData.length > 5 && (
                                        <tr><td colSpan={3} className={styles.moreRow}>...and {previewData.length - 5} more</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className={styles.actions}>
                            <button onClick={() => setStep('upload')} className={styles.secondaryBtn}>Back</button>
                            <button
                                onClick={handleUpload}
                                className={styles.primaryBtn}
                                disabled={previewData.length === 0}
                            >
                                Import {previewData.length} Events
                            </button>
                        </div>
                    </div>
                )}

                {step === 'uploading' && (
                    <div className={styles.loadingBody}>
                        <div className={styles.spinner} />
                        <p>Importing events...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
