'use client';

import { useMemo } from 'react';

interface Badge {
    id: string;
    name: string;
    emoji: string;
    description: string;
    earned: boolean;
}

interface AchievementBadgesProps {
    eventsAttended: number;
    eventsRegistered: number;
    reviewsWritten: number;
    photosUploaded: number;
    collegesVisited: number;
}

export default function AchievementBadges({ eventsAttended, eventsRegistered, reviewsWritten, photosUploaded, collegesVisited }: AchievementBadgesProps) {
    const badges: Badge[] = useMemo(() => [
        { id: 'first-event', name: 'First Steps', emoji: '🎯', description: 'Register for your first event', earned: eventsRegistered >= 1 },
        { id: 'first-attend', name: 'Showtime!', emoji: '🎪', description: 'Attend your first event', earned: eventsAttended >= 1 },
        { id: 'five-events', name: 'Event Explorer', emoji: '🚀', description: 'Attend 5 events', earned: eventsAttended >= 5 },
        { id: 'ten-events', name: 'Event Veteran', emoji: '🏆', description: 'Attend 10 events', earned: eventsAttended >= 10 },
        { id: 'reviewer', name: 'Thoughtful Critic', emoji: '✍️', description: 'Write 3 reviews', earned: reviewsWritten >= 3 },
        { id: 'photo-star', name: 'Photo Star', emoji: '📸', description: 'Use the photo booth', earned: photosUploaded >= 1 },
        { id: 'multi-college', name: 'College Hopper', emoji: '🏫', description: 'Attend events from 3 colleges', earned: collegesVisited >= 3 },
        { id: 'social', name: 'Social Butterfly', emoji: '🦋', description: 'Register for 10 events', earned: eventsRegistered >= 10 },
    ], [eventsAttended, eventsRegistered, reviewsWritten, photosUploaded, collegesVisited]);

    const earnedCount = badges.filter(b => b.earned).length;

    return (
        <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--foreground)' }}>
                    Achievements
                </h3>
                <span style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)' }}>
                    {earnedCount}/{badges.length} unlocked
                </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
                {badges.map(badge => (
                    <div
                        key={badge.id}
                        style={{
                            padding: '0.875rem',
                            background: badge.earned ? 'rgba(108, 92, 231, 0.1)' : 'var(--muted)',
                            border: `1px solid ${badge.earned ? 'rgba(108, 92, 231, 0.3)' : 'var(--border)'}`,
                            borderRadius: 'var(--radius)',
                            textAlign: 'center',
                            opacity: badge.earned ? 1 : 0.5,
                            transition: 'all 0.3s',
                            filter: badge.earned ? 'none' : 'grayscale(1)',
                        }}
                    >
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.375rem' }}>{badge.emoji}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.125rem' }}>
                            {badge.name}
                        </div>
                        <div style={{ fontSize: '0.625rem', color: 'var(--muted-foreground)' }}>
                            {badge.description}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
