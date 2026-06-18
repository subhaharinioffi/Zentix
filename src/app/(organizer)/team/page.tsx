'use client';

import { useEffect, useState } from 'react';
import { authApi } from '@/services/api';
import { Users, Plus, Mail, Lock, User, Trash2, Copy, Check } from 'lucide-react';
import styles from './team.module.css';

interface TeamMember {
    id: number;
    name: string;
    email: string;
    created_at: string;
}

export default function TeamPage() {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [copiedId, setCopiedId] = useState<number | null>(null);

    useEffect(() => {
        loadTeam();
    }, []);

    const loadTeam = async () => {
        try {
            const res = await authApi.getTeam();
            setMembers(res.data || []);
        } catch (e) {
            console.error('Failed to load team', e);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!name || !email || !password) {
            setError('All fields are required');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            await authApi.addTeamMember({ name, email, password });
            setSuccess(`Added ${name}! They can now log in with ${email}`);
            setName('');
            setEmail('');
            setPassword('');
            setShowForm(false);
            loadTeam();
        } catch (e: any) {
            setError(e.response?.data?.message || 'Failed to add member');
        } finally {
            setSubmitting(false);
        }
    };

    const copyCredentials = (member: TeamMember) => {
        navigator.clipboard.writeText(`Email: ${member.email}\nLogin at: ${window.location.origin}/login`);
        setCopiedId(member.id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const generatePassword = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
        let pass = '';
        for (let i = 0; i < 10; i++) pass += chars[Math.floor(Math.random() * chars.length)];
        setPassword(pass);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Team Management</h1>
                    <p className={styles.subtitle}>Add login credentials for team members to manage events</p>
                </div>
                <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
                    <Plus size={16} /> Add Member
                </button>
            </div>

            {error && <div className={styles.alert + ' ' + styles.alertError}>{error}</div>}
            {success && <div className={styles.alert + ' ' + styles.alertSuccess}>{success}</div>}

            {/* Add Member Form */}
            {showForm && (
                <div className={styles.formCard}>
                    <h3 className={styles.formTitle}>New Team Member</h3>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label className={styles.label}><User size={14} /> Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Team member name"
                                className={styles.input}
                            />
                        </div>
                        <div className={styles.field}>
                            <label className={styles.label}><Mail size={14} /> Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="member@college.edu"
                                className={styles.input}
                            />
                        </div>
                    </div>
                    <div className={styles.field}>
                        <label className={styles.label}><Lock size={14} /> Password</label>
                        <div className={styles.passwordRow}>
                            <input
                                type="text"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Create a password"
                                className={styles.input}
                            />
                            <button className={styles.generateBtn} onClick={generatePassword}>
                                Generate
                            </button>
                        </div>
                    </div>
                    <div className={styles.formActions}>
                        <button className={styles.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                        <button className={styles.submitBtn} onClick={handleAdd} disabled={submitting}>
                            {submitting ? 'Adding...' : 'Add Member'}
                        </button>
                    </div>
                </div>
            )}

            {/* Team List */}
            <div className={styles.list}>
                {loading ? (
                    <div className={styles.loading}>Loading team...</div>
                ) : members.length === 0 ? (
                    <div className={styles.empty}>
                        <Users size={48} />
                        <p>No team members yet</p>
                        <span>Add members so they can log in and manage events</span>
                    </div>
                ) : (
                    members.map(member => (
                        <div key={member.id} className={styles.memberCard}>
                            <div className={styles.memberAvatar}>
                                {member.name?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div className={styles.memberInfo}>
                                <div className={styles.memberName}>{member.name}</div>
                                <div className={styles.memberEmail}>{member.email}</div>
                            </div>
                            <button
                                className={styles.copyBtn}
                                onClick={() => copyCredentials(member)}
                                title="Copy login details"
                            >
                                {copiedId === member.id ? <Check size={16} /> : <Copy size={16} />}
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
