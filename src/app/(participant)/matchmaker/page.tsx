'use client';

import { useEffect, useState } from 'react';
import { matchmakerApi, teamsApi } from '@/services/api';
import { useToast } from '@/components/Toast';
import {
    Heart, Users, UserCheck, Sparkles, MapPin, GraduationCap,
    Calendar, Check, X, Edit3, Loader2, Trophy, Copy, LogOut
} from 'lucide-react';
import styles from './matchmaker.module.css';
import { cn } from '@/lib/utils';

const INTEREST_OPTIONS = [
    'coding', 'hackathons', 'AI', 'robotics', 'gaming',
    'music', 'dance', 'art', 'photography', 'writing',
    'cricket', 'football', 'basketball', 'fitness', 'sports',
    'movies', 'reading', 'cooking', 'travel', 'data science',
];

const GRADIENTS_MALE = [
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #2af598 0%, #009efd 100%)',
];

const GRADIENTS_FEMALE = [
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

type Tab = 'matches' | 'connections' | 'team';

export default function MatchmakerPage() {
    const { showToast } = useToast();
    const [profile, setProfile] = useState<any>(null);
    const [matches, setMatches] = useState<any[]>([]);
    const [connections, setConnections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('matches');
    const [showSetup, setShowSetup] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Team State
    const [team, setTeam] = useState<any>(null);
    const [teamLoading, setTeamLoading] = useState(false);
    const [teamName, setTeamName] = useState('');
    const [teamCode, setTeamCode] = useState('');

    // Form state
    const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
    const [bio, setBio] = useState('');
    const [interests, setInterests] = useState<string[]>([]);
    const [lookingFor, setLookingFor] = useState('');
    const [year, setYear] = useState(1);
    const [department, setDepartment] = useState('');

    useEffect(() => {
        loadProfile();
    }, []);

    useEffect(() => {
        if (activeTab === 'team' && !team) {
            loadTeam();
        }
    }, [activeTab]);

    const loadProfile = async () => {
        try {
            const res = await matchmakerApi.getProfile();
            if (res.success && res.data) {
                setProfile(res.data);
                setBio(res.data.bio || '');
                setInterests(res.data.interests || []);
                setLookingFor(res.data.looking_for || '');
                setYear(res.data.year || 1);
                setDepartment(res.data.department || '');
                if (res.data.user?.gender) setGender(res.data.user.gender);

                loadMatches();
                loadConnections();
            } else {
                setShowSetup(true);
            }
        } catch (error) {
            console.error('Failed to load profile', error);
            setShowSetup(true);
        } finally {
            setLoading(false);
        }
    };

    const loadMatches = async () => {
        try {
            const res = await matchmakerApi.getMatches();
            if (res.success) setMatches(res.data || []);
        } catch (e) { console.error(e); }
    };

    const loadConnections = async () => {
        try {
            const res = await matchmakerApi.getConnections();
            if (res.success) setConnections(res.data || []);
        } catch (e) { console.error(e); }
    };

    const loadTeam = async () => {
        setTeamLoading(true);
        try {
            const res = await teamsApi.getCurrentTeam();
            if (res.success) setTeam(res.data);
            else setTeam(null);
        } catch (err) { console.error(err); }
        finally { setTeamLoading(false); }
    };

    const handleSubmitProfile = async () => {
        if (!bio || interests.length < 2 || !lookingFor) return;
        setSubmitting(true);
        try {
            await matchmakerApi.createProfile({
                bio, interests, looking_for: lookingFor, year, department: department || undefined, gender
            });
            setShowSetup(false);
            loadProfile();
        } catch (e) { console.error(e); }
        finally { setSubmitting(false); }
    };

    const handleRespond = async (userId: number, action: 'accept' | 'decline') => {
        try {
            await matchmakerApi.respondToMatch(userId, action);
            setMatches(prev => prev.filter(m => m.user.id !== userId));
            if (action === 'accept') loadConnections();
        } catch (e) { console.error(e); }
    };

    const handleCreateTeam = async () => {
        if (!teamName.trim()) return;
        setTeamLoading(true);
        try {
            const res = await teamsApi.createTeam(teamName);
            if (res.success) {
                setTeam(res.data);
                showToast('Team created!', 'success');
            } else {
                showToast(res.message, 'error');
            }
        } catch (err) { showToast('Failed to create team', 'error'); }
        finally { setTeamLoading(false); }
    };

    const handleJoinTeam = async () => {
        if (!teamCode.trim()) return;
        setTeamLoading(true);
        try {
            const res = await teamsApi.joinTeam(teamCode.toUpperCase());
            if (res.success) {
                setTeam(res.data);
                showToast('Joined team!', 'success');
            } else {
                showToast(res.message, 'error');
            }
        } catch (err) { showToast('Failed to join team', 'error'); }
        finally { setTeamLoading(false); }
    };

    const handleLeaveTeam = async () => {
        if (!confirm('Are you sure you want to leave this team?')) return;
        setTeamLoading(true);
        try {
            const res = await teamsApi.leaveTeam();
            if (res.success) {
                setTeam(null);
                showToast('Left team', 'success');
            }
        } catch (err) { showToast('Failed to leave team', 'error'); }
        finally { setTeamLoading(false); }
    };

    const copyCode = () => {
        if (team?.code) {
            navigator.clipboard.writeText(team.code);
            showToast('Code copied!', 'success');
        }
    };

    const toggleInterest = (interest: string) => {
        setInterests(prev => prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]);
    };

    const getInitials = (name: string) => name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';
    const getAvatarClass = (g: string) => g === 'female' ? styles.avatarFemale : g === 'other' ? styles.avatarOther : styles.avatarMale;

    if (loading) return <div className={styles.container}><div className={styles.loadingSpinner}><div className={styles.spinner} /></div></div>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <span className={styles.headerIcon}>🤝</span>
                <h1 className={styles.title}>Campus friends</h1>
                <p className={styles.subtitle}>Find like-minded campus buddies who share your interests.</p>
                {profile && !showSetup && (
                    <div className={styles.headerActions}>
                        <button className={styles.editBtn} onClick={() => setShowSetup(true)}>
                            <Edit3 size={14} /> Edit Profile
                        </button>
                    </div>
                )}
            </div>

            {showSetup ? (
                <div className={styles.setupCard}>
                    <h2 className={styles.setupTitle}>{profile ? '✏️ Edit Your Profile' : '✨ Set Up Your Profile'}</h2>
                    {/* Reuse existing form structure here */}
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Gender</label>
                        <div className={styles.genderGrid}>
                            {(['male', 'female', 'other'] as const).map(g => (
                                <button key={g} className={cn(styles.genderOption, gender === g && styles.genderOptionActive)} onClick={() => setGender(g)}>
                                    {g === 'male' ? '👨' : g === 'female' ? '👩' : '🧑'} {g.charAt(0).toUpperCase() + g.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>About You</label>
                        <textarea className={styles.formTextarea} placeholder="Tell us about yourself..." value={bio} onChange={e => setBio(e.target.value)} maxLength={200} />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Interests (pick 2+)</label>
                        <div className={styles.interestGrid}>
                            {INTEREST_OPTIONS.map(i => (
                                <button key={i} className={cn(styles.interestTag, interests.includes(i) && styles.interestTagActive)} onClick={() => toggleInterest(i)}>{i}</button>
                            ))}
                        </div>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Looking For</label>
                        <input className={styles.formInput} placeholder="e.g. Study buddy" value={lookingFor} onChange={e => setLookingFor(e.target.value)} />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Year</label>
                        <select className={styles.formSelect} value={year} onChange={e => setYear(Number(e.target.value))}>
                            {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>{y} Year</option>)}
                        </select>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Department</label>
                        <input className={styles.formInput} placeholder="e.g. CS" value={department} onChange={e => setDepartment(e.target.value)} />
                    </div>
                    <button className={styles.submitBtn} onClick={handleSubmitProfile} disabled={submitting || !bio || interests.length < 2 || !lookingFor}>
                        {submitting ? 'Saving...' : 'Save Profile'}
                    </button>
                    <button className={styles.secondaryBtn} onClick={() => setShowSetup(false)} style={{ marginTop: '1rem' }}>Cancel</button>
                </div>
            ) : (
                <>
                    <div className={styles.tabs}>
                        <button className={cn(styles.tab, activeTab === 'matches' && styles.tabActive)} onClick={() => setActiveTab('matches')}>
                            <Sparkles size={14} /> Discover
                        </button>
                        <button className={cn(styles.tab, activeTab === 'connections' && styles.tabActive)} onClick={() => setActiveTab('connections')}>
                            <UserCheck size={14} /> Friends ({connections.length})
                        </button>
                        <button className={cn(styles.tab, activeTab === 'team' && styles.tabActive)} onClick={() => setActiveTab('team')}>
                            <Users size={14} /> My Team
                        </button>
                    </div>

                    {activeTab === 'matches' && (
                        <div className={styles.matchSection}>
                            {matches.length === 0 ? (
                                <div className={styles.emptyState}>
                                    <div className={styles.emptyIcon}>🔍</div>
                                    <div className={styles.emptyText}>No new matches</div>
                                </div>
                            ) : (
                                <div className={styles.matchesGrid}>
                                    {matches.map((match, idx) => (
                                        <div key={match.user.id} className={styles.matchCard} style={{ animationDelay: `${idx * 80}ms` }}>
                                            <div className={styles.scoreRing}>{match.score}%</div>
                                            <div className={styles.matchCardHeader}>
                                                <div className={cn(styles.avatar, getAvatarClass(match.user?.gender))}>
                                                    {getInitials(match.user?.name)}
                                                </div>
                                                <div className={styles.matchInfo}>
                                                    <div className={styles.matchName}>{match.user?.name}</div>
                                                    <div className={styles.matchMeta}><GraduationCap size={12} /> {match.profile?.department} • Year {match.profile?.year}</div>
                                                </div>
                                            </div>
                                            <p className={styles.matchBio}>{match.profile?.bio}</p>
                                            <div className={styles.matchTags}>
                                                {match.profile?.interests?.slice(0, 3).map((i: string) => <span key={i} className={styles.tag}>{i}</span>)}
                                            </div>
                                            <div className={styles.matchActions}>
                                                <button className={styles.acceptBtn} onClick={() => handleRespond(match.user.id, 'accept')}><Check size={16} /> Connect</button>
                                                <button className={styles.declineBtn} onClick={() => handleRespond(match.user.id, 'decline')}><X size={16} /> Skip</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'connections' && (
                        <div className={styles.matchSection}>
                            {connections.map(conn => (
                                <div key={conn.match_id} className={styles.connectionCard}>
                                    <div className={cn(styles.avatar, getAvatarClass(conn.user?.gender))}>{getInitials(conn.user?.name)}</div>
                                    <div className={styles.connectionInfo}>
                                        <div className={styles.connectionName}>{conn.user?.name}</div>
                                        <div className={styles.connectionDept}>{conn.profile?.department}</div>
                                    </div>
                                    <span className={styles.connectionBadge}>{conn.score}% match</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'team' && (
                        <div className={styles.teamContainer}>
                            {teamLoading ? (
                                <div className={styles.loader}><Loader2 className="animate-spin" /> Loading Team...</div>
                            ) : team ? (
                                <div className={styles.teamView}>
                                    <div className={styles.teamHeader}>
                                        <div>
                                            <h2 className={styles.teamName}>{team.name}</h2>
                                            <div className={styles.teamCodeBox} onClick={copyCode}>
                                                Code: <strong>{team.code}</strong> <Copy size={16} />
                                            </div>
                                        </div>
                                        <button onClick={handleLeaveTeam} className={styles.leaveBtn}>
                                            <LogOut size={16} /> Leave Team
                                        </button>
                                    </div>

                                    <h3 className={styles.sectionTitle}>Members ({team.members.length})</h3>
                                    <div className={styles.membersGrid}>
                                        {team.members.map((member: any) => (
                                            <div key={member.id} className={styles.memberCard}>
                                                <div className={styles.memberAvatar}>{getInitials(member.name)}</div>
                                                <div className={styles.memberInfo}>
                                                    <div className={styles.memberName}>{member.name}</div>
                                                    <div className={styles.memberRole}>{member.id === team.leader_id ? 'Leader' : 'Member'}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className={styles.actionView}>
                                    <div className={styles.actionCard}>
                                        <div className={styles.actionIcon}><Users size={32} /></div>
                                        <h3>Create a Team</h3>
                                        <p>Start a new team and invite your friends.</p>
                                        <input
                                            type="text"
                                            placeholder="Team Name"
                                            className={styles.input}
                                            value={teamName}
                                            onChange={e => setTeamName(e.target.value)}
                                        />
                                        <button onClick={handleCreateTeam} className={styles.primaryBtn} disabled={!teamName.trim()}>
                                            Create Team
                                        </button>
                                    </div>

                                    <div className={styles.divider}>OR</div>

                                    <div className={styles.actionCard}>
                                        <div className={styles.actionIcon}><Trophy size={32} /></div>
                                        <h3>Join a Team</h3>
                                        <p>Enter a code to join an existing team.</p>
                                        <input
                                            type="text"
                                            placeholder="Enter Team Code"
                                            className={styles.input}
                                            value={teamCode}
                                            onChange={e => setTeamCode(e.target.value)}
                                            maxLength={6}
                                        />
                                        <button onClick={handleJoinTeam} className={styles.secondaryBtn} disabled={teamCode.length < 6}>
                                            Join Team
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
