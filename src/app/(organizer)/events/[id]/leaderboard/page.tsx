'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { leaderboardApi, eventsApi } from '@/services/api';
import { Trophy, Medal, Users, TrendingUp, Star, Loader2 } from 'lucide-react';
import styles from './leaderboard.module.css';

interface IndividualScore {
    id: number; user_id: number; total: number; bonus: number;
    criteria_scores: Record<string, number>;
    user: { name: string };
    college: { name: string; short_name: string; color: string } | null;
}
interface CollegeRank { name: string; short_name: string; color: string; total: number; count: number; }

export default function LeaderboardPage() {
    const params = useParams();
    const eventId = Number(params.id);
    const [individual, setIndividual] = useState<IndividualScore[]>([]);
    const [colleges, setColleges] = useState<CollegeRank[]>([]);
    const [criteria, setCriteria] = useState<{ name: string; max_score: number }[]>([]);
    const [eventTitle, setEventTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'individual' | 'colleges'>('individual');

    useEffect(() => {
        loadData();
        // Auto-refresh every 15s for live updates
        const interval = setInterval(loadData, 15000);
        return () => clearInterval(interval);
    }, [eventId]);

    const loadData = async () => {
        try {
            const [lbRes, evRes] = await Promise.all([
                leaderboardApi.getForEvent(eventId),
                eventsApi.getEventById(eventId),
            ]);
            if (lbRes.success) {
                setIndividual(lbRes.data.individual);
                setColleges(lbRes.data.colleges);
                setCriteria(lbRes.data.leaderboard.criteria);
            }
            if (evRes.data) setEventTitle(evRes.data.title);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const getMedal = (i: number) => {
        if (i === 0) return <span className={styles.gold}>🥇</span>;
        if (i === 1) return <span className={styles.silver}>🥈</span>;
        if (i === 2) return <span className={styles.bronze}>🥉</span>;
        return <span className={styles.rank}>#{i + 1}</span>;
    };

    if (loading) return <div className={styles.loading}><Loader2 size={24} className={styles.spin} /> Loading leaderboard...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerIcon}><Trophy size={28} /></div>
                <h1 className={styles.title}>Live Leaderboard</h1>
                <p className={styles.subtitle}>{eventTitle}</p>
                <div className={styles.liveBadge}><span className={styles.liveDot} />LIVE — Updates every 15s</div>
            </div>

            {/* Podium (Top 3) */}
            {individual.length >= 3 && (
                <div className={styles.podium}>
                    {[1, 0, 2].map((idx) => {
                        const s = individual[idx];
                        if (!s) return null;
                        return (
                            <div key={s.id} className={`${styles.podiumItem} ${styles[`podium${idx + 1}`]}`}>
                                <div className={styles.podiumMedal}>{getMedal(idx)}</div>
                                <div className={styles.podiumName}>{s.user.name}</div>
                                <div className={styles.podiumCollege} style={{ color: s.college?.color }}>
                                    {s.college?.short_name || '—'}
                                </div>
                                <div className={styles.podiumScore}>{s.total}</div>
                                <div className={styles.podiumBar} style={{ height: idx === 0 ? '120px' : idx === 1 ? '90px' : '70px' }} />
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Tabs */}
            <div className={styles.tabs}>
                <button className={`${styles.tab} ${tab === 'individual' ? styles.tabActive : ''}`} onClick={() => setTab('individual')}>
                    <Star size={16} /> Individual
                </button>
                <button className={`${styles.tab} ${tab === 'colleges' ? styles.tabActive : ''}`} onClick={() => setTab('colleges')}>
                    <Users size={16} /> By College
                </button>
            </div>

            {/* Individual Rankings */}
            {tab === 'individual' && (
                <div className={styles.rankingsCard}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Participant</th>
                                <th>College</th>
                                {criteria.map(c => <th key={c.name}>{c.name}</th>)}
                                <th>Bonus</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {individual.map((s, i) => (
                                <tr key={s.id} className={i < 3 ? styles.topThree : ''}>
                                    <td>{getMedal(i)}</td>
                                    <td className={styles.nameCell}>{s.user.name}</td>
                                    <td><span className={styles.collegeBadge} style={{ background: s.college?.color + '22', color: s.college?.color, borderColor: s.college?.color + '44' }}>{s.college?.short_name || '—'}</span></td>
                                    {criteria.map(c => <td key={c.name}>{s.criteria_scores[c.name] || 0}/{c.max_score}</td>)}
                                    <td>{s.bonus > 0 ? <span className={styles.bonusBadge}>+{s.bonus}</span> : '—'}</td>
                                    <td className={styles.totalCell}>{s.total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* College Rankings */}
            {tab === 'colleges' && (
                <div className={styles.collegeRankings}>
                    {colleges.map((c, i) => (
                        <div key={c.short_name} className={styles.collegeRow}>
                            <div className={styles.collegeRank}>{getMedal(i)}</div>
                            <div className={styles.collegeInfo}>
                                <span className={styles.collegeName} style={{ color: c.color }}>{c.name}</span>
                                <span className={styles.collegeCount}>{c.count} participant{c.count !== 1 ? 's' : ''}</span>
                            </div>
                            <div className={styles.collegeTotal}>{c.total} pts</div>
                            <div className={styles.collegeBar}>
                                <div className={styles.collegeBarFill} style={{ width: `${(c.total / (colleges[0]?.total || 1)) * 100}%`, background: c.color }} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
