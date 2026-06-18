'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { eventsApi } from '@/services/api';
import { Event } from '@/lib/types';
import {
    Plus, Calendar, MapPin, Users, QrCode, ScanLine,
    Trophy, Camera, Star, Zap, BarChart3, Clock,
    ArrowRight, Ticket, Upload
} from 'lucide-react';
import styles from '../dashboard.module.css';
import { format } from 'date-fns';
import CountdownTimer from '@/components/CountdownTimer';
import SkeletonCard from '@/components/SkeletonCard';
import BulkImportModal from '@/components/BulkImportModal';

export default function DashboardPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [showImport, setShowImport] = useState(false);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            const data = await eventsApi.getEvents();
            setEvents(data.data);
        } catch (error) {
            console.error('Failed to load events', error);
        } finally {
            setLoading(false);
        }
    };

    const upcomingEvents = events.filter(e => new Date(e.start_time) > new Date());
    const pastEvents = events.filter(e => new Date(e.end_time) < new Date());
    const totalRegistrations = events.reduce((sum, e) => sum + (e.registration_count || 0), 0);

    const quickActions = [
        { href: '/events/new', label: 'Create Event', icon: Plus, color: '#6c5ce7', desc: 'New campus event' },
        { href: '/rescheduler', label: 'Rescheduler', icon: Zap, color: '#fdcb6e', desc: 'Smart delay fixer' },
        { href: '/analytics', label: 'Analytics', icon: BarChart3, color: '#00cec9', desc: 'Performance data' },
        { href: '/template-panel', label: 'Templates', icon: Star, color: '#fd79a8', desc: 'Change theme' },
    ];

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.banner}>
                    <div className={styles.bannerContent}>
                        <h1 className={styles.bannerTitle}>Loading...</h1>
                    </div>
                </div>
                <div className={styles.statsGrid}>
                    <SkeletonCard variant="stat" count={4} />
                </div>
                <div className={styles.eventsGrid}>
                    <SkeletonCard variant="event" count={3} />
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Banner */}
            <div className={styles.banner}>
                <div className={styles.bannerContent}>
                    <h1 className={styles.bannerTitle}>Welcome back 👋</h1>
                    <p className={styles.bannerSubtitle}>
                        {events.length} events · {upcomingEvents.length} upcoming · {totalRegistrations} registrations
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => setShowImport(true)} className={styles.bannerCta} style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <Upload size={18} /> Import
                    </button>
                    <Link href="/events/new" className={styles.bannerCta}>
                        <Plus size={18} /> New Event
                    </Link>
                </div>
            </div>

            {/* Bulk Import Modal */}
            <BulkImportModal
                isOpen={showImport}
                onClose={() => setShowImport(false)}
                onSuccess={loadEvents}
            />

            {/* Stats Row */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <Calendar className={styles.statIcon} size={20} />
                    <div>
                        <div className={styles.statValue}>{events.length}</div>
                        <div className={styles.statLabel}>Total Events</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <Clock className={styles.statIcon} size={20} />
                    <div>
                        <div className={styles.statValue}>{upcomingEvents.length}</div>
                        <div className={styles.statLabel}>Upcoming</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <Ticket className={styles.statIcon} size={20} />
                    <div>
                        <div className={styles.statValue}>{totalRegistrations}</div>
                        <div className={styles.statLabel}>Registrations</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <Users className={styles.statIcon} size={20} />
                    <div>
                        <div className={styles.statValue}>{pastEvents.length}</div>
                        <div className={styles.statLabel}>Completed</div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Quick Actions</h2>
            </div>
            <div className={styles.actionsGrid}>
                {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                        <Link href={action.href} key={action.href} className={styles.actionCard}>
                            <div className={styles.actionIcon} style={{ background: action.color + '20', color: action.color }}>
                                <Icon size={22} />
                            </div>
                            <div>
                                <div className={styles.actionLabel}>{action.label}</div>
                                <div className={styles.actionDesc}>{action.desc}</div>
                            </div>
                            <ArrowRight size={16} className={styles.actionArrow} />
                        </Link>
                    );
                })}
            </div>

            {/* Events List */}
            <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Your Events</h2>
                <Link href="/events/new" className={styles.sectionLink}>
                    <Plus size={14} /> Create
                </Link>
            </div>

            {events.length === 0 ? (
                <div className={styles.emptyState}>
                    <Calendar size={48} className={styles.emptyIcon} />
                    <p className={styles.emptyText}>No events created yet.</p>
                    <Link href="/events/new" className={styles.emptyCta}>
                        Create your first event
                    </Link>
                </div>
            ) : (
                <div className={styles.eventsGrid}>
                    {events.map((event) => {
                        const isUpcoming = new Date(event.start_time) > new Date();
                        const isLive = new Date(event.start_time) <= new Date() && new Date(event.end_time) >= new Date();

                        return (
                            <div key={event.id} className={styles.eventCard}>
                                {/* Card Banner */}
                                <div className={styles.eventBanner}>
                                    {isLive && <span className={styles.liveBadge}>● LIVE</span>}
                                    {isUpcoming && !isLive && (
                                        <CountdownTimer targetDate={event.start_time} />
                                    )}
                                </div>

                                <div className={styles.eventBody}>
                                    <h3 className={styles.eventTitle}>{event.title}</h3>
                                    <div className={styles.eventMeta}>
                                        <span className={styles.metaItem}>
                                            <Calendar size={14} />
                                            {format(new Date(event.start_time), 'MMM d, h:mm a')}
                                        </span>
                                        <span className={styles.metaItem}>
                                            <MapPin size={14} />
                                            {event.venue?.name || `Venue ${event.venue_id}`}
                                        </span>
                                        {event.registration_count !== undefined && (
                                            <span className={styles.metaItem}>
                                                <Users size={14} />
                                                {event.registration_count} registered
                                            </span>
                                        )}
                                    </div>

                                    {/* Event Quick Links */}
                                    <div className={styles.eventActions}>
                                        <Link href={`/events/${event.id}/attendance`} className={styles.eventAction}>
                                            <Users size={14} /> Attendance
                                        </Link>
                                        <Link href={`/events/${event.id}/venue-qr`} className={styles.eventAction}>
                                            <QrCode size={14} /> QR Code
                                        </Link>
                                        <Link href={`/events/${event.id}/scan`} className={styles.eventAction}>
                                            <ScanLine size={14} /> Scanner
                                        </Link>
                                        <Link href={`/events/${event.id}/leaderboard`} className={styles.eventAction}>
                                            <Trophy size={14} /> Leaderboard
                                        </Link>
                                        <Link href={`/events/${event.id}/photo-booth`} className={styles.eventAction}>
                                            <Camera size={14} /> Photo Booth
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
