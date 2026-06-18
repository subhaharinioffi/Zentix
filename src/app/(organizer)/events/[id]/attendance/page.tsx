'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { eventsApi } from '@/services/api';
import { Event } from '@/lib/types';
import { Users, Clock, CheckCircle, Activity } from 'lucide-react';
import styles from './attendance.module.css';

interface Attendee {
    registrationId: number;
    user: {
        name: string;
        phone: string;
    };
    timestamp: string;
}

const MILESTONES = [10, 25, 50, 100, 200, 500];

export default function AttendancePage() {
    const { id } = useParams();
    const [event, setEvent] = useState<Event | null>(null);
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [milestone, setMilestone] = useState<string | null>(null);
    const [totalRegistered, setTotalRegistered] = useState(0);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        loadEventDetails();
        connectWebSocket();

        return () => {
            if (wsRef.current) wsRef.current.close();
        };
    }, [id]);

    // Show milestone banner briefly
    useEffect(() => {
        const count = attendees.length;
        const hit = MILESTONES.find(m => m === count);
        if (hit) {
            setMilestone(`🎉 ${hit} check-ins reached!`);
            setTimeout(() => setMilestone(null), 4000);
        }
    }, [attendees.length]);

    const loadEventDetails = async () => {
        try {
            const all = await eventsApi.getEvents();
            const found = all.data.find((e: Event) => e.id === Number(id));
            setEvent(found);
            // Mock total registrations for progress ring
            setTotalRegistered(Math.max(30, Math.floor(Math.random() * 100) + 20));
        } catch (e) {
            console.error(e);
        }
    };

    const connectWebSocket = () => {
        const ws = new WebSocket(`ws://localhost:3001/ws/attendance/${id}`);

        ws.onopen = () => {
            console.log('Connected to attendance stream');
        };

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'CHECK_IN') {
                const newAttendee = message.data;
                setAttendees(prev => [newAttendee, ...prev]);
            }
        };

        wsRef.current = ws;
    };

    if (!event) {
        return (
            <div className={styles.loading}>
                <Activity size={24} style={{ marginRight: '0.5rem', animation: 'spin 2s linear infinite' }} />
                Loading event...
            </div>
        );
    }

    const checkInRate = totalRegistered > 0 ? Math.round((attendees.length / totalRegistered) * 100) : 0;
    const circumference = 2 * Math.PI * 48; // r=48
    const dashOffset = circumference - (circumference * Math.min(checkInRate, 100)) / 100;

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.headerCard}>
                <div className={styles.headerLeft}>
                    <h1 className={styles.headerTitle}>{event.title}</h1>
                    <p className={styles.headerSubtitle}>Live Attendance Monitor</p>
                </div>
                <div className={styles.liveBadge}>
                    <span className={styles.liveDot} />
                    Live
                </div>
            </div>

            {/* Milestone Banner */}
            {milestone && (
                <div className={styles.milestone}>{milestone}</div>
            )}

            {/* Stats Row */}
            <div className={styles.statsGrid}>
                {/* Big Counter */}
                <div className={styles.counterCard}>
                    <div className={styles.counterLabel}>Live Check-ins</div>
                    <div className={styles.counterValue}>{attendees.length}</div>
                    <div className={styles.counterSubtext}>
                        of {totalRegistered} registered
                    </div>
                </div>

                {/* Progress Ring */}
                <div className={styles.progressCard}>
                    <div className={styles.progressRing}>
                        <svg className={styles.progressRingSvg} viewBox="0 0 120 120">
                            <defs>
                                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#6c5ce7" />
                                    <stop offset="100%" stopColor="#00cec9" />
                                </linearGradient>
                            </defs>
                            <circle className={styles.progressBg} cx="60" cy="60" r="48" />
                            <circle
                                className={styles.progressFill}
                                cx="60"
                                cy="60"
                                r="48"
                                strokeDasharray={circumference}
                                strokeDashoffset={dashOffset}
                            />
                        </svg>
                        <div className={styles.progressPercent}>{checkInRate}%</div>
                    </div>
                    <div className={styles.progressLabel}>Check-in Rate</div>
                </div>

                {/* Quick Stats */}
                <div className={styles.rateCard}>
                    <div className={styles.rateItem}>
                        <span className={styles.rateLabel}>Registered</span>
                        <span className={styles.rateValue}>{totalRegistered}</span>
                    </div>
                    <div className={styles.rateItem}>
                        <span className={styles.rateLabel}>Checked In</span>
                        <span className={styles.rateValue}>{attendees.length}</span>
                    </div>
                    <div className={styles.rateItem}>
                        <span className={styles.rateLabel}>No-show</span>
                        <span className={styles.rateValue}>{Math.max(0, totalRegistered - attendees.length)}</span>
                    </div>
                </div>
            </div>

            {/* Real-time Feed */}
            <div className={styles.feedSection}>
                <div className={styles.feedHeader}>
                    <h2 className={styles.feedTitle}>
                        <Clock size={18} className={styles.feedIcon} />
                        Real-time Feed
                    </h2>
                    <span className={styles.feedCount}>
                        {attendees.length} check-in{attendees.length !== 1 ? 's' : ''}
                    </span>
                </div>

                <div className={styles.feedList}>
                    {attendees.length === 0 ? (
                        <div className={styles.emptyFeed}>
                            <div className={styles.emptyPulse} />
                            <p>Waiting for check-ins...</p>
                            <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
                                Attendees will appear here in real-time
                            </p>
                        </div>
                    ) : (
                        attendees.map((attendee) => (
                            <div key={attendee.registrationId} className={styles.attendeeRow}>
                                <div className={styles.attendeeInfo}>
                                    <div className={styles.checkIconWrap}>
                                        <CheckCircle size={14} className={styles.checkIcon} />
                                    </div>
                                    <div>
                                        <p className={styles.attendeeName}>{attendee.user.name || 'Student'}</p>
                                        <p className={styles.attendeePhone}>{attendee.user.phone}</p>
                                    </div>
                                </div>
                                <span className={styles.attendeeTime}>
                                    {new Date(attendee.timestamp).toLocaleTimeString()}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
