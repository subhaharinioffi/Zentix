'use client';

import { useEffect, useState } from 'react';
import { volunteerApi, eventsApi } from '@/services/api';
import {
    Hand, Plus, Users, Clock, CheckCircle, XCircle,
    AlertCircle, Calendar, Gift, ChevronDown, ChevronUp
} from 'lucide-react';
import styles from './volunteers.module.css';
import { cn } from '@/lib/utils';

export default function OrganizerVolunteersPage() {
    const [calls, setCalls] = useState<any[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [expandedCall, setExpandedCall] = useState<number | null>(null);
    const [signups, setSignups] = useState<Record<number, any[]>>({});

    // Form state
    const [eventId, setEventId] = useState<number>(0);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [role, setRole] = useState('');
    const [slots, setSlots] = useState(5);
    const [perks, setPerks] = useState('');
    const [deadline, setDeadline] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [callsRes, eventsRes] = await Promise.all([
                volunteerApi.getCalls(),
                eventsApi.getEvents(),
            ]);
            if (callsRes.success) setCalls(callsRes.data || []);
            if (eventsRes.data) setEvents(eventsRes.data || []);
        } catch (e) {
            console.error('Failed to load data', e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!eventId || !title || !description || !role || !deadline) return;
        setSubmitting(true);
        try {
            await volunteerApi.createCall({
                event_id: eventId,
                title,
                description,
                role,
                slots,
                perks: perks || undefined,
                deadline,
            });
            setShowForm(false);
            resetForm();
            loadData();
        } catch (e: any) {
            alert(e?.response?.data?.message || 'Failed to create call');
        } finally {
            setSubmitting(false);
        }
    };

    const resetForm = () => {
        setEventId(0);
        setTitle('');
        setDescription('');
        setRole('');
        setSlots(5);
        setPerks('');
        setDeadline('');
    };

    const loadSignups = async (callId: number) => {
        if (expandedCall === callId) {
            setExpandedCall(null);
            return;
        }
        try {
            const res = await volunteerApi.getSignups(callId);
            if (res.success) {
                setSignups(prev => ({ ...prev, [callId]: res.data || [] }));
            }
        } catch (e) {
            console.error('Failed to load signups', e);
        }
        setExpandedCall(callId);
    };

    const handleRespondSignup = async (signupId: number, action: 'accept' | 'reject', callId: number) => {
        try {
            await volunteerApi.respondToSignup(signupId, action);
            // Reload signups for this call
            const res = await volunteerApi.getSignups(callId);
            if (res.success) {
                setSignups(prev => ({ ...prev, [callId]: res.data || [] }));
            }
            loadData(); // refresh filled counts
        } catch (e) {
            console.error('Failed to respond', e);
        }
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
            <div className={styles.header}>
                <span className={styles.headerIcon}>📢</span>
                <h1 className={styles.title}>Volunteer Management</h1>
                <p className={styles.subtitle}>
                    Create volunteer calls for your events and manage applicants.
                </p>
            </div>

            {/* Create Call Button */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button className={styles.signupBtn} onClick={() => setShowForm(!showForm)} style={{ flex: 'none', padding: '0.625rem 1.25rem' }}>
                    <Plus size={16} /> {showForm ? 'Cancel' : 'New Call'}
                </button>
            </div>

            {/* Create Form */}
            {showForm && (
                <div className={styles.modalContent} style={{ marginBottom: '2rem', animation: 'modalIn 0.3s ease-out' }}>
                    <h3 className={styles.modalTitle}>Create Volunteer Call</h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Event</label>
                            <select
                                className={styles.modalTextarea}
                                style={{ minHeight: 'auto', resize: 'none' }}
                                value={eventId}
                                onChange={e => setEventId(Number(e.target.value))}
                            >
                                <option value={0}>Select an event...</option>
                                {events.map((ev: any) => (
                                    <option key={ev.id} value={ev.id}>{ev.title}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Call Title</label>
                            <input className={styles.modalTextarea} style={{ minHeight: 'auto', resize: 'none' }} placeholder="e.g. Stage Setup Crew" value={title} onChange={e => setTitle(e.target.value)} />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</label>
                            <textarea className={styles.modalTextarea} placeholder="Describe what volunteers will be doing..." value={description} onChange={e => setDescription(e.target.value)} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role Name</label>
                                <input className={styles.modalTextarea} style={{ minHeight: 'auto', resize: 'none' }} placeholder="e.g. Technical Crew" value={role} onChange={e => setRole(e.target.value)} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Slots</label>
                                <input className={styles.modalTextarea} style={{ minHeight: 'auto', resize: 'none' }} type="number" min={1} value={slots} onChange={e => setSlots(Number(e.target.value))} />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Perks (optional)</label>
                            <input className={styles.modalTextarea} style={{ minHeight: 'auto', resize: 'none' }} placeholder="e.g. Free lunch, certificate, event pass" value={perks} onChange={e => setPerks(e.target.value)} />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Signup Deadline</label>
                            <input className={styles.modalTextarea} style={{ minHeight: 'auto', resize: 'none' }} type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)} />
                        </div>

                        <button
                            className={styles.signupBtn}
                            onClick={handleCreate}
                            disabled={submitting || !eventId || !title || !description || !role || !deadline}
                        >
                            {submitting ? 'Creating...' : '🚀 Create Volunteer Call'}
                        </button>
                    </div>
                </div>
            )}

            {/* Calls List */}
            {calls.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📋</div>
                    <div className={styles.emptyText}>No volunteer calls yet</div>
                    <div className={styles.emptySubtext}>Create your first call to start recruiting volunteers!</div>
                </div>
            ) : (
                <div className={styles.callsGrid}>
                    {calls.map((call, idx) => {
                        const fillPct = call.slots > 0 ? Math.min(100, (call.filled / call.slots) * 100) : 0;
                        const isExpanded = expandedCall === call.id;
                        const callSignups = signups[call.id] || [];

                        return (
                            <div key={call.id} className={styles.callCard} style={{ animationDelay: `${idx * 80}ms` }}>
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

                                <div className={styles.slotsBar}>
                                    <div className={styles.slotsLabel}>
                                        <span>{call.filled} / {call.slots} filled</span>
                                        <span>{call.signup_count} applicant{call.signup_count !== 1 ? 's' : ''}</span>
                                    </div>
                                    <div className={styles.slotsTrack}>
                                        <div className={styles.slotsFill} style={{ width: `${fillPct}%` }} />
                                    </div>
                                </div>

                                <div className={styles.callActions}>
                                    <button
                                        className={styles.signupBtn}
                                        onClick={() => loadSignups(call.id)}
                                        style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                                    >
                                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        {isExpanded ? 'Hide' : 'View'} Signups
                                    </button>
                                </div>

                                {/* Expanded signups */}
                                {isExpanded && (
                                    <div style={{ padding: '0 1.5rem 1.5rem', borderTop: '1px solid var(--border)', marginTop: '0.5rem', paddingTop: '1rem' }}>
                                        {callSignups.length === 0 ? (
                                            <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', textAlign: 'center', padding: '1rem 0' }}>
                                                No signups yet
                                            </p>
                                        ) : (
                                            callSignups.map((signup: any) => (
                                                <div key={signup.id} className={styles.signupCard} style={{ marginBottom: '0.5rem' }}>
                                                    <div className={styles.signupInfo}>
                                                        <div className={styles.signupCallTitle}>{signup.user?.name || 'Anonymous'}</div>
                                                        {signup.message && (
                                                            <div className={styles.signupEventTitle}>&ldquo;{signup.message}&rdquo;</div>
                                                        )}
                                                    </div>
                                                    {signup.status === 'pending' ? (
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            <button
                                                                onClick={() => handleRespondSignup(signup.id, 'accept', call.id)}
                                                                style={{ padding: '0.375rem 0.75rem', background: 'rgba(0,184,148,0.15)', border: '1px solid rgba(0,184,148,0.3)', borderRadius: 'var(--radius)', color: 'var(--success)', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer' }}
                                                            >
                                                                <CheckCircle size={12} /> Accept
                                                            </button>
                                                            <button
                                                                onClick={() => handleRespondSignup(signup.id, 'reject', call.id)}
                                                                style={{ padding: '0.375rem 0.75rem', background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 'var(--radius)', color: 'var(--destructive)', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer' }}
                                                            >
                                                                <XCircle size={12} /> Reject
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className={cn(styles.statusBadge, signup.status === 'accepted' ? styles.statusAccepted : styles.statusRejected)}>
                                                            {signup.status}
                                                        </span>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
