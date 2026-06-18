'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { collegesApi } from '@/services/api';
import {
    Calendar, Users, Award, MapPin, Clock, ArrowRight,
    Building2, Sparkles, Loader2, AlertCircle, BarChart3
} from 'lucide-react';
import { format } from 'date-fns';
import styles from './college.module.css';

interface CollegeData {
    id: number;
    name: string;
    short_name: string;
    slug: string;
    color: string;
    banner_url: string;
    student_count: number;
    organizer_count: number;
    event_count: number;
    total_registrations: number;
    events: {
        id: number;
        title: string;
        description: string;
        banner_url: string;
        start_time: string;
        end_time: string;
        venue: any;
        category: string;
        registration_count: number;
    }[];
    organizers: { id: number; name: string }[];
}

export default function CollegeDomainPage() {
    const { slug } = useParams();
    const [college, setCollege] = useState<CollegeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!slug) return;
        collegesApi.getBySlug(slug as string)
            .then(res => setCollege(res.data))
            .catch(() => setError('College not found'))
            .finally(() => setLoading(false));
    }, [slug]);

    if (loading) {
        return (
            <div className={styles.loadingState}>
                <Loader2 size={32} className={styles.spin} />
                <p>Loading college domain...</p>
            </div>
        );
    }

    if (error || !college) {
        return (
            <div className={styles.errorState}>
                <AlertCircle size={48} />
                <h2>College Not Found</h2>
                <p>The domain <strong>&quot;{slug}&quot;</strong> doesn&apos;t exist on CampusSync.</p>
                <Link href="/" className={styles.homeLink}>← Back to Zentix</Link>
            </div>
        );
    }

    const upcomingEvents = college.events.filter(e => new Date(e.start_time) > new Date());
    const pastEvents = college.events.filter(e => new Date(e.end_time) < new Date());

    return (
        <div className={styles.container}>
            {/* ─── Hero Banner ─── */}
            <div className={styles.hero} style={{ '--accent': college.color } as any}>
                <div className={styles.heroOrb1} />
                <div className={styles.heroOrb2} />

                <div className={styles.heroContent}>
                    <div className={styles.collegeLogo} style={{ background: college.color }}>
                        {college.short_name}
                    </div>
                    <h1 className={styles.collegeName}>{college.name}</h1>
                    <p className={styles.collegeSlug}>zentix.app/<strong>{college.slug}</strong></p>

                    <div className={styles.heroStats}>
                        <div className={styles.heroStat}>
                            <Calendar size={16} />
                            <span><strong>{college.event_count}</strong> Events</span>
                        </div>
                        <div className={styles.heroStat}>
                            <Users size={16} />
                            <span><strong>{college.student_count}</strong> Students</span>
                        </div>
                        <div className={styles.heroStat}>
                            <Award size={16} />
                            <span><strong>{college.total_registrations}</strong> Registrations</span>
                        </div>
                    </div>

                    <Link href="/login" className={styles.joinBtn}>
                        <Sparkles size={16} /> Join This College <ArrowRight size={16} />
                    </Link>
                </div>
            </div>

            {/* ─── Upcoming Events ─── */}
            {upcomingEvents.length > 0 && (
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        <Calendar size={20} /> Upcoming Events
                        <span className={styles.badge}>{upcomingEvents.length}</span>
                    </h2>
                    <div className={styles.eventsGrid}>
                        {upcomingEvents.map((event, idx) => (
                            <Link
                                href={`/events/${event.id}`}
                                key={event.id}
                                className={styles.eventCard}
                                style={{ animationDelay: `${idx * 80}ms`, '--card-accent': college.color } as any}
                            >
                                <div className={styles.cardBanner}>
                                    {event.banner_url ? (
                                        <img src={event.banner_url} alt="" className={styles.cardBannerImg} />
                                    ) : (
                                        <div className={styles.cardBannerPlaceholder} style={{ background: college.color + '20' }}>
                                            <Calendar size={32} style={{ color: college.color }} />
                                        </div>
                                    )}
                                    {event.category && (
                                        <span className={styles.cardCategory}>{event.category}</span>
                                    )}
                                </div>
                                <div className={styles.cardBody}>
                                    <h3 className={styles.cardTitle}>{event.title}</h3>
                                    {event.description && (
                                        <p className={styles.cardDesc}>{event.description.slice(0, 100)}...</p>
                                    )}
                                    <div className={styles.cardMeta}>
                                        <span className={styles.cardMetaItem}>
                                            <Clock size={12} />
                                            {format(new Date(event.start_time), 'MMM d, h:mm a')}
                                        </span>
                                        {event.venue && (
                                            <span className={styles.cardMetaItem}>
                                                <MapPin size={12} /> {event.venue.name || event.venue}
                                            </span>
                                        )}
                                        <span className={styles.cardMetaItem}>
                                            <Users size={12} /> {event.registration_count} joined
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* ─── Past Events ─── */}
            {pastEvents.length > 0 && (
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        <BarChart3 size={20} /> Past Events
                        <span className={styles.badge}>{pastEvents.length}</span>
                    </h2>
                    <div className={styles.eventsGrid}>
                        {pastEvents.map((event, idx) => (
                            <Link
                                href={`/events/${event.id}`}
                                key={event.id}
                                className={`${styles.eventCard} ${styles.pastCard}`}
                                style={{ animationDelay: `${idx * 80}ms` }}
                            >
                                <div className={styles.cardBanner}>
                                    {event.banner_url ? (
                                        <img src={event.banner_url} alt="" className={styles.cardBannerImg} />
                                    ) : (
                                        <div className={styles.cardBannerPlaceholder}>
                                            <Calendar size={32} />
                                        </div>
                                    )}
                                    <span className={styles.cardCategoryPast}>Completed</span>
                                </div>
                                <div className={styles.cardBody}>
                                    <h3 className={styles.cardTitle}>{event.title}</h3>
                                    <div className={styles.cardMeta}>
                                        <span className={styles.cardMetaItem}>
                                            <Clock size={12} />
                                            {format(new Date(event.start_time), 'MMM d, yyyy')}
                                        </span>
                                        <span className={styles.cardMetaItem}>
                                            <Users size={12} /> {event.registration_count} attended
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* ─── No Events ─── */}
            {college.events.length === 0 && (
                <div className={styles.emptyState}>
                    <Calendar size={48} />
                    <h3>No events yet</h3>
                    <p>This college hasn&apos;t created any events yet. Check back soon!</p>
                </div>
            )}

            {/* ─── Footer ─── */}
            <footer className={styles.footer}>
                <p>Powered by <Link href="/" className={styles.footerLink}>Zentix</Link></p>
                <p className={styles.footerSub}>College event management made simple</p>
            </footer>
        </div>
    );
}
