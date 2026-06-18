'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { eventsApi } from '@/services/api';
import { Event, College } from '@/lib/types';

import { Search, MapPin, Building2, ArrowRight, Users } from 'lucide-react';
import styles from './feed.module.css';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import CountdownTimer from '@/components/CountdownTimer';
import StarRating from '@/components/StarRating';
import SkeletonCard from '@/components/SkeletonCard';

const CATEGORIES = [
    { id: 'all', label: 'All Events', color: '#6c5ce7' },
    { id: 'tech', label: 'Tech & Coding', color: '#0984e3' },
    { id: 'cultural', label: 'Cultural & Arts', color: '#e17055' },
    { id: 'sports', label: 'Sports', color: '#00b894' },
    { id: 'workshop', label: 'Workshops', color: '#fdcb6e' },
];

function inferCategory(title: string, description?: string): string {
    const text = `${title} ${description || ''}`.toLowerCase();
    if (text.match(/tech|code|hack|ai|ml|software|programming|symposium|dev|web|app/)) return 'tech';
    if (text.match(/music|dance|art|cultural|fest|drama|sing|theatre|concert/)) return 'cultural';
    if (text.match(/sport|cricket|football|badminton|run|marathon|tournament|game/)) return 'sports';
    if (text.match(/workshop|bootcamp|training|session|seminar|hands-on|learn/)) return 'workshop';
    return 'tech'; // default
}

const GRADIENTS = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #2af598 0%, #009efd 100%)',
    'linear-gradient(135deg, #b721ff 0%, #21d4fd 100%)',
    'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
];

export default function FeedPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [activeCollege, setActiveCollege] = useState('all');

    // Derive unique colleges from loaded events
    const colleges = events.reduce<{ id: string; name: string }[]>((acc, event) => {
        const cid = String(event.college_id ?? '');
        const cname = (event as any).college?.name;
        if (cid && cname && !acc.find(c => c.id === cid)) {
            acc.push({ id: cid, name: cname });
        }
        return acc;
    }, []);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            const response = await eventsApi.getEvents();
            if (response.success) {
                setEvents(response.data);
            }
        } catch (error) {
            console.error('Failed to load events', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredEvents = events.filter(event => {
        const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (event.description || '').toLowerCase().includes(searchTerm.toLowerCase());

        const category = inferCategory(event.title, event.description ?? undefined);
        const matchesCategory = activeCategory === 'all' || category === activeCategory;

        // Use loose equality for college ID check (string vs number)
        const matchesCollege = activeCollege === 'all' ||
            (event.college_id != null && String(event.college_id) === activeCollege);

        return matchesSearch && matchesCategory && matchesCollege;
    });

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Discover Events</h1>
                <p className={styles.subtitle}>
                    Join the most exciting tech, cultural, and sports events happening across top campuses.
                </p>
            </div>

            {/* Controls Row */}
            <div className={styles.controls}>
                <div className={styles.searchContainer}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search events, topics..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* College Filter */}
                <select
                    className={styles.filterSelect}
                    value={activeCollege}
                    onChange={(e) => setActiveCollege(e.target.value)}
                >
                    <option value="all">All Colleges</option>
                    {colleges.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            {/* Categories */}
            <div className={styles.categoryRow}>
                {CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={cn(
                            styles.categoryPill,
                            activeCategory === cat.id && styles.categoryPillActive
                        )}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            {loading ? (
                /* Skeleton Grid */
                <div className={styles.eventsGrid}>
                    <SkeletonCard variant="event" count={6} />
                </div>
            ) : filteredEvents.length === 0 ? (
                <div className={styles.emptyState}>
                    No events found. Try adjusting your filters.
                </div>
            ) : (
                <div className={styles.eventsGrid}>
                    {filteredEvents.map((event, idx) => {
                        const category = inferCategory(event.title, event.description ?? undefined);
                        const catMeta = CATEGORIES.find(c => c.id === category) || CATEGORIES[1];
                        const gradient = GRADIENTS[idx % GRADIENTS.length];
                        const collegeName = colleges.find(c => String(c.id) == String(event.college_id))?.name
                            || (event.college_id ? `College ${event.college_id}` : 'Local Event');

                        return (
                            <Link href={`/events/${event.id}`} key={event.id} className={styles.eventCard} style={{ animationDelay: `${idx * 60}ms` }}>
                                {/* Banner Area */}
                                <div className={styles.cardBanner}>
                                    <div
                                        className={styles.bannerImage}
                                        style={{ background: gradient }}
                                    />

                                    <div className={styles.categoryBadge} style={{ background: catMeta.color }}>
                                        {catMeta.label}
                                    </div>

                                    {/* Using a wrapper div to position the timer absolutely */}
                                    <div className={styles.countdownFloat}>
                                        <CountdownTimer targetDate={event.start_time} />
                                    </div>

                                    <div className={styles.venueFloat}>
                                        <MapPin size={12} />
                                        <span>{event.venue?.name || `Venue ${event.venue_id}`}</span>
                                    </div>

                                    {event.registration_count !== undefined && event.registration_count > 0 && (
                                        <div className={styles.regBadge}>
                                            <Users size={10} /> {event.registration_count} joined
                                        </div>
                                    )}
                                </div>

                                <div className={styles.cardBody}>
                                    <div className={styles.dateRow}>
                                        <span className={styles.dateText}>
                                            {format(new Date(event.start_time), 'EEE, MMM d • h:mm a')}
                                        </span>
                                        {/* Mock rating for display */}
                                        <StarRating value={(event.avg_rating || 4.5)} size={14} readonly />
                                    </div>

                                    <h3 className={styles.eventTitle} title={event.title}>
                                        {event.title}
                                    </h3>

                                    <p className={styles.eventDesc}>
                                        {event.description || 'Join us for an amazing event with great people and fun activities.'}
                                    </p>

                                    <div className={styles.cardFooter}>
                                        <span className={styles.collegeName}>
                                            <Building2 size={12} />
                                            {collegeName}
                                        </span>
                                        <div className={styles.viewBtn}>
                                            View Details <ArrowRight size={14} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
