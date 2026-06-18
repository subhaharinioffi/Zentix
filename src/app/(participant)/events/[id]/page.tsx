'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { eventsApi } from '@/services/api';
import { Event } from '@/lib/types';
import eventsData from '@/data/events_data.json';
import {
    Calendar, MapPin, ArrowLeft, Check, Loader2,
    Ticket, Camera, Star, MessageSquare, Clock, Share2,
    Info, User, Phone, Download, Utensils
} from 'lucide-react';
import styles from './events-detail.module.css';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import CountdownTimer from '@/components/CountdownTimer';
import StarRating from '@/components/StarRating';
import { useToast } from '@/components/Toast';
import PaymentModal from '@/components/PaymentModal';

export default function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const resolvedParams = use(params);
    const id = Number(resolvedParams.id);
    const { showToast } = useToast();

    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [registered, setRegistered] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [wantsHardCopy, setWantsHardCopy] = useState(false);

    // Mock reviews state
    const [reviews, setReviews] = useState([
        { id: 1, user: 'Alex Chen', rating: 5, text: 'Absolutely amazing event! Learned so much.', date: '2 days ago' },
        { id: 2, user: 'Sarah Jones', rating: 4, text: 'Great content, venue was a bit cold though.', date: '1 week ago' },
    ]);
    const [newReview, setNewReview] = useState('');
    const [newRating, setNewRating] = useState(0);

    // Gamified Rules State: Map of subEventIndex -> Set of ruleIndices
    const [readRules, setReadRules] = useState<{ [key: number]: Set<number> }>({});

    const toggleRule = (subIdx: number, ruleIdx: number) => {
        setReadRules(prev => {
            const newSet = new Set(prev[subIdx] || []);
            if (newSet.has(ruleIdx)) newSet.delete(ruleIdx);
            else newSet.add(ruleIdx);
            return { ...prev, [subIdx]: newSet };
        });
    };

    const getReadCount = (subIdx: number) => {
        return readRules[subIdx]?.size || 0;
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);

            // 1. Check if it's a "Rich" JSON event
            const richEventData = eventsData.find((d: any) => d.id === id) as any;

            let eventObj: Event | null = null;

            /*
            if (richEventData) {
                // Map JSON to Event interface
                eventObj = {
                    id: (richEventData as any).id,
                    title: (richEventData as any).event_name,
                    description: (richEventData as any).description,
                    date: (richEventData as any).date,
                    start_time: new Date((richEventData as any).date + 'T09:00:00').toISOString(),
                    end_time: new Date((richEventData as any).date + 'T17:00:00').toISOString(),
                    venue_id: 1,
                    venue: { name: (richEventData as any).college, capacity: 500 },
                    college_id: (richEventData as any).id,
                    organizer_id: 1,
                    category: 'tech',
                    is_live: false,
                    registration_count: Math.floor(Math.random() * 200) + 50,
                    avg_rating: 4.8,
                    image_url: `/events/poster-${(richEventData as any).id}.jpg`,
                    sub_events: (richEventData as any).events || [] // Attach sub-events
                };
            } else {
            */
            // 2. Fetch from API if not in JSON
            // 2. Fetch from API if not in JSON
            const eventRes = await eventsApi.getEventById(id);
            if (eventRes.data) {
                eventObj = eventRes.data;
            }


            setEvent(eventObj);

            // Check registration status
            const ticketsRes = await eventsApi.getMyTickets().catch(() => ({ data: [] }));
            if (ticketsRes?.data) {
                const isRegistered = ticketsRes.data.some((t: any) => t.event_id === id);
                setRegistered(isRegistered);
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!event) return;

        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        // Check if payment needed
        if (event.payment_mode === 'paid' || event.payment_mode === 'pass_only') {
            setShowPaymentModal(true);
            return;
        }

        // Free event registration
        await processRegistration();
    };

    const processRegistration = async (paymentData?: { amount: number }) => {
        if (!event) return;
        try {
            setRegistering(true);
            const response = await eventsApi.registerEvent(event.id, {
                wants_hard_copy: wantsHardCopy,
                amount_paid: paymentData?.amount || 0
            });

            if (response.data && response.data.success) {
                setRegistered(true);
                setShowPaymentModal(false);
                showToast('Successfully registered! 🎉', 'success');
            } else {
                showToast('Registration failed.', 'error');
            }
        } catch (err: any) {
            showToast(err.response?.data?.message || 'Registration failed', 'error');
        } finally {
            setRegistering(false);
        }
    };

    const handleSubmitReview = () => {
        if (!newReview.trim() || newRating === 0) return;
        setReviews([
            { id: Date.now(), user: 'You', rating: newRating, text: newReview, date: 'Just now' },
            ...reviews
        ]);
        setNewReview('');
        setNewRating(0);
        showToast('Review posted successfully', 'success');
    };

    if (loading) return <div className={styles.container}><Loader2 className="animate-spin" /></div>;
    if (!event) return <div className={styles.container}>Event not found</div>;

    const isLive = new Date(event.start_time) <= new Date() && new Date(event.end_time) >= new Date();
    const isPast = new Date(event.end_time) < new Date();

    return (
        <div className={styles.container}>
            {/* Hero Section */}
            <div className={styles.hero} style={{
                background: event.image_url ? `url(${event.image_url}) no-repeat center/cover` : 'var(--gradient-hero)'
            }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />

                <Link href="/feed" className={styles.backButton}>
                    <ArrowLeft size={16} /> Back
                </Link>
                <div className={styles.heroContent}>
                    <div>
                        <div className={styles.venueBadge}>
                            <MapPin size={12} /> {event.venue?.name || `Venue ${event.venue_id}`}
                        </div>
                        <h1 className={styles.eventTitle}>{event.title}</h1>
                    </div>

                    {!isPast && (
                        <div className={styles.countdownWrapper}>
                            <div className={styles.countdownLabel}>Starting In</div>
                            <CountdownTimer targetDate={event.start_time} />
                        </div>
                    )}
                </div>
            </div>

            <div className={styles.grid}>
                {/* Main Content */}
                <div className={styles.mainContent}>

                    {/* Meta Info Row */}
                    <div className={styles.metaList}>
                        <div className={styles.metaItem}>
                            <div className={styles.metaIcon}><Calendar size={18} /></div>
                            <div>
                                <div className={styles.metaLabel}>Date</div>
                                <div className={styles.metaValue}>{format(new Date(event.start_time), 'MMM do, yyyy')}</div>
                            </div>
                        </div>
                        <div className={styles.metaItem}>
                            <div className={styles.metaIcon}><Clock size={18} /></div>
                            <div>
                                <div className={styles.metaLabel}>Time</div>
                                <div className={styles.metaValue}>
                                    {format(new Date(event.start_time), 'h:mm a')} - {format(new Date(event.end_time), 'h:mm a')}
                                </div>
                            </div>
                        </div>
                        <div className={styles.metaItem}>
                            <div className={styles.metaIcon}><Ticket size={18} /></div>
                            <div>
                                <div className={styles.metaLabel}>Spot</div>
                                <div className={styles.metaValue}>{event.registration_count || 0} registered</div>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>About Event</h3>
                        <p className={styles.description}>
                            {event.description || "Join us for an exciting event! No description provided."}
                        </p>

                        {/* Sub Events Loop (For Fests) */}
                        {event.sub_events && event.sub_events.length > 0 && (
                            <div style={{ marginTop: '2rem' }}>
                                <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Featured Events</h4>
                                <div style={{ display: 'grid', gap: '1.5rem' }}>
                                    {event.sub_events.map((sub, idx) => (
                                        <div key={idx} style={{
                                            background: 'rgba(255,255,255,0.03)',
                                            padding: '1.25rem',
                                            borderRadius: 'var(--radius)',
                                            border: '1px solid var(--border)'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                                <h5 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>{sub.title}</h5>
                                                {sub.food_provided && (
                                                    <span className={styles.foodBadge}>
                                                        <Utensils size={12} /> Lunch Provided
                                                    </span>
                                                )}
                                            </div>

                                            {/* Gamified Rules Checklist */}
                                            {sub.rules && (
                                                <div className={styles.gamifiedRules}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                                                        <span>Rules Compliance</span>
                                                        <span>{getReadCount(idx)}/{sub.rules.length} Read</span>
                                                    </div>
                                                    {/* Progress Bar */}
                                                    <div style={{ height: 4, background: 'var(--muted)', borderRadius: 2, marginBottom: '1rem', overflow: 'hidden' }}>
                                                        <div style={{
                                                            height: '100%',
                                                            width: `${(getReadCount(idx) / sub.rules.length) * 100}%`,
                                                            background: getReadCount(idx) === sub.rules.length ? 'var(--success)' : 'var(--primary)',
                                                            transition: 'all 0.3s ease'
                                                        }} />
                                                    </div>

                                                    <ul className={styles.rulesList} style={{ marginBottom: '1rem' }}>
                                                        {sub.rules.map((rule, rIdx) => {
                                                            const isRead = readRules[idx]?.has(rIdx);
                                                            return (
                                                                <li
                                                                    key={rIdx}
                                                                    className={`${styles.ruleItem} ${isRead ? styles.ruleRead : ''}`}
                                                                    onClick={() => toggleRule(idx, rIdx)}
                                                                    style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                                                >
                                                                    <div className={styles.ruleIcon} style={{
                                                                        background: isRead ? 'var(--success)' : 'var(--muted)',
                                                                        color: isRead ? 'white' : 'var(--muted-foreground)'
                                                                    }}>
                                                                        {isRead ? <Check size={12} /> : <Info size={14} />}
                                                                    </div>
                                                                    <span style={{ textDecoration: isRead ? 'line-through' : 'none', opacity: isRead ? 0.6 : 1 }}>{rule}</span>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Coordinators */}
                                            {sub.coordinators && (
                                                <div className={styles.coordinatorGrid}>
                                                    {sub.coordinators.map((coord, cIdx) => (
                                                        <div key={cIdx} className={styles.coordinatorCard}>
                                                            <div className={styles.coordAvatar}>
                                                                {coord.name.charAt(0)}
                                                            </div>
                                                            <div className={styles.coordInfo}>
                                                                <div className={styles.coordName}>{coord.name}</div>
                                                                <div className={styles.coordRole}>{coord.role} Coordinator</div>
                                                                <a href={`tel:${coord.phone}`} className={styles.coordPhone}>
                                                                    <Phone size={12} /> {coord.phone}
                                                                </a>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Sub Event Pricing */}
                                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                                                    {sub.is_paid ? `Entry Fee: ₹${sub.entry_fee}` : 'Free Entry'}
                                                </div>
                                                {sub.brochure_url && (
                                                    <button className={styles.brochureButton} style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                                                        <Download size={14} /> Brochure
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Pass Options (Mocked for now) */}
                    {event.sub_events && (
                        <div className={styles.section}>
                            <h3 className={styles.sectionTitle}><Ticket size={18} /> Pass Options</h3>
                            <div className={styles.passCard}>
                                <div className={styles.passInfo}>
                                    <h4>Flagship Pass</h4>
                                    <p style={{ color: 'var(--muted-foreground)' }}>Access to all flagship events + Lunch</p>
                                </div>
                                <div className={styles.passPrice}>₹300</div>
                            </div>
                            <div className={styles.passCard} style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                                <div className={styles.passInfo}>
                                    <h4 style={{ color: 'var(--foreground)' }}>Basic Pass</h4>
                                    <p style={{ color: 'var(--muted-foreground)' }}>Access to 2 non-flagship events</p>
                                </div>
                                <div className={styles.passPrice}>₹150</div>
                            </div>
                        </div>
                    )}

                    {/* Reviews */}
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>
                            <MessageSquare size={18} /> Reviews
                        </h3>

                        {/* Write Review */}
                        {isPast && (
                            <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                                <div style={{ marginBottom: '0.5rem' }}>Rate this event:</div>
                                <StarRating value={newRating} onChange={setNewRating} size={24} />
                                <textarea
                                    className={styles.reviewInput}
                                    placeholder="Share your experience..."
                                    value={newReview}
                                    onChange={(e) => setNewReview(e.target.value)}
                                    style={{
                                        width: '100%', marginTop: '0.75rem', padding: '0.75rem',
                                        background: 'var(--muted)', border: '1px solid var(--border)',
                                        borderRadius: 'var(--radius)', color: 'var(--foreground)',
                                        minHeight: '80px'
                                    }}
                                />
                                <button
                                    onClick={handleSubmitReview}
                                    style={{
                                        marginTop: '0.75rem', padding: '0.5rem 1rem',
                                        background: 'var(--primary)', color: 'white', border: 'none',
                                        borderRadius: 'var(--radius)', cursor: 'pointer', fontWeight: 600
                                    }}
                                >
                                    Post Review
                                </button>
                            </div>
                        )}

                        <div className={styles.reviewsList}>
                            {reviews.map(review => (
                                <div key={review.id} className={styles.reviewCard}>
                                    <div className={styles.reviewHeader}>
                                        <div className={styles.reviewerName}>{review.user}</div>
                                        <span className={styles.reviewDate}>{review.date}</span>
                                    </div>
                                    <StarRating value={review.rating} size={14} readonly />
                                    <p className={styles.reviewText} style={{ marginTop: '0.5rem' }}>{review.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className={styles.sidebar}>
                    <div className={styles.sidebarCard}>
                        <h3 className={styles.sidebarTitle}>Registration</h3>

                        <div className={styles.detailsList}>
                            {registered ? (
                                <div style={{ textAlign: 'center', padding: '1rem' }}>
                                    <div style={{
                                        width: 60, height: 60, borderRadius: '50%', background: 'rgba(0,255,136,0.1)',
                                        color: '#00b894', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        margin: '0 auto 1rem'
                                    }}>
                                        <Check size={32} />
                                    </div>
                                    <h4 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.25rem' }}>You're Going!</h4>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>Ticket is in your profile.</p>
                                </div>
                            ) : (
                                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                                    Secure your spot for this event. Limited seats available.
                                </p>
                            )}
                        </div>

                        <button
                            onClick={handleRegister}
                            disabled={registering || registered}
                            className={cn(
                                styles.registerButton,
                                registered ? styles.registerDone : styles.registerDefault
                            )}
                        >
                            {registering ? (
                                <><Loader2 className="animate-spin" style={{ marginRight: 8 }} /> Processing</>
                            ) : registered ? (
                                "View Ticket"
                            ) : (
                                "Register Now"
                            )}
                        </button>

                        {!registered && (
                            <div className={styles.registerHint}>
                                Fast filling! 32 people viewing this page.
                            </div>
                        )}

                        {/* Hard Copy Certificate Option */}
                        {!registered && event?.is_hard_copy_enabled && (
                            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={wantsHardCopy}
                                        onChange={(e) => setWantsHardCopy(e.target.checked)}
                                        style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Hard Copy Certificate</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                                            Add for ₹{event.hard_copy_price}
                                        </div>
                                    </div>
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Payment Modal */}
                    <PaymentModal
                        isOpen={showPaymentModal}
                        onClose={() => setShowPaymentModal(false)}
                        amount={(event?.registration_fee || 0) + (wantsHardCopy ? (event?.hard_copy_price || 0) : 0)}
                        eventName={event?.title || ''}
                        onSuccess={() => processRegistration({
                            amount: (event?.registration_fee || 0) + (wantsHardCopy ? (event?.hard_copy_price || 0) : 0)
                        })}
                    />

                    {/* Share Button */}
                    <button
                        style={{
                            width: '100%', marginTop: '1rem', padding: '0.75rem',
                            background: 'var(--muted)', border: '1px solid var(--border)',
                            borderRadius: 'var(--radius)', color: 'var(--foreground)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                            cursor: 'pointer', fontWeight: 600
                        }}
                        onClick={() => {
                            navigator.clipboard.writeText(window.location.href);
                            showToast('Link copied to clipboard!', 'success');
                        }}
                    >
                        <Share2 size={16} /> Share Event
                    </button>

                    {/* Photo Booth Banner — available for all events */}
                    <Link href={`/events/${id}/photo-booth`} className={styles.photoBoothBanner} style={{ marginTop: '1.5rem' }}>
                        <div>
                            <div className={styles.pbTitle}>📸 AI Photo Booth</div>
                            <div className={styles.pbDesc} style={{ fontSize: '0.75rem' }}>Snap a selfie with exclusive event frames</div>
                        </div>
                        <div className={styles.pbIcon} style={{ width: 36, height: 36 }}><Camera size={18} /></div>
                    </Link>
                </div>
            </div>

            {/* Mobile FAB */}
            <div className={styles.mobileFab}>
                <button
                    onClick={handleRegister}
                    disabled={registering || registered}
                    style={{
                        width: '100%', padding: '1rem', borderRadius: 'var(--radius-lg)',
                        background: registered ? '#00b894' : 'var(--primary)',
                        color: 'white', border: 'none', fontWeight: 700, fontSize: '1rem'
                    }}
                >
                    {registered ? "View Ticket" : "Register Now"}
                </button>
            </div>
        </div>
    );
}
