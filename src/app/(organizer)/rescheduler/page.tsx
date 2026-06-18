'use client';

import { useEffect, useState } from 'react';
import { reschedulerApi, eventsApi } from '@/services/api';
import { Clock, AlertTriangle, CheckCircle, ArrowRight, Zap, MapPin, RefreshCw, Bell, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './rescheduler.module.css';

interface Suggestion {
    id: string; type: string; description: string; risk: string;
    affected_events: number; changes: any[];
    recovered_minutes?: number; alt_venue?: any;
}

export default function ReschedulerPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
    const [delayMinutes, setDelayMinutes] = useState(30);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [cascadeImpact, setCascadeImpact] = useState<any[]>([]);
    const [analysisData, setAnalysisData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [applying, setApplying] = useState(false);
    const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);
    const [result, setResult] = useState<any>(null);
    const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);

    useEffect(() => {
        eventsApi.getEvents().then(res => {
            const data = res.data || res;
            setEvents(Array.isArray(data) ? data : []);
        });
    }, []);

    const handleAnalyze = async () => {
        if (!selectedEventId) return;
        setLoading(true);
        setResult(null);
        setSuggestions([]);

        try {
            const res = await reschedulerApi.analyze({
                affected_event_id: selectedEventId,
                delay_minutes: delayMinutes,
            });

            if (res.success) {
                setSuggestions(res.data.suggestions);
                setCascadeImpact(res.data.cascade_impact);
                setAnalysisData(res.data);
            }
        } catch (e: any) {
            console.error(e);
            if (e.response?.status === 403) {
                alert("Access Denied: You are currently logged in as a Participant. Please log out and sign in with an Organizer account (e.g., admin@iith.edu).");
                // Optional: Redirect to login if you want to be aggressive
                // window.location.href = '/login';
            } else {
                alert(e.message || "An error occurred during analysis.");
            }
        } finally { setLoading(false); }
    };

    const handleApply = async (suggestion: Suggestion) => {
        setApplying(true);
        try {
            const res = await reschedulerApi.apply({
                changes: suggestion.changes,
                notify_participants: true,
            });

            if (res.success) {
                setResult(res.data);
                setSuggestions([]);
            }
        } catch (e) { console.error(e); }
        finally { setApplying(false); }
    };

    const getRiskColor = (risk: string) => {
        if (risk === 'low') return '#00b894';
        if (risk === 'medium') return '#fdcb6e';
        return '#ff6b6b';
    };

    const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerIcon}><Zap size={28} /></div>
                <h1 className={styles.title}>Smart Event Rescheduler</h1>
                <p className={styles.subtitle}>Inauguration delayed? Let AI analyze the cascade impact and suggest optimal rescheduling.</p>
            </div>

            {/* Input Panel */}
            <div className={styles.inputCard}>
                <h2 className={styles.cardTitle}><Clock size={18} /> Report a Delay</h2>

                <div className={styles.formGrid}>
                    <div className={styles.field}>
                        <label className={styles.label}>Delayed Event</label>
                        <select
                            value={selectedEventId || ''}
                            onChange={(e) => setSelectedEventId(Number(e.target.value))}
                            className={styles.select}
                        >
                            <option value="">Select an event...</option>
                            {events.map(ev => (
                                <option key={ev.id} value={ev.id}>
                                    {ev.title} — {formatTime(ev.start_time)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>Delay Duration (minutes)</label>
                        <div className={styles.delayInput}>
                            {[15, 30, 45, 60].map(m => (
                                <button
                                    key={m}
                                    onClick={() => setDelayMinutes(m)}
                                    className={`${styles.delayChip} ${delayMinutes === m ? styles.delayChipActive : ''}`}
                                >
                                    {m}min
                                </button>
                            ))}
                            <input
                                type="number"
                                value={delayMinutes}
                                onChange={(e) => setDelayMinutes(Number(e.target.value))}
                                className={styles.delayCustom}
                                min={5}
                                max={240}
                            />
                        </div>
                    </div>
                </div>

                <button onClick={handleAnalyze} className={styles.analyzeBtn} disabled={!selectedEventId || loading}>
                    {loading ? <><RefreshCw size={16} className={styles.spin} /> Analyzing...</> : <><Zap size={16} /> Analyze Impact</>}
                </button>
            </div>

            {/* Impact Summary */}
            {analysisData && (
                <div className={styles.impactCard}>
                    <h2 className={styles.cardTitle}><AlertTriangle size={18} /> Cascade Impact</h2>
                    <div className={styles.impactStats}>
                        <div className={styles.impactStat}>
                            <span className={styles.impactValue}>{cascadeImpact.length}</span>
                            <span className={styles.impactLabel}>Events Affected</span>
                        </div>
                        <div className={styles.impactStat}>
                            <span className={styles.impactValue}>{analysisData.total_affected_registrations}</span>
                            <span className={styles.impactLabel}>Students Impacted</span>
                        </div>
                        <div className={styles.impactStat}>
                            <span className={styles.impactValue}>{delayMinutes}min</span>
                            <span className={styles.impactLabel}>Delay Amount</span>
                        </div>
                    </div>

                    {/* Affected events timeline */}
                    <div className={styles.timeline}>
                        {cascadeImpact.map((c: any, i: number) => (
                            <div key={c.event.id} className={styles.timelineItem}>
                                <div className={styles.timelineDot} />
                                <div className={styles.timelineContent}>
                                    <span className={styles.timelineTitle}>{c.event.title}</span>
                                    <span className={styles.timelineTime}>
                                        {formatTime(c.original_start)} → {formatTime(c.delayed_start)}
                                        <span className={styles.timelineDelay}>+{c.delay_minutes}min</span>
                                    </span>
                                    <span className={styles.timelineRegs}>{c.registered_count} registered</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Suggestions */}
            {suggestions.length > 0 && (
                <div className={styles.suggestionsCard}>
                    <h2 className={styles.cardTitle}><Zap size={18} /> Suggested Solutions</h2>

                    {suggestions.map(s => (
                        <div
                            key={s.id}
                            className={`${styles.suggestion} ${selectedSuggestion === s.id ? styles.suggestionSelected : ''}`}
                            onClick={() => setSelectedSuggestion(s.id)}
                        >
                            <div className={styles.suggestionHeader}>
                                <div className={styles.suggestionType}>{s.type}</div>
                                <div className={styles.suggestionRisk} style={{ background: getRiskColor(s.risk) + '22', color: getRiskColor(s.risk), borderColor: getRiskColor(s.risk) + '44' }}>
                                    {s.risk} risk
                                </div>
                            </div>
                            <p className={styles.suggestionDesc}>{s.description}</p>

                            {/* Expandable changes */}
                            {s.changes.length > 0 && (
                                <>
                                    <button
                                        className={styles.expandBtn}
                                        onClick={(e) => { e.stopPropagation(); setExpandedSuggestion(expandedSuggestion === s.id ? null : s.id); }}
                                    >
                                        {expandedSuggestion === s.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                        {s.changes.length} change{s.changes.length !== 1 ? 's' : ''} — {s.affected_events} event{s.affected_events !== 1 ? 's' : ''}
                                    </button>

                                    {expandedSuggestion === s.id && (
                                        <div className={styles.changesList}>
                                            {s.changes.map((c: any, i: number) => (
                                                <div key={i} className={styles.changeItem}>
                                                    <span className={styles.changeTitle}>{c.event_title}</span>
                                                    {c.new_venue_name ? (
                                                        <span className={styles.changeDetail}><MapPin size={12} /> Move to {c.new_venue_name}</span>
                                                    ) : c.new_start ? (
                                                        <span className={styles.changeDetail}><Clock size={12} /> {formatTime(c.new_start)} — {formatTime(c.new_end)}</span>
                                                    ) : null}
                                                    <span className={styles.changeRegs}>{c.registered_count} students</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}

                            {selectedSuggestion === s.id && (
                                <button onClick={() => handleApply(s)} className={styles.applyBtn} disabled={applying}>
                                    {applying ? 'Applying...' : <><CheckCircle size={16} /> Apply & Notify Students</>}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Result */}
            {result && (
                <div className={styles.resultCard}>
                    <CheckCircle size={24} />
                    <div>
                        <strong>Reschedule Applied Successfully!</strong>
                        <p>{result.applied} event{result.applied !== 1 ? 's' : ''} updated. {result.notifications_sent} notification{result.notifications_sent !== 1 ? 's' : ''} sent to students.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
