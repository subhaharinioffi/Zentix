'use client';

import { useEffect, useState } from 'react';
import {
    LayoutDashboard, Users, Calendar, DollarSign, TrendingUp
} from 'lucide-react';
import { collegeAdminApi } from '@/services/api';
import styles from './dashboard.module.css'; // Will create this
import { format } from 'date-fns';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const res = await collegeAdminApi.getStats();
            if (res.success) {
                setStats(res.data);
            }
        } catch (err) {
            console.error('Failed to load stats', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading dashboard...</div>;
    if (!stats) return <div>Failed to load data.</div>;

    const cards = [
        { label: 'Total Events', value: stats.total_events, icon: Calendar, color: 'var(--primary)' },
        { label: 'Registrations', value: stats.total_registrations, icon: Users, color: '#00b894' },
        { label: 'Total Revenue', value: `₹${stats.total_revenue}`, icon: DollarSign, color: '#fdcb6e' },
        { label: 'Organizers', value: stats.total_organizers, icon: Users, color: '#6c5ce7' },
    ];

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>College Overview</h1>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                {cards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                        <div key={idx} style={{
                            background: 'var(--card)', padding: '1.5rem', borderRadius: 'var(--radius)',
                            border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem'
                        }}>
                            <div style={{
                                width: 50, height: 50, borderRadius: '50%', background: `${card.color}20`,
                                color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <Icon size={24} />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>{card.label}</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{card.value}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Events */}
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem' }}>Recent Events</h2>
            <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem' }}>Event Name</th>
                            <th style={{ padding: '1rem' }}>Date</th>
                            <th style={{ padding: '1rem' }}>Type</th>
                            <th style={{ padding: '1rem' }}>Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.recent_events.map((event: any) => (
                            <tr key={event.id} style={{ borderTop: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem' }}>{event.title}</td>
                                <td style={{ padding: '1rem' }}>{format(new Date(event.start_time), 'MMM do, yyyy')}</td>
                                <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{event.payment_mode}</td>
                                <td style={{ padding: '1rem' }}>
                                    {event.payment_mode === 'free' ? 'Free' : `₹${event.registration_fee}`}
                                </td>
                            </tr>
                        ))}
                        {stats.recent_events.length === 0 && (
                            <tr>
                                <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted-foreground)' }}>
                                    No events found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
