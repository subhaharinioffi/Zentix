'use client';

import { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldCheck, Loader2, CreditCard } from 'lucide-react';
import styles from './PaymentModal.module.css';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    amount: number;
    eventName: string;
}

export default function PaymentModal({ isOpen, onClose, onSuccess, amount, eventName }: PaymentModalProps) {
    const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');

    useEffect(() => {
        if (isOpen) setStep('details');
    }, [isOpen]);

    if (!isOpen) return null;

    const handlePay = () => {
        setStep('processing');
        setTimeout(() => {
            setStep('success');
            setTimeout(() => {
                onSuccess();
            }, 1500);
        }, 2000);
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <button onClick={onClose} className={styles.closeBtn} disabled={step !== 'details'}>
                    <X size={20} />
                </button>

                {step === 'details' && (
                    <>
                        <div className={styles.header}>
                            <div className={styles.iconBg}>
                                <ShieldCheck size={32} />
                            </div>
                            <h2>Secure Payment</h2>
                            <p>Complete your registration for <strong>{eventName}</strong></p>
                        </div>

                        <div className={styles.bill}>
                            <div className={styles.billRow}>
                                <span>Total Amount</span>
                                <span className={styles.amount}>₹{amount}</span>
                            </div>
                        </div>

                        <div className={styles.methods}>
                            <p className={styles.methodTitle}>Select Payment Method (Demo)</p>
                            <div className={`${styles.method} ${styles.selected}`}>
                                <CreditCard size={20} />
                                <span>UPI / Card / NetBanking</span>
                                <div className={styles.radio} />
                            </div>
                        </div>

                        <button onClick={handlePay} className={styles.payBtn}>
                            Pay ₹{amount}
                        </button>
                        <p className={styles.secureText}>
                            <ShieldCheck size={12} /> 100% Secure Transaction (Demo Mode)
                        </p>
                    </>
                )}

                {step === 'processing' && (
                    <div className={styles.statusState}>
                        <Loader2 size={48} className={styles.spin} />
                        <h3>Processing Payment...</h3>
                        <p>Please do not close this window.</p>
                    </div>
                )}

                {step === 'success' && (
                    <div className={styles.statusState}>
                        <CheckCircle2 size={48} className={styles.successIcon} />
                        <h3>Payment Successful!</h3>
                        <p>Redirecting to your ticket...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
