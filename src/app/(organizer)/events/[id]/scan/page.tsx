'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { checkInApi } from '@/services/api';
import { Camera, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import styles from './scan.module.css';

export default function QRScannerPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = Number(params.id);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);

    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.play();
            }
            setStream(mediaStream);
            setScanning(true);
        } catch (err) {
            console.error('Camera access denied:', err);
            setResult({ success: false, message: 'Camera access denied. Please allow camera permissions.' });
        }
    };

    const stopCamera = () => {
        stream?.getTracks().forEach(track => track.stop());
        setScanning(false);
    };

    // Simple QR code reading via periodic canvas capture
    // In production, use html5-qrcode library. For demo, we use manual input fallback.
    const [manualCode, setManualCode] = useState('');

    const handleManualCheckIn = async () => {
        if (!manualCode.trim()) return;
        setResult(null);

        try {
            const res = await checkInApi.checkInByQR(manualCode.trim());
            setResult({ success: true, message: res.message || 'Check-in successful!' });
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Check-in failed';
            setResult({ success: false, message: msg });
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>QR Scanner</h1>
                <p className={styles.subtitle}>Scan participant QR codes for instant check-in</p>
            </div>

            {/* Camera Viewfinder */}
            <div className={styles.scannerCard}>
                <div className={styles.viewfinder}>
                    <video ref={videoRef} className={styles.video} autoPlay playsInline muted />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                    <div className={styles.scanOverlay}>
                        <div className={styles.scanCorner} style={{ top: 0, left: 0 }} />
                        <div className={styles.scanCorner} style={{ top: 0, right: 0 }} />
                        <div className={styles.scanCorner} style={{ bottom: 0, left: 0 }} />
                        <div className={styles.scanCorner} style={{ bottom: 0, right: 0 }} />
                        <div className={styles.scanLine} />
                    </div>
                </div>

                {scanning && (
                    <div className={styles.scanStatus}>
                        <Camera size={16} />
                        <span>Point camera at QR code...</span>
                    </div>
                )}
            </div>

            {/* Manual Entry Fallback */}
            <div className={styles.manualCard}>
                <h3 className={styles.manualTitle}>Manual Check-in</h3>
                <p className={styles.manualSubtitle}>Enter the QR code hash manually</p>
                <div className={styles.manualInput}>
                    <input
                        type="text"
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value)}
                        placeholder="Enter QR code hash..."
                        className={styles.input}
                        onKeyDown={(e) => e.key === 'Enter' && handleManualCheckIn()}
                    />
                    <button onClick={handleManualCheckIn} className={styles.checkInBtn}>
                        Check In
                    </button>
                </div>
            </div>

            {/* Test Controls (Demo Only) */}
            <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--muted)', borderRadius: 'var(--radius)' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    ⚠️ Test Zone (Demo)
                </h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                        onClick={() => { setManualCode('HASH-101-USER1'); handleManualCheckIn(); }}
                        style={{ padding: '0.5rem', fontSize: '0.75rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        Simulate User 1 Scan
                    </button>
                    <button
                        onClick={() => { setManualCode('HASH-104-USER3'); handleManualCheckIn(); }}
                        style={{ padding: '0.5rem', fontSize: '0.75rem', background: '#e17055', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        Simulate User 3 Scan
                    </button>
                </div>
                <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                    Click to simulate scanning a valid student ticket.
                </p>
            </div>

            {/* Result Toast */}
            {result && (
                <div className={`${styles.resultCard} ${result.success ? styles.resultSuccess : styles.resultError}`}>
                    {result.success ? <CheckCircle size={24} /> : <XCircle size={24} />}
                    <span>{result.message}</span>
                </div>
            )}
        </div>
    );
}
