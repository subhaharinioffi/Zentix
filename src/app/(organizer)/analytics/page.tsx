'use client';

import { useEffect, useState, useRef } from 'react';
import { eventsApi } from '@/services/api';
import { Loader2, TrendingUp, Users, Calendar, BarChart3, CheckCircle2, Activity } from 'lucide-react';
import styles from './analytics.module.css';

interface EventAnalytics {
    id: number;
    title: string;
    venue: string;
    venueCapacity: number;
    registrations: number;
    checkedIn: number;
    checkInRate: number;
    startTime: string;
}

interface Summary {
    totalEvents: number;
    totalRegistrations: number;
    totalCheckedIn: number;
    overallCheckInRate: number;
}

export default function AnalyticsPage() {
    const [events, setEvents] = useState<EventAnalytics[]>([]);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const res = await eventsApi.getAnalytics();
            if (res.success) {
                setEvents(res.data.events);
                setSummary(res.data.summary);
            }
        } catch (e) {
            console.error('Failed to load analytics', e);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !summary) {
        return (
            <div className={styles.loading}>
                <Loader2 size={24} style={{ marginRight: '0.5rem', animation: 'spin 1s linear infinite' }} />
                Loading analytics...
            </div>
        );
    }

    const maxRegistrations = Math.max(...events.map(e => e.registrations), 1);
    const donutCircumference = 2 * Math.PI * 60;
    const donutOffset = donutCircumference - (donutCircumference * summary.overallCheckInRate) / 100;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Analytics</h1>
                <p className={styles.subtitle}>Event performance and attendance insights.</p>
            </div>

            {/* Summary Cards */}
            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon} style={{ color: '#6c5ce7' }}><Calendar size={20} /></div>
                    <div className={styles.summaryLabel}>Total Events</div>
                    <div className={styles.summaryValue}>{summary.totalEvents}</div>
                </div>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon} style={{ color: '#00cec9' }}><Users size={20} /></div>
                    <div className={styles.summaryLabel}>Registrations</div>
                    <div className={styles.summaryValue}>{summary.totalRegistrations}</div>
                </div>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon} style={{ color: '#00b894' }}><CheckCircle2 size={20} /></div>
                    <div className={styles.summaryLabel}>Checked In</div>
                    <div className={styles.summaryValue}>{summary.totalCheckedIn}</div>
                </div>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon} style={{ color: '#fdcb6e' }}><Activity size={20} /></div>
                    <div className={styles.summaryLabel}>Check-in Rate</div>
                    <div className={styles.summaryValue}>{summary.overallCheckInRate}%</div>
                </div>
            </div>

            {/* Charts */}
            <div className={styles.chartsSection}>
                {/* Bar Chart — Registrations per Event */}
                <div className={styles.chartCard}>
                    <h3 className={styles.chartTitle}><BarChart3 size={16} /> Registrations by Event</h3>
                    <div className={styles.barChart}>
                        {events.map((ev, idx) => {
                            const pct = (ev.registrations / maxRegistrations) * 100;
                            return (
                                <div key={ev.id} className={styles.barRow} style={{ animationDelay: `${idx * 80}ms` }}>
                                    <span className={styles.barLabel} title={ev.title}>{ev.title}</span>
                                    <div className={styles.barTrack}>
                                        <div
                                            className={styles.barFill}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className={styles.barValue}>{ev.registrations}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Donut Chart — Overall Check-in Rate */}
                <div className={styles.chartCard}>
                    <h3 className={styles.chartTitle}>Overall Check-in Rate</h3>
                    <div className={styles.donutWrap}>
                        <svg className={styles.donutSvg} viewBox="0 0 160 160">
                            <defs>
                                <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#6c5ce7" />
                                    <stop offset="100%" stopColor="#00cec9" />
                                </linearGradient>
                            </defs>
                            <circle className={styles.donutBg} cx="80" cy="80" r="60" />
                            <circle
                                className={styles.donutFill}
                                cx="80" cy="80" r="60"
                                stroke="url(#donutGrad)"
                                strokeDasharray={donutCircumference}
                                strokeDashoffset={donutOffset}
                                transform="rotate(-90 80 80)"
                            />
                            <text className={styles.donutCenter} x="80" y="78" textAnchor="middle" dominantBaseline="middle">
                                {summary.overallCheckInRate}%
                            </text>
                            <text className={styles.donutCenterLabel} x="80" y="96" textAnchor="middle">
                                CHECK-IN
                            </text>
                        </svg>

                        <div className={styles.donutLegend}>
                            <div className={styles.legendItem}>
                                <span className={styles.legendDot} style={{ background: '#6c5ce7' }} />
                                Checked In ({summary.totalCheckedIn})
                            </div>
                            <div className={styles.legendItem}>
                                <span className={styles.legendDot} style={{ background: 'var(--border)' }} />
                                No-Show ({summary.totalRegistrations - summary.totalCheckedIn})
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Events Table */}
            <div className={styles.tableCard}>
                <h3 className={styles.tableTitle}>Event Breakdown</h3>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Event</th>
                            <th>Venue</th>
                            <th>Registered</th>
                            <th>Checked In</th>
                            <th>Rate</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map(ev => {
                            const rateColor = ev.checkInRate >= 70 ? '#00b894' : ev.checkInRate >= 40 ? '#fdcb6e' : '#e17055';
                            return (
                                <tr key={ev.id}>
                                    <td>{ev.title}</td>
                                    <td>{ev.venue}</td>
                                    <td>{ev.registrations}</td>
                                    <td>{ev.checkedIn}</td>
                                    <td>
                                        <span className={styles.progressMini}>
                                            <span className={styles.progressMiniFill} style={{ width: `${ev.checkInRate}%`, background: rateColor }} />
                                        </span>
                                        <span style={{ color: rateColor, fontWeight: 600 }}>{ev.checkInRate}%</span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
