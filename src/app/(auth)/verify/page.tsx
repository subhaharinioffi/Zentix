'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/services/api';
import { Loader2 } from 'lucide-react';
import styles from './verify.module.css';

function VerifyContent() {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams();
    const phone = searchParams.get('phone');

    useEffect(() => {
        if (!phone) {
            router.push('/login');
        }
    }, [phone, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone) return;

        setLoading(true);
        setError('');

        try {
            const { user, accessToken, refreshToken } = (await authApi.verifyOtp(phone, code)).data;

            // Store tokens
            localStorage.setItem('token', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));

            // Redirect based on role
            if (user.role === 'organizer') {
                router.push('/dashboard');
            } else {
                router.push('/feed');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Verify OTP</h1>
                    <p className={styles.subtitle}>
                        Code sent to <span className={styles.phoneNumber}>{phone}</span>
                    </p>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label htmlFor="otp" className={styles.label}>
                            Enter Code
                        </label>
                        <input
                            id="otp"
                            type="text"
                            placeholder="123456"
                            maxLength={6}
                            className={styles.input}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={styles.button}
                    >
                        {loading ? (
                            <Loader2 size={16} className={styles['animate-spin']} />
                        ) : (
                            'Verify & Login'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function VerifyPage() {
    return (
        <Suspense fallback={<div className={styles.container}><Loader2 className="animate-spin" /></div>}>
            <VerifyContent />
        </Suspense>
    );
}
