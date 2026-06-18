'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Event } from '@/lib/types';
import { LogOut, Ticket, QrCode, User as UserIcon, Mail, Building2, CheckCircle2, Calendar } from 'lucide-react';
import { eventsApi } from '@/services/api';
import styles from './profile.module.css';
import AchievementBadges from '@/components/AchievementBadges';
import CertificateGenerator from '@/components/CertificateGenerator';
import SocialShareCard from '@/components/SocialShareCard';
import { QRCodeSVG } from 'qrcode.react';

// Extended type for Ticket with Event details
interface TicketWithEvent {
    id: number;
    event_id: number;
    user_id: number;
    qr_code_hash: string;
    checked_in: boolean;
    event: Event;
}

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [tickets, setTickets] = useState<TicketWithEvent[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        } else {
            router.push('/login');
            return;
        }
        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            // In a real app, getMyTickets would return joined event data
            // For now we'll fetch tickets and events and join them manually if needed
            // Assuming getMyTickets mimics the backend call structure
            const ticketsRes = await eventsApi.getMyTickets();
            const allEventsRes = await eventsApi.getEvents();

            // Map tickets to events manually for this demo since backend returns normalized data
            // In real integration, use the relation
            const myTickets = ticketsRes.data.map((t: any) => {
                const event = allEventsRes.data.find((e: Event) => e.id === t.event_id);
                return { ...t, event };
            }).filter((t: any) => t.event) as TicketWithEvent[];

            setTickets(myTickets);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    if (!user) return null;

    // Derived Stats
    const eventsRegistered = tickets.length;
    const eventsAttended = tickets.filter(t => t.checked_in).length;
    const collegesVisited = new Set(tickets.map(t => t.event?.college_id).filter(Boolean)).size;

    // Mocked for now - in real app fetch from /reviews/user
    const reviewsWritten = Math.floor(eventsAttended * 0.5);
    const photosUploaded = eventsAttended > 0 ? 1 : 0;

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.avatar}>
                    {user.name ? user.name.charAt(0).toUpperCase() : <UserIcon size={32} />}
                </div>
                <div className={styles.userInfo}>
                    <h1 className={styles.userName}>{user.name || 'Participant'}</h1>
                    <div className={styles.userMeta}>
                        <div className={styles.metaItem}>
                            <Mail size={14} /> {user.email || 'No email'}
                        </div>
                        {user.college_id && (
                            <div className={styles.metaItem}>
                                <Building2 size={14} /> College ID: {user.college_id}
                            </div>
                        )}
                    </div>
                </div>
                <button onClick={handleLogout} className={styles.logoutButton} title="Logout">
                    <LogOut size={20} />
                </button>
            </div>

            {/* Stats */}
            <div className={styles.statsRow}>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{eventsRegistered}</div>
                    <div className={styles.statLabel}>Registered</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{eventsAttended}</div>
                    <div className={styles.statLabel}>Attended</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{reviewsWritten}</div>
                    <div className={styles.statLabel}>Reviews</div>
                </div>
            </div>

            {/* Badges */}
            <AchievementBadges
                eventsAttended={eventsAttended}
                eventsRegistered={eventsRegistered}
                reviewsWritten={reviewsWritten}
                photosUploaded={photosUploaded}
                collegesVisited={collegesVisited}
            />

            <div style={{ marginTop: '2.5rem' }}>
                <h3 className={styles.sectionTitle}>
                    <Ticket size={20} /> My Tickets
                </h3>

                {loading ? (
                    <div className={styles.emptyState}>Loading tickets...</div>
                ) : tickets.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Ticket size={48} className={styles.emptyIcon} />
                        <p className={styles.emptyText}>You haven't registered for any events yet.</p>
                    </div>
                ) : (
                    <div className={styles.ticketsList}>
                        {tickets.map((ticket) => (
                            <div key={ticket.id} className={styles.ticketCard}>
                                <div className={styles.ticketHeader}>
                                    <div className={styles.ticketTitle}>{ticket.event.title}</div>
                                    <div className={styles.ticketDate}>
                                        {new Date(ticket.event.start_time).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className={styles.ticketBody}>
                                    <div className={styles.qrContainer}>
                                        <QRCodeSVG value={ticket.qr_code_hash} size={100} />
                                    </div>
                                    <div className={styles.ticketDetails}>
                                        <div className={styles.ticketInfo}>
                                            <div style={{ fontWeight: 600, color: 'var(--foreground)' }}>
                                                {ticket.event.venue?.name || `Venue ${ticket.event.venue_id}`}
                                            </div>
                                            <div>{new Date(ticket.event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </div>

                                        <div className={styles.ticketId}>ID: {ticket.qr_code_hash.substring(0, 8).toUpperCase()}</div>

                                        <div className={styles.statusBadge + ' ' + (ticket.checked_in ? styles.statusAttended : styles.statusRegistered)}>
                                            {ticket.checked_in ? <><CheckCircle2 size={12} /> Checked In</> : <><Calendar size={12} /> Registered</>}
                                        </div>

                                        {/* Action Buttons for Attended Events */}
                                        <div className={styles.ticketActions}>
                                            <SocialShareCard
                                                participantName={user.name || 'Student'}
                                                eventTitle={ticket.event.title}
                                                achievement={ticket.checked_in ? 'Attended' : 'Going'}
                                                collegeName={user.college_id ? `College ${user.college_id}` : undefined}
                                            />

                                            {ticket.checked_in && (
                                                <CertificateGenerator
                                                    participantName={user.name || 'Student'}
                                                    eventTitle={ticket.event.title}
                                                    eventDate={ticket.event.start_time}
                                                    collegeName={user.college_id ? `College ${user.college_id}` : undefined}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
