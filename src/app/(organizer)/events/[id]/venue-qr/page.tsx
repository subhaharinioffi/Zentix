'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { venueQRApi, eventsApi } from '@/services/api';
import { QrCode, RefreshCw, Maximize, Printer, Clock } from 'lucide-react';
import styles from './venue-qr.module.css';

export default function VenueQRPage() {
    const params = useParams();
    const eventId = Number(params.id);
    const [code, setCode] = useState('');
    const [eventTitle, setEventTitle] = useState('');
    const [expiresAt, setExpiresAt] = useState('');
    const [countdown, setCountdown] = useState(10);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchQR = useCallback(async () => {
        try {
            const res = await venueQRApi.getCode(eventId);
            if (res.success) {
                setCode(res.data.code);
                setEventTitle(res.data.event_title);
                setExpiresAt(res.data.expires_at);
                setCountdown(res.data.rotation_interval);
            }
        } catch (e) {
            console.error('Failed to fetch venue QR', e);
        } finally {
            setLoading(false);
        }
    }, [eventId]);

    useEffect(() => {
        fetchQR();
        // Auto-refresh every 10 seconds
        const interval = setInterval(fetchQR, 10000);
        return () => clearInterval(interval);
    }, [fetchQR]);

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) return 10;
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const toggleFullscreen = () => {
        if (!isFullscreen) {
            document.documentElement.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
        setIsFullscreen(!isFullscreen);
    };

    const handlePrint = () => window.print();

    // Generate QR as SVG using simple encoding
    const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(JSON.stringify({ event_id: eventId, code }))}`;

    if (loading) {
        return <div className={styles.loading}><RefreshCw size={24} className={styles.spin} /> Loading venue QR...</div>;
    }

    return (
        <div className={`${styles.container} ${isFullscreen ? styles.fullscreen : ''}`}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Venue QR — {eventTitle}</h1>
                    <p className={styles.subtitle}>Display this QR at the venue. It rotates every 10 seconds.</p>
                </div>
                <div className={styles.actions}>
                    <button onClick={toggleFullscreen} className={styles.actionBtn}>
                        <Maximize size={18} /> {isFullscreen ? 'Exit' : 'Fullscreen'}
                    </button>
                    <button onClick={handlePrint} className={styles.actionBtn}>
                        <Printer size={18} /> Print
                    </button>
                </div>
            </div>

            <div className={styles.qrCard}>
                <div className={styles.liveBadge}>
                    <span className={styles.liveDot} />
                    LIVE
                </div>

                <div className={styles.qrFrame}>
                    <img src={qrDataUrl} alt="Venue QR Code" className={styles.qrImage} />
                </div>

                <div className={styles.codeDisplay}>
                    <span className={styles.codeLabel}>Current Code</span>
                    <span className={styles.codeValue}>{code}</span>
                </div>

                <div className={styles.timerBar}>
                    <Clock size={14} />
                    <span>Rotates in {countdown}s</span>
                    <div className={styles.timerTrack}>
                        <div
                            className={styles.timerFill}
                            style={{ width: `${(countdown / 10) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className={styles.instructions}>
                <h3>📱 How it works</h3>
                <ol>
                    <li>Display this QR on a projector or screen at the venue</li>
                    <li>Participants scan with their phone camera</li>
                    <li>They get instantly checked in — no manual entry needed</li>
                    <li>QR code changes every 10 seconds to prevent screenshot sharing</li>
                </ol>
            </div>
        </div>
    );
}
