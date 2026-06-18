'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { eventsApi } from '@/services/api';
import { Loader2, AlertTriangle, Plus, Trash2, Upload, User, Phone, FileText } from 'lucide-react';
import styles from './events-new.module.css';

interface Coordinator {
    name: string;
    phone: string;
    role: 'student' | 'staff';
}

export default function CreateEventPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<{ message: string; suggestion?: string } | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        venue_id: 1,
        date: '',
        start_time: '',
        end_time: '',
        category: 'Tech',
        brochure_url: '',
        rules: [] as string[],
        coordinators: [] as Coordinator[],
        payment_mode: 'free',
        registration_fee: 0,
        is_hard_copy_enabled: false,
        hard_copy_price: 0,
        special_prizes: [] as string[]
    });

    const [newRule, setNewRule] = useState('');
    const [newCoord, setNewCoord] = useState<Coordinator>({ name: '', phone: '', role: 'student' });

    const venues = [
        { id: 1, name: 'Main Auditorium' },
        { id: 2, name: 'Seminar Hall A' },
        { id: 3, name: 'Lab Complex' },
    ];

    const addRule = () => {
        if (newRule.trim()) {
            setFormData({ ...formData, rules: [...formData.rules, newRule.trim()] });
            setNewRule('');
        }
    };

    const removeRule = (idx: number) => {
        const newRules = [...formData.rules];
        newRules.splice(idx, 1);
        setFormData({ ...formData, rules: newRules });
    };

    const addCoordinator = () => {
        if (newCoord.name && newCoord.phone) {
            setFormData({ ...formData, coordinators: [...formData.coordinators, newCoord] });
            setNewCoord({ name: '', phone: '', role: 'student' });
        }
    };

    const removeCoordinator = (idx: number) => {
        const newCoords = [...formData.coordinators];
        newCoords.splice(idx, 1);
        setFormData({ ...formData, coordinators: newCoords });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const startIso = new Date(`${formData.date}T${formData.start_time}`).toISOString();
        const endIso = new Date(`${formData.date}T${formData.end_time}`).toISOString();

        try {
            await eventsApi.createEvent({
                title: formData.title,
                description: formData.description,
                venue_id: Number(formData.venue_id),
                start_time: startIso,
                end_time: endIso,
                category: formData.category,
                payment_mode: formData.payment_mode as any,
                registration_fee: formData.registration_fee,
                is_hard_copy_enabled: formData.is_hard_copy_enabled,
                hard_copy_price: formData.hard_copy_price,
                special_prizes: formData.special_prizes
                // In a real app, these would be handled by the backend
                // brochure_url: formData.brochure_url,
                // rules: formData.rules,
                // coordinators: formData.coordinators 
            });
            // Simulate saving the extra data if using mock
            router.push('/dashboard');
        } catch (err: any) {
            const data = err.response?.data;
            setError({
                message: data?.message || 'Failed to create event',
                suggestion: data?.suggestion
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Create New Event</h1>
                <p className={styles.subtitle}>Fill in the details to schedule your event.</p>
            </div>

            <div className={styles.card}>
                {error && (
                    <div className={styles.error}>
                        <AlertTriangle style={{ height: '1.25rem', width: '1.25rem', marginRight: '0.5rem' }} />
                        <span>{error.message}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Basic Info */}
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Basic Information</h3>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Event Title</label>
                            <input
                                type="text"
                                required
                                className={styles.input}
                                placeholder="e.g. Tech Symposium 2024"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Description</label>
                            <textarea
                                required
                                className={styles.textarea}
                                placeholder="Provide a brief description..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Category</label>
                                <select
                                    className={styles.select}
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="Tech">Tech</option>
                                    <option value="Cultural">Cultural</option>
                                    <option value="Workshop">Workshop</option>
                                    <option value="Hackathon">Hackathon</option>
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Venue</label>
                                <select
                                    className={styles.select}
                                    value={formData.venue_id}
                                    onChange={(e) => setFormData({ ...formData, venue_id: Number(e.target.value) })}
                                >
                                    {venues.map(v => (
                                        <option key={v.id} value={v.id}>{v.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Date</label>
                                <input
                                    type="date"
                                    required
                                    className={styles.input}
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Start Time</label>
                                <input
                                    type="time"
                                    required
                                    className={styles.input}
                                    value={formData.start_time}
                                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>End Time</label>
                                <input
                                    type="time"
                                    required
                                    className={styles.input}
                                    value={formData.end_time}
                                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Brochure URL (PDF)</label>
                            <div style={{ position: 'relative' }}>
                                <Upload size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)' }} />
                                <input
                                    type="url"
                                    className={styles.input}
                                    style={{ paddingLeft: '2.5rem' }}
                                    placeholder="https://..."
                                    value={formData.brochure_url}
                                    onChange={(e) => setFormData({ ...formData, brochure_url: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>


                    {/* Payment & Certificates */}
                    <div className={styles.section} style={{ marginTop: '2rem' }}>
                        <h3 className={styles.sectionTitle}>Payment & Certificates</h3>

                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Event Type</label>
                                <select
                                    className={styles.select}
                                    value={formData.payment_mode || 'free'}
                                    onChange={(e) => setFormData({ ...formData, payment_mode: e.target.value as any })}
                                >
                                    <option value="free">Free Event</option>
                                    <option value="paid">Paid Entry</option>
                                    <option value="pass_only">Pass Only</option>
                                </select>
                            </div>

                            {(formData.payment_mode === 'paid' || formData.payment_mode === 'pass_only') && (
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Registration Fee (₹)</label>
                                    <input
                                        type="number" min="0" className={styles.input}
                                        value={formData.registration_fee || ''}
                                        onChange={(e) => setFormData({ ...formData, registration_fee: Number(e.target.value) })}
                                    />
                                </div>
                            )}
                        </div>

                        <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                            <label className={styles.checkboxLabel} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input
                                    type="checkbox"
                                    checked={formData.is_hard_copy_enabled || false}
                                    onChange={(e) => setFormData({ ...formData, is_hard_copy_enabled: e.target.checked })}
                                />
                                Enable Hard Copy Certificates
                            </label>
                        </div>

                        {formData.is_hard_copy_enabled && (
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Certificate Price (₹)</label>
                                <input
                                    type="number" min="0" className={styles.input}
                                    value={formData.hard_copy_price || ''}
                                    onChange={(e) => setFormData({ ...formData, hard_copy_price: Number(e.target.value) })}
                                />
                            </div>
                        )}
                    </div>

                    {/* Special Prizes */}
                    <div className={styles.section} style={{ marginTop: '2rem' }}>
                        <h3 className={styles.sectionTitle}>Special Prizes</h3>
                        <div className={styles.rulesContainer}>
                            {(formData.special_prizes || []).map((prize, idx) => (
                                <div key={idx} className={styles.ruleItem}>
                                    <span style={{ color: 'gold', marginRight: '0.5rem' }}>🏆</span>
                                    <span>{prize}</span>
                                    <button type="button" onClick={() => {
                                        const newPrizes = [...(formData.special_prizes || [])];
                                        newPrizes.splice(idx, 1);
                                        setFormData({ ...formData, special_prizes: newPrizes });
                                    }} className={styles.removeBtn}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className={styles.addRuleRow}>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="e.g. Best UI/UX Design"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const val = e.currentTarget.value.trim();
                                        if (val) {
                                            setFormData({ ...formData, special_prizes: [...(formData.special_prizes || []), val] });
                                            e.currentTarget.value = '';
                                        }
                                    }
                                }}
                            />
                            <button type="button" className={styles.addBtn} onClick={(e) => {
                                const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                if (input.value.trim()) {
                                    setFormData({ ...formData, special_prizes: [...(formData.special_prizes || []), input.value.trim()] });
                                    input.value = '';
                                }
                            }}>
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>
                    <div className={styles.section} style={{ marginTop: '2rem' }}>
                        <h3 className={styles.sectionTitle}>Rules & Regulations</h3>
                        <div className={styles.rulesContainer}>
                            {formData.rules.map((rule, idx) => (
                                <div key={idx} className={styles.ruleItem}>
                                    <FileText size={14} className={styles.ruleIcon} />
                                    <span>{rule}</span>
                                    <button type="button" onClick={() => removeRule(idx)} className={styles.removeBtn}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className={styles.addRuleRow}>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="Add a new rule..."
                                value={newRule}
                                onChange={(e) => setNewRule(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRule())}
                            />
                            <button type="button" onClick={addRule} className={styles.addBtn}>
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Coordinators */}
                    <div className={styles.section} style={{ marginTop: '2rem' }}>
                        <h3 className={styles.sectionTitle}>Coordinators</h3>
                        <div className={styles.coordsContainer}>
                            {formData.coordinators.map((coord, idx) => (
                                <div key={idx} className={styles.coordItem}>
                                    <div className={styles.coordAvatar}>{coord.name.charAt(0)}</div>
                                    <div style={{ flex: 1 }}>
                                        <div className={styles.coordName}>{coord.name}</div>
                                        <div className={styles.coordDetails}>
                                            <span>{coord.phone}</span> • <span style={{ textTransform: 'capitalize' }}>{coord.role}</span>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => removeCoordinator(idx)} className={styles.removeBtn}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className={styles.addCoordForm}>
                            <div className={styles.row}>
                                <input
                                    type="text" className={styles.input} placeholder="Name"
                                    value={newCoord.name} onChange={(e) => setNewCoord({ ...newCoord, name: e.target.value })}
                                />
                                <input
                                    type="text" className={styles.input} placeholder="Phone"
                                    value={newCoord.phone} onChange={(e) => setNewCoord({ ...newCoord, phone: e.target.value })}
                                />
                            </div>
                            <select
                                className={styles.select} style={{ marginTop: '0.5rem' }}
                                value={newCoord.role} onChange={(e) => setNewCoord({ ...newCoord, role: e.target.value as any })}
                            >
                                <option value="student">Student Coordinator</option>
                                <option value="staff">Staff Coordinator</option>
                            </select>
                            <button type="button" onClick={addCoordinator} className={styles.addBtnFull}>
                                <Plus size={16} /> Add Coordinator
                            </button>
                        </div>
                    </div>

                    <div className={styles.formActions}>
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className={styles.cancelButton}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={styles.submitButton}
                        >
                            {loading && <Loader2 className={styles['animate-spin']} size={16} />}
                            Publish Event
                        </button>
                    </div>
                </form>
            </div >
        </div >
    );
}
