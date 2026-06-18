'use client';

import { useState, useEffect } from 'react';

interface CountdownTimerProps {
    targetDate: string;
    className?: string;
}

export default function CountdownTimer({ targetDate, className }: CountdownTimerProps) {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isLive: false, isPast: false });

    useEffect(() => {
        const calculate = () => {
            const target = new Date(targetDate).getTime();
            const now = Date.now();
            const diff = target - now;

            if (diff <= 0) {
                // Event has started or ended
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isLive: diff > -7200000, isPast: diff <= -7200000 }); // 2hr window for "live"
                return;
            }

            setTimeLeft({
                days: Math.floor(diff / 86400000),
                hours: Math.floor((diff % 86400000) / 3600000),
                minutes: Math.floor((diff % 3600000) / 60000),
                seconds: Math.floor((diff % 60000) / 1000),
                isLive: false,
                isPast: false,
            });
        };

        calculate();
        const timer = setInterval(calculate, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    if (timeLeft.isPast) {
        return <span className={className} style={{ color: 'var(--muted-foreground)' }}>Event ended</span>;
    }

    if (timeLeft.isLive) {
        return (
            <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#00b894', fontWeight: 700 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00b894', animation: 'pulse 1.5s infinite' }} />
                LIVE NOW
            </span>
        );
    }

    const parts = [];
    if (timeLeft.days > 0) parts.push(`${timeLeft.days}d`);
    parts.push(`${String(timeLeft.hours).padStart(2, '0')}h`);
    parts.push(`${String(timeLeft.minutes).padStart(2, '0')}m`);
    parts.push(`${String(timeLeft.seconds).padStart(2, '0')}s`);

    return (
        <span className={className} style={{
            fontFamily: 'monospace',
            fontWeight: 700,
            fontSize: '0.875rem',
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
        }}>
            ⏱ {parts.join(' : ')}
        </span>
    );
}
