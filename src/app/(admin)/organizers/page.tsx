'use client';

import { useEffect, useState } from 'react';
import { Users, UserPlus, Trash2, Search, Loader2 } from 'lucide-react';
import { collegeAdminApi } from '@/services/api';
import { useToast } from '@/components/Toast';

export default function OrganizersPage() {
    const { showToast } = useToast();
    const [organizers, setOrganizers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({ name: '', email: '', password: '', gender: 'other' });
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        loadOrganizers();
    }, []);

    const loadOrganizers = async () => {
        try {
            const res = await collegeAdminApi.getOrganizers();
            if (res.success) {
                setOrganizers(res.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddOrganizer = async (e: React.FormEvent) => {
        e.preventDefault();
        setAdding(true);
        try {
            const res = await collegeAdminApi.createOrganizer(formData);
            if (res.success) {
                showToast('Organizer added successfully', 'success');
                setIsAddModalOpen(false);
                setFormData({ name: '', email: '', password: '', gender: 'other' });
                loadOrganizers(); // Refresh list
            } else {
                showToast(res.message || 'Failed to add organizer', 'error');
            }
        } catch (err) {
            showToast('Failed to add organizer', 'error');
        } finally {
            setAdding(false);
        }
    };

    const handleRemoveOrganizer = async (id: number) => {
        if (!confirm('Are you sure you want to remove this organizer?')) return;
        try {
            const res = await collegeAdminApi.removeOrganizer(id);
            if (res.success) {
                showToast('Organizer removed', 'success');
                setOrganizers(prev => prev.filter(o => o.id !== id));
            } else {
                showToast(res.message || 'Failed', 'error');
            }
        } catch (err) {
            showToast('Failed to remove organizer', 'error');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Manage Organizers</h1>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem',
                        background: 'var(--primary)', color: 'white', borderRadius: 'var(--radius)', border: 'none',
                        cursor: 'pointer', fontWeight: 600
                    }}
                >
                    <UserPlus size={18} /> Add Organizer
                </button>
            </div>

            {/* Organizers List */}
            <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                            <th style={{ padding: '1rem' }}>Name</th>
                            <th style={{ padding: '1rem' }}>Phone/Email</th>
                            <th style={{ padding: '1rem' }}>Gender</th>
                            <th style={{ padding: '1rem' }}>Joined</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {organizers.map((org) => (
                            <tr key={org.id} style={{ borderTop: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem', fontWeight: 500 }}>{org.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--muted-foreground)' }}>{org.phone_number}</td>
                                <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{org.gender}</td>
                                <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{new Date(org.created_at).toLocaleDateString()}</td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <button
                                        onClick={() => handleRemoveOrganizer(org.id)}
                                        style={{
                                            background: 'rgba(255,0,0,0.1)', color: 'var(--destructive)',
                                            border: 'none', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer'
                                        }}
                                        title="Remove Organizer"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Modal (Simple Inline for now) */}
            {isAddModalOpen && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div style={{
                        background: 'var(--card)', padding: '2rem', borderRadius: 'var(--radius)',
                        width: '400px', maxWidth: '90%'
                    }}>
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Add New Organizer</h2>
                        <form onSubmit={handleAddOrganizer} style={{ display: 'grid', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Full Name</label>
                                <input
                                    required
                                    type="text"
                                    className="input-field" // Global style assumption or inline
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--background)' }}
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Phone Number (as Login)</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="+91..."
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--background)' }}
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Password</label>
                                <input
                                    required
                                    type="password"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--background)' }}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Gender</label>
                                <select
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--background)', color: 'white' }}
                                    value={formData.gender}
                                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    style={{ flex: 1, padding: '0.75rem', background: 'var(--muted)', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={adding}
                                    style={{ flex: 1, padding: '0.75rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', fontWeight: 600 }}
                                >
                                    {adding ? <Loader2 className="animate-spin" /> : 'Add Organizer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
