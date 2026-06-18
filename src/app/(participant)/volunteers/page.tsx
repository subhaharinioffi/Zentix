'use client';

import { useEffect, useState } from 'react';
import { volunteerApi } from '@/services/api';
import { Hand, Clock, Users, Gift, Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import styles from './volunteers.module.css';
import { cn } from '@/lib/utils';

export default function VolunteersPage() {
    const [calls, setCalls] = useState<any[]>([]);
    const [mySignups, setMySignups] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'browse' | 'my'>('browse');
    const [signupModal, setSignupModal] = useState<number | null>(null);
    const [signupMessage, setSignupMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [signedUpCallIds, setSignedUpCallIds] = useState<Set<number>>(new Set());

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [callsRes, signupsRes] = await Promise.all([
                volunteerApi.getCalls(),
                volunteerApi.getMySignups().catch(() => ({ success: true, data: [] })),
            ]);
            if (callsRes.success) setCalls(callsRes.data || []);
            if (signupsRes.success) {
                setMySignups(signupsRes.data || []);
                setSignedUpCallIds(new Set((signupsRes.data || []).map((s: any) => s.call_id)));
            }
        } catch (e) {
            console.error('Failed to load volunteer data', e);
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async () => {
        if (signupModal === null) return;
        setSubmitting(true);
        try {
            await volunteerApi.signup(signupModal, signupMessage || undefined);
            setSignupModal(null);
            setSignupMessage('');
            loadData();
        } catch (e: any) {
            alert(e?.response?.data?.message || 'Failed to sign up');
        } finally {
            setSubmitting(false);
        }
    };

    const getDaysLeft = (deadline: string) => {
        const diff = new Date(deadline).getTime() - Date.now();
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days;
    };

    const getStatusClass = (status: string) => {
        if (status === 'accepted') return styles.statusAccepted;
        if (status === 'rejected') return styles.statusRejected;
        return styles.statusPending;
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingSpinner}>
                    <div className={styles.spinner} />
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <span className={styles.headerIcon}>🙋</span>
                <h1 className={styles.title}>Volunteer Hub</h1>
                <p className={styles.subtitle}>
                    Help make campus events amazing! Sign up to volunteer, earn perks, and build your network.
                </p>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    className={cn(styles.tab, activeTab === 'browse' && styles.tabActive)}
                    onClick={() => setActiveTab('browse')}
                >
                    <Hand size={14} /> Open Calls
                </button>
                <button
                    className={cn(styles.tab, activeTab === 'my' && styles.tabActive)}
                    onClick={() => setActiveTab('my')}
                >
                    <CheckCircle size={14} /> My Signups ({mySignups.length})
                </button>
            </div>

            {activeTab === 'browse' ? (
                <>
                    {calls.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>📢</div>
                            <div className={styles.emptyText}>No volunteer calls yet</div>
                            <div className={styles.emptySubtext}>Check back when organizers post calls for help!</div>
                        </div>
                    ) : (
                        <div className={styles.callsGrid}>
                            {calls.map((call, idx) => {
                                const daysLeft = getDaysLeft(call.deadline);
                                const isExpired = daysLeft < 0;
                                const isFull = call.spots_left === 0;
                                const isSignedUp = signedUpCallIds.has(call.id);
                                const fillPct = call.slots > 0 ? Math.min(100, (call.filled / call.slots) * 100) : 0;

                                return (
                                    <div
                                        key={call.id}
                                        className={styles.callCard}
                                        style={{ animationDelay: `${idx * 80}ms` }}
                                    >
                                        <div className={styles.callHeader}>
                                            <div>
                                                <div className={styles.callTitle}>{call.title}</div>
                                                {call.event && (
                                                    <div className={styles.eventName}>
                                                        <Calendar size={11} /> {call.event.title}
                                                    </div>
                                                )}
                                            </div>
                                            <span className={styles.roleBadge}>{call.role}</span>
                                        </div>

                                        <div className={styles.callBody}>
                                            <p className={styles.callDesc}>{call.description}</p>
                                        </div>

                                        <div className={styles.callMeta}>
                                            <span className={styles.metaItem}>
                                                <Users size={12} />
                                                <span className={styles.metaValue}>{call.spots_left}</span> spots left
                                            </span>
                                            <span className={cn(styles.metaItem, daysLeft <= 2 && !isExpired && styles.deadlineUrgent)}>
                                                <Clock size={12} />
                                                {isExpired
                                                    ? 'Deadline passed'
                                                    : daysLeft === 0
                                                        ? 'Last day!'
                                                        : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`
                                                }
                                            </span>
                                        </div>

                                        {/* Slots progress bar */}
                                        <div className={styles.slotsBar}>
                                            <div className={styles.slotsLabel}>
                                                <span>{call.filled} / {call.slots} filled</span>
                                                <span>{Math.round(fillPct)}%</span>
                                            </div>
                                            <div className={styles.slotsTrack}>
                                                <div className={styles.slotsFill} style={{ width: `${fillPct}%` }} />
                                            </div>
                                        </div>

                                        {/* Perks */}
                                        {call.perks && (
                                            <div className={styles.perksBanner}>
                                                <Gift size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                                                {call.perks}
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className={styles.callActions}>
                                            {isSignedUp ? (
                                                <div className={styles.signedUpBadge}>
                                                    <CheckCircle size={16} /> Signed Up
                                                </div>
                                            ) : isFull ? (
                                                <div className={styles.fullBadge}>All spots filled</div>
                                            ) : isExpired ? (
                                                <div className={styles.fullBadge}>Deadline passed</div>
                                            ) : (
                                                <button
                                                    className={styles.signupBtn}
                                                    onClick={() => { setSignupModal(call.id); setSignupMessage(''); }}
                                                >
                                                    <Hand size={16} /> Volunteer Now
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            ) : (
                <>
                    {mySignups.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>📋</div>
                            <div className={styles.emptyText}>No signups yet</div>
                            <div className={styles.emptySubtext}>Browse open calls and sign up to help!</div>
                        </div>
                    ) : (
                        <div className={styles.callsGrid}>
                            {mySignups.map(signup => (
                                <div key={signup.id} className={styles.signupCard}>
                                    <div className={styles.signupInfo}>
                                        <div className={styles.signupCallTitle}>
                                            {signup.call?.title || 'Volunteer Call'}
                                        </div>
                                        <div className={styles.signupEventTitle}>
                                            {signup.call?.role && `${signup.call.role} · `}
                                            {signup.event?.title || 'Event'}
                                        </div>
                                    </div>
                                    <span className={cn(styles.statusBadge, getStatusClass(signup.status))}>
                                        {signup.status === 'accepted' && <CheckCircle size={12} />}
                                        {signup.status === 'rejected' && <XCircle size={12} />}
                                        {signup.status === 'pending' && <AlertCircle size={12} />}
                                        {' '}{signup.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Signup Modal */}
            {signupModal !== null && (
                <div className={styles.modal}>
                    <div className={styles.modalOverlay} onClick={() => setSignupModal(null)} />
                    <div className={styles.modalContent}>
                        <h3 className={styles.modalTitle}>🙋 Volunteer Signup</h3>
                        <p className={styles.modalSubtitle}>
                            Leave a message for the organizer (optional). Tell them why you&#39;d be a great volunteer!
                        </p>
                        <textarea
                            className={styles.modalTextarea}
                            placeholder="e.g. I've helped with events before and I'm great with people..."
                            value={signupMessage}
                            onChange={e => setSignupMessage(e.target.value)}
                        />
                        <div className={styles.modalActions}>
                            <button className={styles.modalCancel} onClick={() => setSignupModal(null)}>
                                Cancel
                            </button>
                            <button
                                className={styles.modalSubmit}
                                onClick={handleSignup}
                                disabled={submitting}
                            >
                                {submitting ? 'Signing up...' : 'Sign Up'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
