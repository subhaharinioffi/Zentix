'use client';

import { useEffect, useState } from 'react';
import { navigationApi } from '@/services/api';
import {
    Bus, MapPin, Plus, Trash2, Clock, Navigation, Building2,
    ChevronDown, ChevronUp, Coffee, BookOpen, FlaskConical,
    Home, DoorOpen, Car, Landmark, FileText
} from 'lucide-react';
import styles from './navigation.module.css';
import { cn } from '@/lib/utils';

const NAV_TYPE_ICONS: Record<string, any> = {
    building: Building2, landmark: Landmark, gate: DoorOpen,
    parking: Car, canteen: Coffee, library: BookOpen,
    lab: FlaskConical, hostel: Home,
};

const NAV_TYPE_LABELS: Record<string, string> = {
    building: 'Building', landmark: 'Landmark', gate: 'Gate/Entry',
    parking: 'Parking', canteen: 'Canteen', library: 'Library',
    lab: 'Lab', hostel: 'Hostel',
};

const ROUTE_TYPE_COLORS: Record<string, string> = {
    govt: '#00b894',
    private: '#6c5ce7',
    campus_shuttle: '#fdcb6e',
};

export default function NavigationPage() {
    const [busRoutes, setBusRoutes] = useState<any[]>([]);
    const [navPoints, setNavPoints] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'bus' | 'campus'>('bus');
    const [showBusForm, setShowBusForm] = useState(false);
    const [showNavForm, setShowNavForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [expandedRoute, setExpandedRoute] = useState<number | null>(null);

    // Bus form
    const [busForm, setBusForm] = useState({
        route_name: '', route_number: '', type: 'govt' as 'govt' | 'private' | 'campus_shuttle',
        stops: '', frequency: '', first_bus: '', last_bus: '',
        fare_approx: '', notes: '', pdf_url: '',
    });

    // Nav point form
    const [navForm, setNavForm] = useState({
        name: '', type: 'building' as string,
        directions: '', nearest_bus_stop: '', floor: '', notes: '',
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [busRes, navRes] = await Promise.all([
                navigationApi.getBusRoutes(),
                navigationApi.getCampusMap(),
            ]);
            if (busRes.success) setBusRoutes(busRes.data || []);
            if (navRes.success) setNavPoints(navRes.data || []);
        } catch (e) {
            console.error('Failed to load navigation data', e);
        } finally {
            setLoading(false);
        }
    };

    const handleAddBusRoute = async () => {
        if (!busForm.route_name || !busForm.route_number || !busForm.frequency) return;
        setSubmitting(true);
        try {
            await navigationApi.addBusRoute({
                ...busForm,
                stops: busForm.stops.split(',').map(s => s.trim()).filter(Boolean),
            });
            setShowBusForm(false);
            setBusForm({ route_name: '', route_number: '', type: 'govt', stops: '', frequency: '', first_bus: '', last_bus: '', fare_approx: '', notes: '', pdf_url: '' });
            loadData();
        } catch (e: any) {
            alert(e?.response?.data?.message || 'Failed to add route');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddNavPoint = async () => {
        if (!navForm.name || !navForm.directions) return;
        setSubmitting(true);
        try {
            await navigationApi.addCampusNavPoint(navForm);
            setShowNavForm(false);
            setNavForm({ name: '', type: 'building', directions: '', nearest_bus_stop: '', floor: '', notes: '' });
            loadData();
        } catch (e: any) {
            alert(e?.response?.data?.message || 'Failed to add point');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteBusRoute = async (id: number) => {
        if (!confirm('Delete this bus route?')) return;
        try {
            await navigationApi.deleteBusRoute(id);
            loadData();
        } catch (e) { console.error(e); }
    };

    const handleDeleteNavPoint = async (id: number) => {
        if (!confirm('Delete this navigation point?')) return;
        try {
            await navigationApi.deleteCampusNavPoint(id);
            loadData();
        } catch (e) { console.error(e); }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingSpinner}><div className={styles.spinner} /></div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <span className={styles.headerIcon}>🗺️</span>
                <h1 className={styles.title}>Campus Navigation</h1>
                <p className={styles.subtitle}>
                    Manage bus routes (govt + campus shuttle) and inside-campus navigation for event attendees.
                </p>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button className={cn(styles.tab, activeTab === 'bus' && styles.tabActive)} onClick={() => setActiveTab('bus')}>
                    <Bus size={14} /> Bus Routes ({busRoutes.length})
                </button>
                <button className={cn(styles.tab, activeTab === 'campus' && styles.tabActive)} onClick={() => setActiveTab('campus')}>
                    <Navigation size={14} /> Campus Map ({navPoints.length})
                </button>
            </div>

            {activeTab === 'bus' ? (
                <>
                    <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button className={styles.addBtn} onClick={() => setShowBusForm(!showBusForm)}>
                            <Plus size={16} /> {showBusForm ? 'Cancel' : 'Add Route'}
                        </button>
                    </div>

                    {showBusForm && (
                        <div className={styles.formCard}>
                            <h3 className={styles.formTitle}>Add Bus Route</h3>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Route Name</label>
                                    <input className={styles.input} placeholder="e.g. Gandhipuram → Campus" value={busForm.route_name} onChange={e => setBusForm(p => ({ ...p, route_name: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Route Number</label>
                                    <input className={styles.input} placeholder="e.g. 77A" value={busForm.route_number} onChange={e => setBusForm(p => ({ ...p, route_number: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Type</label>
                                    <select className={styles.input} value={busForm.type} onChange={e => setBusForm(p => ({ ...p, type: e.target.value as any }))}>
                                        <option value="govt">🏛️ Govt Bus</option>
                                        <option value="private">🚐 Private</option>
                                        <option value="campus_shuttle">🚌 Campus Shuttle</option>
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Frequency</label>
                                    <input className={styles.input} placeholder="e.g. Every 20 mins" value={busForm.frequency} onChange={e => setBusForm(p => ({ ...p, frequency: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>First Bus</label>
                                    <input className={styles.input} placeholder="06:00" value={busForm.first_bus} onChange={e => setBusForm(p => ({ ...p, first_bus: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Last Bus</label>
                                    <input className={styles.input} placeholder="21:30" value={busForm.last_bus} onChange={e => setBusForm(p => ({ ...p, last_bus: e.target.value }))} />
                                </div>
                            </div>
                            <div className={styles.formGroup} style={{ marginTop: '0.75rem' }}>
                                <label className={styles.label}>Stops (comma separated)</label>
                                <input className={styles.input} placeholder="Stop A, Stop B, Stop C" value={busForm.stops} onChange={e => setBusForm(p => ({ ...p, stops: e.target.value }))} />
                            </div>
                            <div className={styles.formGrid} style={{ marginTop: '0.75rem' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Fare (approx)</label>
                                    <input className={styles.input} placeholder="₹15-25" value={busForm.fare_approx} onChange={e => setBusForm(p => ({ ...p, fare_approx: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>PDF URL (optional)</label>
                                    <input className={styles.input} placeholder="https://..." value={busForm.pdf_url} onChange={e => setBusForm(p => ({ ...p, pdf_url: e.target.value }))} />
                                </div>
                            </div>
                            <div className={styles.formGroup} style={{ marginTop: '0.75rem' }}>
                                <label className={styles.label}>Notes</label>
                                <textarea className={styles.textarea} placeholder="Additional info..." value={busForm.notes} onChange={e => setBusForm(p => ({ ...p, notes: e.target.value }))} />
                            </div>
                            <button className={styles.submitBtn} onClick={handleAddBusRoute} disabled={submitting || !busForm.route_name || !busForm.route_number}>
                                {submitting ? 'Adding...' : '🚌 Add Bus Route'}
                            </button>
                        </div>
                    )}

                    {/* Bus Route Cards */}
                    {busRoutes.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>🚌</div>
                            <div className={styles.emptyText}>No bus routes added</div>
                            <div className={styles.emptySubtext}>Add govt and campus shuttle routes for event attendees</div>
                        </div>
                    ) : (
                        <div className={styles.routeList}>
                            {busRoutes.map((route, idx) => (
                                <div key={route.id} className={styles.routeCard} style={{ animationDelay: `${idx * 60}ms` }}>
                                    <div className={styles.routeHeader}>
                                        <div className={styles.routeTypeBadge} style={{ background: `${ROUTE_TYPE_COLORS[route.type]}22`, color: ROUTE_TYPE_COLORS[route.type], borderColor: `${ROUTE_TYPE_COLORS[route.type]}44` }}>
                                            {route.type === 'govt' ? '🏛️' : route.type === 'campus_shuttle' ? '🚌' : '🚐'}
                                            {route.route_number}
                                        </div>
                                        <div className={styles.routeInfo}>
                                            <div className={styles.routeName}>{route.route_name}</div>
                                            <div className={styles.routeMeta}>
                                                <Clock size={12} /> {route.first_bus} – {route.last_bus} · {route.frequency}
                                                {route.fare_approx && ` · ${route.fare_approx}`}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            {route.pdf_url && (
                                                <a href={route.pdf_url} target="_blank" rel="noreferrer" className={styles.pdfLink}>
                                                    <FileText size={16} /> PDF
                                                </a>
                                            )}
                                            <button className={styles.deleteBtn} onClick={() => handleDeleteBusRoute(route.id)}>
                                                <Trash2 size={14} />
                                            </button>
                                            <button className={styles.expandBtn} onClick={() => setExpandedRoute(expandedRoute === route.id ? null : route.id)}>
                                                {expandedRoute === route.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    {expandedRoute === route.id && (
                                        <div className={styles.routeDetails}>
                                            <div className={styles.stopsTimeline}>
                                                {route.stops?.map((stop: string, i: number) => (
                                                    <div key={i} className={styles.stopItem}>
                                                        <div className={styles.stopDot} style={{ background: ROUTE_TYPE_COLORS[route.type] }} />
                                                        <span>{stop}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            {route.notes && (
                                                <p className={styles.routeNotes}>💡 {route.notes}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                <>
                    <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button className={styles.addBtn} onClick={() => setShowNavForm(!showNavForm)}>
                            <Plus size={16} /> {showNavForm ? 'Cancel' : 'Add Location'}
                        </button>
                    </div>

                    {showNavForm && (
                        <div className={styles.formCard}>
                            <h3 className={styles.formTitle}>Add Campus Location</h3>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Name</label>
                                    <input className={styles.input} placeholder="e.g. Main Auditorium" value={navForm.name} onChange={e => setNavForm(p => ({ ...p, name: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Type</label>
                                    <select className={styles.input} value={navForm.type} onChange={e => setNavForm(p => ({ ...p, type: e.target.value }))}>
                                        {Object.entries(NAV_TYPE_LABELS).map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className={styles.formGroup} style={{ marginTop: '0.75rem' }}>
                                <label className={styles.label}>Directions</label>
                                <textarea className={styles.textarea} placeholder="How to get there from the main gate..." value={navForm.directions} onChange={e => setNavForm(p => ({ ...p, directions: e.target.value }))} />
                            </div>
                            <div className={styles.formGrid} style={{ marginTop: '0.75rem' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Nearest Bus Stop</label>
                                    <input className={styles.input} placeholder="e.g. Main Gate Stop" value={navForm.nearest_bus_stop} onChange={e => setNavForm(p => ({ ...p, nearest_bus_stop: e.target.value }))} />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Floor</label>
                                    <input className={styles.input} placeholder="e.g. 2nd Floor" value={navForm.floor} onChange={e => setNavForm(p => ({ ...p, floor: e.target.value }))} />
                                </div>
                            </div>
                            <div className={styles.formGroup} style={{ marginTop: '0.75rem' }}>
                                <label className={styles.label}>Notes</label>
                                <input className={styles.input} placeholder="Additional info..." value={navForm.notes} onChange={e => setNavForm(p => ({ ...p, notes: e.target.value }))} />
                            </div>
                            <button className={styles.submitBtn} onClick={handleAddNavPoint} disabled={submitting || !navForm.name || !navForm.directions}>
                                {submitting ? 'Adding...' : '📍 Add Location'}
                            </button>
                        </div>
                    )}

                    {/* Campus Nav Points */}
                    {navPoints.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>🏫</div>
                            <div className={styles.emptyText}>No campus locations added</div>
                            <div className={styles.emptySubtext}>Add buildings, labs, gates and other navigation points</div>
                        </div>
                    ) : (
                        <div className={styles.navGrid}>
                            {navPoints.map((point, idx) => {
                                const TypeIcon = NAV_TYPE_ICONS[point.type] || MapPin;
                                return (
                                    <div key={point.id} className={styles.navCard} style={{ animationDelay: `${idx * 60}ms` }}>
                                        <div className={styles.navCardHeader}>
                                            <div className={styles.navTypeIcon}>
                                                <TypeIcon size={20} />
                                            </div>
                                            <div className={styles.navCardInfo}>
                                                <div className={styles.navCardName}>{point.name}</div>
                                                <div className={styles.navCardType}>
                                                    {NAV_TYPE_LABELS[point.type] || point.type}
                                                    {point.floor && ` · ${point.floor}`}
                                                </div>
                                            </div>
                                            <button className={styles.deleteBtn} onClick={() => handleDeleteNavPoint(point.id)}>
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        <p className={styles.navDirections}>{point.directions}</p>
                                        {point.nearest_bus_stop && (
                                            <div className={styles.navBusStop}>
                                                <Bus size={12} /> {point.nearest_bus_stop}
                                            </div>
                                        )}
                                        {point.notes && (
                                            <div className={styles.navNotes}>💡 {point.notes}</div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
