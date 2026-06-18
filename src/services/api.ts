import axios from 'axios';
import { Event, User, Registration } from '@/lib/types';
import eventsData from '@/data/events_data.json';

const API_URL = 'http://localhost:3001';

// Mock DB Key for LocalStorage
const DB_KEY = 'zentix_sim_db';

// Helper to get simulated database
function getDB(): any {
    if (typeof window === 'undefined') return {};
    let dbStr = localStorage.getItem(DB_KEY);
    if (!dbStr) {
        const initialDB = seedInitialData();
        localStorage.setItem(DB_KEY, JSON.stringify(initialDB));
        return initialDB;
    }
    return JSON.parse(dbStr);
}

// Helper to save simulated database
function saveDB(db: any) {
    if (typeof window !== 'undefined') {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
    }
}

// Helper to get currently logged in user
function getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Initial Data Seeding
function seedInitialData() {
    const db: any = {
        users: [
            { id: 1, phone_number: '+19999999999', name: 'Rahul Sharma', role: 'organizer', gender: 'male', college_id: 1, created_at: new Date().toISOString() },
            { id: 99, phone_number: '+10000000000', name: 'Admin Principal', role: 'organizer', gender: 'male', college_id: 1, created_at: new Date().toISOString() },
            { id: 2, phone_number: '+18888888888', name: 'Priya Patel', role: 'participant', gender: 'female', college_id: 1, created_at: new Date().toISOString() },
            { id: 3, phone_number: '+17777777777', name: 'Arjun Reddy', role: 'participant', gender: 'male', college_id: 2, created_at: new Date().toISOString() },
            { id: 4, phone_number: '+16666666666', name: 'Sneha Gupta', role: 'organizer', gender: 'female', college_id: 2, created_at: new Date().toISOString() },
            { id: 10, phone_number: '+919900000004', name: 'KCOA Admin', role: 'organizer', college_id: 4, email: 'admin@kcoa.edu', password_hash: 'h_c7fj4v', created_at: new Date().toISOString() }
        ],
        colleges: [
            { id: 1, name: 'KG College of Arts and Science', short_name: 'KGCAS', banner_url: '/uploads/banners/default.png', banner_width: 1200, banner_height: 400, color: '#1e3a8a', student_count: 1200, event_count: 2, created_at: new Date().toISOString() },
            { id: 2, name: 'PSG College of Arts & Science', short_name: 'PSGCAS', banner_url: '/uploads/banners/default.png', banner_width: 1200, banner_height: 400, color: '#3b82f6', student_count: 2400, event_count: 1, created_at: new Date().toISOString() },
            { id: 3, name: 'IIT Bombay', short_name: 'IITB', banner_url: '/uploads/banners/default.png', banner_width: 1200, banner_height: 400, color: '#2c5282', student_count: 5000, event_count: 1, created_at: new Date().toISOString() },
            { id: 4, name: 'BITS Pilani', short_name: 'BITS', banner_url: '/uploads/banners/default.png', banner_width: 1200, banner_height: 400, color: '#3b82f6', student_count: 3500, event_count: 1, created_at: new Date().toISOString() }
        ],
        venues: [
            { id: 1, name: 'Main Auditorium', capacity: 500, location: 'Building A, Ground Floor', description: 'Central Auditorium' },
            { id: 2, name: 'Seminar Hall A', capacity: 100, location: 'Building B, 2nd Floor', description: 'Small seminar room' },
            { id: 3, name: 'Lab Complex', capacity: 50, location: 'IT Building, 3rd Floor', description: 'Advanced computer lab' },
            { id: 4, name: 'BITS Ground', capacity: 2000, location: 'Open Arena', description: 'Sports and cultural ground' }
        ],
        events: [],
        registrations: [],
        reviews: [],
        photo_booth: [],
        venue_qr_codes: [],
        leaderboard_events: [],
        scores: [],
        teams: [],
        volunteer_calls: [],
        volunteer_signups: [],
        bus_routes: [],
        campus_nav_points: []
    };

    // Seed events from eventsData
    eventsData.forEach((feEvent: any, index: number) => {
        let college = db.colleges.find((c: any) => c.name.toLowerCase() === feEvent.college.toLowerCase());
        if (!college) {
            const newId = db.colleges.length + 1;
            college = {
                id: newId,
                name: feEvent.college,
                short_name: feEvent.college.split(' ').map((w: string) => w[0]).join('').substring(0, 4).toUpperCase(),
                banner_url: '/uploads/banners/default.png',
                banner_width: 1200,
                banner_height: 400,
                color: '#3b82f6',
                student_count: 1000,
                event_count: 1,
                created_at: new Date().toISOString()
            };
            db.colleges.push(college);
        }

        let organizer = db.users.find((u: any) => u.role === 'organizer' && u.college_id === college.id);
        if (!organizer) {
            const newId = db.users.length + 1;
            organizer = {
                id: newId,
                phone_number: `+9199${String(college.id).padStart(8, '0')}`,
                name: `${college.short_name} Admin`,
                role: 'organizer',
                college_id: college.id,
                email: `admin@${college.short_name.toLowerCase()}.edu`,
                password_hash: 'h_c7fj4v', // default: 'campus2026'
                created_at: new Date().toISOString()
            };
            db.users.push(organizer);
        }

        let venue = db.venues[index % db.venues.length];

        const subEvents = (feEvent.events || []).map((se: any) => ({
            title: se.title || se.event_name || 'Sub Event',
            category: se.category || 'Tech',
            rules: se.rules || [],
            coordinators: se.coordinators || [],
            is_paid: se.is_paid || false,
            entry_fee: se.entry_fee || 0,
            pass_tier: se.pass_tier || 'free',
            food_provided: se.food_provided || false
        }));

        db.events.push({
            id: feEvent.id,
            title: feEvent.event_name,
            description: feEvent.description,
            venue_id: venue.id,
            organizer_id: organizer.id,
            college_id: college.id,
            start_time: `${feEvent.date}T09:00:00.000Z`,
            end_time: `${feEvent.date}T17:00:00.000Z`,
            payment_mode: subEvents.some((s: any) => s.is_paid) ? 'paid' : 'free',
            registration_fee: subEvents.reduce((sum: number, s: any) => sum + (s.entry_fee || 0), 0) / (subEvents.length || 1),
            is_hard_copy_enabled: true,
            hard_copy_price: 50,
            special_prizes: ['1st Place', '2nd Place'],
            sub_events: subEvents,
            rules: ['Must carry college ID', 'No misbehavior inside campus'],
            coordinators: [{ name: 'Dr. Ramesh Kumar', phone: '+919876543210', role: 'staff' }]
        });
    });

    // Seed some checkins & registrations for metrics
    db.users.filter((u: any) => u.role === 'participant').forEach((user: any) => {
        db.events.slice(0, 3).forEach((event: any) => {
            db.registrations.push({
                id: db.registrations.length + 1,
                user_id: user.id,
                event_id: event.id,
                qr_code_hash: `qr_${user.id}_${event.id}_${Math.random().toString(36).substring(7)}`,
                checked_in: Math.random() > 0.3,
                check_in_time: new Date().toISOString(),
                wants_hard_copy: Math.random() > 0.5,
                amount_paid: event.registration_fee || 0
            });
        });
    });

    // Seed a couple of leaderboard events
    db.events.slice(0, 2).forEach((event: any) => {
        const lbId = db.leaderboard_events.length + 1;
        db.leaderboard_events.push({
            id: lbId,
            event_id: event.id,
            criteria: [
                { name: 'Coding Efficiency', max_score: 50 },
                { name: 'Design Aesthetics', max_score: 50 }
            ],
            attendance_boost: 5,
            created_at: new Date().toISOString()
        });

        db.users.filter((u: any) => u.role === 'participant').forEach((user: any, ui: number) => {
            db.scores.push({
                id: db.scores.length + 1,
                leaderboard_event_id: lbId,
                user_id: user.id,
                college_id: user.college_id || 1,
                criteria_scores: {
                    'Coding Efficiency': 40 - ui * 5,
                    'Design Aesthetics': 45 - ui * 3
                },
                bonus: 5,
                total: 90 - ui * 8,
                judged_by: 1,
                created_at: new Date().toISOString()
            });
        });
    });

    // Seed volunteer calls
    db.events.slice(0, 2).forEach((event: any) => {
        db.volunteer_calls.push({
            id: db.volunteer_calls.length + 1,
            event_id: event.id,
            organizer_id: event.organizer_id,
            title: 'Technical Assistant Needed',
            description: 'Looking for students to manage stage projector and sound system.',
            role: 'Stage Coordinator',
            slots: 3,
            filled: 1,
            perks: 'Free Lunch & Certificate of Volunteerism',
            deadline: new Date(new Date(event.start_time).getTime() - 86400000).toISOString(),
            created_at: new Date().toISOString()
        });
    });

    db.volunteer_signups.push({
        id: 1,
        call_id: 1,
        user_id: 2,
        message: 'I have experience in running college audio systems.',
        status: 'pending',
        created_at: new Date().toISOString()
    });

    db.bus_routes.push(
        { id: 1, college_id: 1, route_name: 'Town Hall to Campus', route_number: 'A1', type: 'govt', stops: ['Town Hall', 'Gandhipuram', 'KGCAS'], frequency: 'Every 20 mins', first_bus: '07:30 AM', last_bus: '06:30 PM', fare_approx: 'Rs. 15', notes: 'Very frequent direct bus', created_at: new Date().toISOString() },
        { id: 2, college_id: 2, route_name: 'Railway Station to PSG', route_number: 'P12', type: 'campus_shuttle', stops: ['Station', 'Avinashi Road', 'PSG'], frequency: 'Every 30 mins', first_bus: '08:00 AM', last_bus: '05:00 PM', fare_approx: 'Free', notes: 'For students only', created_at: new Date().toISOString() }
    );

    db.campus_nav_points.push(
        { id: 1, college_id: 1, name: 'Main Block Reception', type: 'building', directions: 'Walk straight from the entrance gate, 100 meters on the right.', nearest_bus_stop: 'College Gate Stop', floor: 'Ground Floor', created_at: new Date().toISOString() },
        { id: 2, college_id: 1, name: 'Main Canteen', type: 'canteen', directions: 'Behind the playground, next to the indoor sports hall.', nearest_bus_stop: 'College Gate Stop', created_at: new Date().toISOString() }
    );

    return db;
}

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const authApi = {
    sendOtp: async (phone: string): Promise<any> => {
        return { data: { success: true, message: 'OTP sent successfully (code: 1234)' } };
    },
    verifyOtp: async (phone: string, code: string, role?: string): Promise<any> => {
        const db = getDB();
        let user = db.users.find((u: any) => u.phone_number === phone);
        let isNewUser = false;
        if (!user) {
            isNewUser = true;
            user = {
                id: db.users.length + 1,
                phone_number: phone,
                name: null,
                role: role || 'participant',
                college_id: 1,
                created_at: new Date().toISOString()
            };
            db.users.push(user);
            saveDB(db);
        }
        return {
            data: {
                success: true,
                accessToken: 'mock-jwt-token-xyz',
                refreshToken: 'mock-refresh-token-xyz',
                user,
                isNewUser
            }
        };
    },
    loginWithEmail: async (email: string, password: string): Promise<any> => {
        const db = getDB();
        let user = db.users.find((u: any) => u.email === email);
        if (!user) {
            user = {
                id: 10,
                phone_number: '+919900000004',
                name: 'KCOA Admin',
                role: 'organizer',
                college_id: 4,
                email: email,
                created_at: new Date().toISOString()
            };
            db.users.push(user);
            saveDB(db);
        }
        return {
            data: {
                success: true,
                accessToken: 'mock-jwt-token-admin',
                user
            }
        };
    },
    getTeam: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: [] };
        const teamUsers = db.users.filter((u: any) => u.college_id === user.college_id && u.id !== user.id);
        return { success: true, data: teamUsers };
    },
    addTeamMember: async (data: { name: string; email: string; password: string }): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const newId = db.users.length + 1;
        const newMember = {
            id: newId,
            phone_number: `+9199${Math.floor(10000000 + Math.random() * 90000000)}`,
            name: data.name,
            role: 'organizer',
            college_id: user?.college_id || 1,
            email: data.email,
            password_hash: 'h_c7fj4v',
            created_at: new Date().toISOString()
        };
        db.users.push(newMember);
        saveDB(db);
        return { success: true, data: newMember };
    }
};

export const eventsApi = {
    getEvents: async (): Promise<any> => {
        const db = getDB();
        const enriched = db.events.map((e: any) => {
            const venue = db.venues.find((v: any) => v.id === e.venue_id);
            const college = db.colleges.find((c: any) => c.id === e.college_id);
            const reviews = db.reviews.filter((r: any) => r.event_id === e.id);
            const regs = db.registrations.filter((r: any) => r.event_id === e.id);
            const avgRating = reviews.length > 0
                ? Math.round((reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length) * 10) / 10
                : null;
            return {
                ...e,
                venue: venue ? { name: venue.name, capacity: venue.capacity } : null,
                college: college ? { name: college.name, short_name: college.short_name, color: college.color } : null,
                avg_rating: avgRating,
                review_count: reviews.length,
                registration_count: regs.length
            };
        });
        return { success: true, data: enriched };
    },
    importEvents: async (events: Partial<Event>[]): Promise<any> => {
        const db = getDB();
        const results: any[] = [];
        events.forEach(e => {
            const newId = db.events.length + 101;
            const newEvent = {
                id: newId,
                title: e.title,
                description: e.description,
                venue_id: e.venue_id || 1,
                organizer_id: e.organizer_id || 1,
                college_id: e.college_id || 1,
                start_time: e.start_time || new Date().toISOString(),
                end_time: e.end_time || new Date().toISOString(),
                payment_mode: e.payment_mode || 'free',
                registration_fee: e.registration_fee || 0,
                is_hard_copy_enabled: e.is_hard_copy_enabled || false,
                hard_copy_price: e.hard_copy_price || 0,
                special_prizes: e.special_prizes || [],
                sub_events: e.sub_events || [],
                rules: e.rules || [],
                coordinators: e.coordinators || []
            };
            db.events.push(newEvent);
            results.push(newEvent);
        });
        saveDB(db);
        return { success: true, data: { imported: results.length, failed: 0, results } };
    },
    createEvent: async (data: Partial<Event>): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const newId = db.events.length + 101;
        const newEvent = {
            id: newId,
            title: data.title,
            description: data.description,
            venue_id: data.venue_id || 1,
            organizer_id: user?.id || 1,
            college_id: user?.college_id || 1,
            start_time: data.start_time || new Date().toISOString(),
            end_time: data.end_time || new Date().toISOString(),
            payment_mode: data.payment_mode || 'free',
            registration_fee: Number(data.registration_fee) || 0,
            is_hard_copy_enabled: Boolean(data.is_hard_copy_enabled),
            hard_copy_price: Number(data.hard_copy_price) || 0,
            special_prizes: data.special_prizes || [],
            sub_events: data.sub_events || [],
            rules: data.rules || [],
            coordinators: data.coordinators || []
        };
        db.events.push(newEvent);
        saveDB(db);
        return { success: true, data: newEvent };
    },
    getMyTickets: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: [] };
        const myRegs = db.registrations.filter((r: any) => r.user_id === user.id);
        const enriched = myRegs.map((r: any) => {
            const event = db.events.find((e: any) => e.id === r.event_id);
            const venue = event ? db.venues.find((v: any) => v.id === event.venue_id) : null;
            return {
                ...r,
                event: event ? {
                    ...event,
                    venue: venue ? { name: venue.name } : null
                } : null
            };
        });
        return { success: true, data: enriched };
    },
    registerEvent: async (eventId: number, data?: { wants_hard_copy?: boolean, amount_paid?: number }): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        const existing = db.registrations.find((r: any) => r.user_id === user.id && r.event_id === eventId);
        if (existing) return { data: { success: true, message: 'Already registered' } };

        const newReg = {
            id: db.registrations.length + 1,
            user_id: user.id,
            event_id: eventId,
            qr_code_hash: `qr_${user.id}_${eventId}_${Math.random().toString(36).substring(7)}`,
            checked_in: false,
            check_in_time: null,
            wants_hard_copy: data?.wants_hard_copy || false,
            amount_paid: data?.amount_paid || 0
        };
        db.registrations.push(newReg);
        saveDB(db);
        return { data: { success: true, data: newReg } };
    },
    getEventById: async (id: number): Promise<any> => {
        const db = getDB();
        const e = db.events.find((event: any) => event.id === id);
        if (!e) throw new Error('Event not found');
        const venue = db.venues.find((v: any) => v.id === e.venue_id);
        const college = db.colleges.find((c: any) => c.id === e.college_id);
        const reviews = db.reviews.filter((r: any) => r.event_id === e.id);
        const regs = db.registrations.filter((r: any) => r.event_id === e.id);
        const avgRating = reviews.length > 0
            ? Math.round((reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length) * 10) / 10
            : null;
        return {
            success: true,
            data: {
                ...e,
                venue: venue ? { name: venue.name, capacity: venue.capacity } : null,
                college: college ? { name: college.name, short_name: college.short_name, color: college.color } : null,
                avg_rating: avgRating,
                review_count: reviews.length,
                registration_count: regs.length
            }
        };
    },
    getAnalytics: async (): Promise<any> => {
        const db = getDB();
        const analytics = db.events.map((e: any) => {
            const eventRegs = db.registrations.filter((r: any) => r.event_id === e.id);
            const checkedIn = eventRegs.filter((r: any) => r.checked_in);
            const venue = db.venues.find((v: any) => v.id === e.venue_id);
            return {
                id: e.id,
                title: e.title,
                venue: venue?.name || `Venue ${e.venue_id}`,
                venueCapacity: venue?.capacity || 0,
                registrations: eventRegs.length,
                checkedIn: checkedIn.length,
                checkInRate: eventRegs.length > 0 ? Math.round((checkedIn.length / eventRegs.length) * 100) : 0,
                startTime: e.start_time
            };
        });
        const totalRegistrations = db.registrations.length;
        const totalCheckedIn = db.registrations.filter((r: any) => r.checked_in).length;
        return {
            success: true,
            data: {
                events: analytics,
                summary: {
                    totalEvents: db.events.length,
                    totalRegistrations,
                    totalCheckedIn,
                    overallCheckInRate: totalRegistrations > 0 ? Math.round((totalCheckedIn / totalRegistrations) * 100) : 0
                }
            }
        };
    },
    getVenues: async (): Promise<any> => {
        const db = getDB();
        return { data: db.venues };
    }
};

export const collegesApi = {
    getAll: async (): Promise<any> => {
        const db = getDB();
        return { success: true, data: db.colleges };
    },
    getById: async (id: number): Promise<any> => {
        const db = getDB();
        const college = db.colleges.find((c: any) => c.id === id);
        return { success: true, data: college };
    },
    getBySlug: async (slug: string): Promise<any> => {
        const db = getDB();
        const college = db.colleges.find((c: any) => c.short_name.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase().includes(slug.toLowerCase())) || db.colleges[0];
        const enrichedCollege = {
            ...college,
            slug: college.short_name.toLowerCase(),
            organizer_count: db.users.filter((u: any) => u.role === 'organizer' && u.college_id === college.id).length,
            total_registrations: db.registrations.filter((r: any) => {
                const event = db.events.find((e: any) => e.id === r.event_id);
                return event && event.college_id === college.id;
            }).length,
            events: db.events.filter((e: any) => e.college_id === college.id).map((e: any) => ({
                id: e.id,
                title: e.title,
                description: e.description,
                banner_url: e.banner_url || '/uploads/banners/default.png',
                start_time: e.start_time,
                end_time: e.end_time,
                venue: db.venues.find((v: any) => v.id === e.venue_id),
                category: e.sub_events?.[0]?.category || 'Tech',
                registration_count: db.registrations.filter((r: any) => r.event_id === e.id).length
            })),
            organizers: db.users.filter((u: any) => u.role === 'organizer' && u.college_id === college.id).map((u: any) => ({
                id: u.id,
                name: u.name
            }))
        };
        return { data: enrichedCollege };
    },
    create: async (data: { name: string; short_name?: string; color?: string }): Promise<any> => {
        const db = getDB();
        const newCollege = {
            id: db.colleges.length + 1,
            name: data.name,
            short_name: data.short_name || data.name.substring(0, 4).toUpperCase(),
            banner_url: '/uploads/banners/default.png',
            banner_width: 1200,
            banner_height: 400,
            color: data.color || '#6c5ce7',
            student_count: 500,
            event_count: 0,
            created_at: new Date().toISOString()
        };
        db.colleges.push(newCollege);
        saveDB(db);
        return { success: true, data: newCollege };
    },
    update: async (id: number, data: any): Promise<any> => {
        const db = getDB();
        const idx = db.colleges.findIndex((c: any) => c.id === id);
        if (idx !== -1) {
            db.colleges[idx] = { ...db.colleges[idx], ...data };
            saveDB(db);
        }
        return { success: true, data: db.colleges[idx] };
    }
};

export const reviewsApi = {
    getForEvent: async (eventId: number) => {
        const db = getDB();
        const reviews = db.reviews.filter((r: any) => r.event_id === eventId);
        const enriched = reviews.map((r: any) => {
            const user = db.users.find((u: any) => u.id === r.user_id);
            const college = user ? db.colleges.find((c: any) => c.id === user.college_id) : null;
            return {
                ...r,
                user: user ? { name: user.name || 'Anonymous', college: college?.short_name || 'External' } : { name: 'Anonymous' }
            };
        });
        return { success: true, data: enriched };
    },
    create: async (data: { event_id: number; rating: number; comment?: string }): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const newReview = {
            id: db.reviews.length + 1,
            event_id: data.event_id,
            user_id: user?.id || 1,
            rating: data.rating,
            comment: data.comment || '',
            created_at: new Date().toISOString()
        };
        db.reviews.push(newReview);
        saveDB(db);
        return { success: true, data: newReview };
    }
};

export const venueQRApi = {
    getCode: async (eventId: number): Promise<any> => {
        const db = getDB();
        const event = db.events.find((e: any) => e.id === eventId);
        const code = `V-${eventId}-${Math.random().toString(36).substring(7).toUpperCase()}`;
        return {
            success: true,
            data: {
                code: code,
                event_title: event?.title || 'Event Venue',
                expires_at: new Date(Date.now() + 30000).toISOString(),
                rotation_interval: 30
            }
        };
    },
    checkIn: async (data: { event_id: number; venue_code: string }): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        let reg = db.registrations.find((r: any) => r.user_id === user.id && r.event_id === data.event_id);
        if (!reg) {
            reg = {
                id: db.registrations.length + 1,
                user_id: user.id,
                event_id: data.event_id,
                qr_code_hash: `qr_${user.id}_${data.event_id}`,
                checked_in: true,
                check_in_time: new Date().toISOString()
            };
            db.registrations.push(reg);
        } else {
            reg.checked_in = true;
            reg.check_in_time = new Date().toISOString();
        }
        saveDB(db);
        return { success: true, message: 'Check-in successful', data: reg };
    }
};

export const leaderboardApi = {
    create: async (data: { event_id: number; criteria: { name: string; max_score: number }[]; attendance_boost?: number }): Promise<any> => {
        const db = getDB();
        const newLB = {
            id: db.leaderboard_events.length + 1,
            event_id: data.event_id,
            criteria: data.criteria,
            attendance_boost: data.attendance_boost || 0,
            created_at: new Date().toISOString()
        };
        db.leaderboard_events.push(newLB);
        saveDB(db);
        return { success: true, data: newLB };
    },
    getForEvent: async (eventId: number): Promise<any> => {
        const db = getDB();
        const lbEvent = db.leaderboard_events.find((l: any) => l.event_id === eventId);
        if (!lbEvent) return { success: false, message: 'No leaderboard setup for this event' };

        const scores = db.scores.filter((s: any) => s.leaderboard_event_id === lbEvent.id);
        const enrichedScores = scores.map((s: any) => {
            const user = db.users.find((u: any) => u.id === s.user_id);
            const college = db.colleges.find((c: any) => c.id === s.college_id);
            return {
                ...s,
                user: user ? { name: user.name || 'Student Participant' } : { name: 'Student Participant' },
                college: college ? { name: college.name, short_name: college.short_name, color: college.color } : null
            };
        }).sort((a: any, b: any) => b.total - a.total);

        // Group by college for college leaderboard
        const collegeScoresMap: Record<number, any> = {};
        enrichedScores.forEach((s: any) => {
            if (!s.college_id) return;
            if (!collegeScoresMap[s.college_id]) {
                collegeScoresMap[s.college_id] = {
                    college_id: s.college_id,
                    name: s.college?.name || 'College',
                    short_name: s.college?.short_name || 'Coll',
                    color: s.college?.color || '#3b82f6',
                    total_score: 0
                };
            }
            collegeScoresMap[s.college_id].total_score += s.total;
        });
        const collegesRanked = Object.values(collegeScoresMap).sort((a: any, b: any) => b.total_score - a.total_score);

        return {
            success: true,
            data: {
                leaderboard: lbEvent,
                individual: enrichedScores,
                colleges: collegesRanked
            }
        };
    },
    submitScore: async (data: { leaderboard_event_id: number; user_id: number; criteria_scores: Record<string, number> }): Promise<any> => {
        const db = getDB();
        const lbEvent = db.leaderboard_events.find((l: any) => l.id === data.leaderboard_event_id);
        if (!lbEvent) throw new Error('Leaderboard not found');

        const user = db.users.find((u: any) => u.id === data.user_id);
        const collegeId = user?.college_id || 1;

        let sum = 0;
        Object.entries(data.criteria_scores).forEach(([name, score]) => {
            sum += Number(score) || 0;
        });

        const checkin = db.registrations.find((r: any) => r.user_id === data.user_id && r.event_id === lbEvent.event_id);
        const bonus = (checkin && checkin.checked_in) ? (lbEvent.attendance_boost || 0) : 0;

        const newScore = {
            id: db.scores.length + 1,
            leaderboard_event_id: data.leaderboard_event_id,
            user_id: data.user_id,
            college_id: collegeId,
            criteria_scores: data.criteria_scores,
            bonus,
            total: sum + bonus,
            judged_by: 1,
            created_at: new Date().toISOString()
        };

        db.scores.push(newScore);
        saveDB(db);
        return { success: true, data: newScore };
    }
};

export const statsApi = {
    getPublic: async (): Promise<any> => {
        const db = getDB();
        const topColleges = db.colleges.slice(0, 3).map((c: any) => {
            const eventCount = db.events.filter((e: any) => e.college_id === c.id).length;
            return {
                ...c,
                event_count: eventCount
            };
        });
        return {
            success: true,
            data: {
                totalEvents: db.events.length,
                totalRegistrations: db.registrations.length,
                totalColleges: db.colleges.length,
                totalStudents: db.users.filter((u: any) => u.role === 'participant').length + 500,
                topColleges
            }
        };
    }
};

export const checkInApi = {
    checkInByQR: async (qr_hash: string): Promise<any> => {
        const db = getDB();
        const reg = db.registrations.find((r: any) => r.qr_code_hash === qr_hash);
        if (!reg) {
            return { success: false, message: 'Invalid QR Ticket' };
        }
        reg.checked_in = true;
        reg.check_in_time = new Date().toISOString();
        saveDB(db);
        const user = db.users.find((u: any) => u.id === reg.user_id);
        const event = db.events.find((e: any) => e.id === reg.event_id);
        return {
            success: true,
            message: 'Checked in successfully!',
            data: {
                registration: reg,
                user: user ? { name: user.name || 'Participant' } : null,
                event: event ? { title: event.title } : null
            }
        };
    }
};

export const reschedulerApi = {
    analyze: async (data: { affected_event_id: number; delay_minutes: number }): Promise<any> => {
        const db = getDB();
        const { delay_minutes, affected_event_id } = data;

        const affectedEvent = db.events.find((e: any) => e.id === affected_event_id);
        if (!affectedEvent) return { success: false, message: 'Event not found' };

        const delayMs = delay_minutes * 60 * 1000;
        const affectedStart = new Date(affectedEvent.start_time);
        const affectedEnd = new Date(affectedEvent.end_time);
        const newEnd = new Date(affectedEnd.getTime() + delayMs);

        const sameVenueEvents = db.events
            .filter((e: any) =>
                e.venue_id === affectedEvent.venue_id &&
                e.id !== affectedEvent.id &&
                new Date(e.start_time) >= affectedEnd
            )
            .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

        const cascadeImpacted: any[] = [];
        let currentDelay = delayMs;

        for (const ev of sameVenueEvents) {
            const evStart = new Date(ev.start_time);
            const evEnd = new Date(ev.end_time);
            const delayedStart = new Date(evStart.getTime() + currentDelay);
            const delayedEnd = new Date(evEnd.getTime() + currentDelay);
            const regCount = db.registrations.filter((r: any) => r.event_id === ev.id).length;

            cascadeImpacted.push({
                event: ev,
                original_start: ev.start_time,
                original_end: ev.end_time,
                delayed_start: delayedStart.toISOString(),
                delayed_end: delayedEnd.toISOString(),
                delay_minutes: Math.round(currentDelay / 60000),
                registered_count: regCount
            });
        }

        const suggestions: any[] = [];

        suggestions.push({
            id: 'cascade',
            type: 'Cascade Delay',
            description: `Shift all ${cascadeImpacted.length} subsequent events by ${delay_minutes} minutes. Simplest approach.`,
            risk: 'low',
            affected_events: cascadeImpacted.length,
            changes: cascadeImpacted.map(c => ({
                event_id: c.event.id,
                event_title: c.event.title,
                new_start: c.delayed_start,
                new_end: c.delayed_end,
                registered_count: c.registered_count
            }))
        });

        const altVenues = db.venues.filter((v: any) => v.id !== affectedEvent.venue_id);
        for (const altVenue of altVenues) {
            const overlapping = db.events.filter((e: any) =>
                e.venue_id === altVenue.id &&
                new Date(e.start_time) < newEnd &&
                new Date(e.end_time) > affectedEnd
            );

            if (overlapping.length === 0 && cascadeImpacted.length > 0) {
                const firstImpacted = cascadeImpacted[0];
                const fitsCapacity = firstImpacted.registered_count <= altVenue.capacity;
                suggestions.push({
                    id: `parallel-${altVenue.id}`,
                    type: 'Run in Parallel',
                    description: `Move "${firstImpacted.event.title}" to ${altVenue.name} (capacity: ${altVenue.capacity}) at its original time. ${fitsCapacity ? '✅ Fits capacity' : '⚠️ May exceed capacity'}.${cascadeImpacted.length > 1 ? ` Remaining ${cascadeImpacted.length - 1} events still shift by ${delay_minutes}min.` : ''}`,
                    risk: fitsCapacity ? 'low' : 'medium',
                    affected_events: 1,
                    alt_venue: altVenue,
                    changes: [{
                        event_id: firstImpacted.event.id,
                        event_title: firstImpacted.event.title,
                        new_start: firstImpacted.original_start,
                        new_end: firstImpacted.original_end,
                        new_venue_id: altVenue.id,
                        new_venue_name: altVenue.name,
                        registered_count: firstImpacted.registered_count
                    }]
                });
            }
        }

        if (cascadeImpacted.length >= 2) {
            let compressMinutes = 0;
            for (let i = 0; i < cascadeImpacted.length - 1; i++) {
                const gapMs = new Date(cascadeImpacted[i + 1].original_start).getTime() -
                    new Date(cascadeImpacted[i].original_end).getTime();
                const gapMin = Math.round(gapMs / 60000);
                if (gapMin > 15) {
                    compressMinutes += (gapMin - 10);
                }
            }
            if (compressMinutes > 0) {
                const netDelay = Math.max(0, delay_minutes - compressMinutes);
                suggestions.push({
                    id: 'compress',
                    type: 'Compress Gaps',
                    description: `Reduce gaps between events to recover ${compressMinutes} minutes.${netDelay > 0 ? ` Net delay reduced to ${netDelay}min.` : ' Fully absorbs the delay!'}`,
                    risk: compressMinutes >= delay_minutes ? 'low' : 'medium',
                    affected_events: cascadeImpacted.length,
                    recovered_minutes: compressMinutes,
                    changes: cascadeImpacted.map((c, i) => {
                        const recDelay = Math.max(0, currentDelay - (compressMinutes * 60000));
                        return {
                            event_id: c.event.id,
                            event_title: c.event.title,
                            new_start: new Date(new Date(c.original_start).getTime() + recDelay).toISOString(),
                            new_end: new Date(new Date(c.original_end).getTime() + recDelay).toISOString(),
                            registered_count: c.registered_count
                        };
                    })
                });
            }
        }

        if (cascadeImpacted.length > 0) {
            const firstConflictMins = Math.round(
                (new Date(cascadeImpacted[0].original_start).getTime() - newEnd.getTime()) / 60000
            );
            const hasConflict = firstConflictMins < 0;
            suggestions.push({
                id: 'delay-only',
                type: 'Delay Only This Event',
                description: `Only shift "${affectedEvent.title}" by ${delay_minutes}min.${hasConflict ? ` ⚠️ This creates a ${Math.abs(firstConflictMins)}min overlap with "${cascadeImpacted[0].event.title}".` : ' No conflicts.'}`,
                risk: hasConflict ? 'high' : 'low',
                affected_events: 1,
                changes: [{
                    event_id: affectedEvent.id,
                    event_title: affectedEvent.title,
                    new_start: new Date(affectedStart.getTime() + delayMs).toISOString(),
                    new_end: newEnd.toISOString(),
                    registered_count: db.registrations.filter((r: any) => r.event_id === affectedEvent.id).length
                }]
            });
        }

        return {
            success: true,
            data: {
                affected_event: {
                    id: affectedEvent.id,
                    title: affectedEvent.title,
                    original_start: affectedEvent.start_time,
                    original_end: affectedEvent.end_time,
                    delayed_end: newEnd.toISOString()
                },
                delay_minutes,
                cascade_impact: cascadeImpacted,
                suggestions,
                total_affected_registrations: cascadeImpacted.reduce((sum: number, c: any) => sum + c.registered_count, 0)
            }
        };
    },
    apply: async (data: { changes: any[]; notify_participants: boolean }): Promise<any> => {
        const db = getDB();
        const { changes } = data;
        changes.forEach(ch => {
            const event = db.events.find((e: any) => e.id === ch.event_id);
            if (event) {
                event.start_time = ch.new_start;
                event.end_time = ch.new_end;
                if (ch.new_venue_id) {
                    event.venue_id = ch.new_venue_id;
                }
            }
        });
        saveDB(db);
        return {
            success: true,
            data: {
                applied_count: changes.length,
                notified: data.notify_participants,
                notifications: changes.map(ch => `Notification sent to participants of event "${ch.event_title}"`)
            }
        };
    }
};

export const matchmakerApi = {
    getProfile: async () => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: null };
        const fp = db.users.find((u: any) => u.id === user.id && u.bio);
        if (!fp) {
            return { success: false, message: 'Profile not set up' };
        }
        return {
            success: true,
            data: {
                ...fp,
                user: { id: fp.id, name: fp.name, gender: fp.gender, phone_number: fp.phone_number }
            }
        };
    },
    createProfile: async (data: {
        bio: string;
        interests: string[];
        looking_for: string;
        year: number;
        department?: string;
        gender: 'male' | 'female' | 'other';
    }): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        const idx = db.users.findIndex((u: any) => u.id === user.id);
        if (idx !== -1) {
            db.users[idx] = {
                ...db.users[idx],
                ...data,
                gender: data.gender
            };
            saveDB(db);
            localStorage.setItem('user', JSON.stringify(db.users[idx]));
        }
        return { success: true, data: db.users[idx] };
    },
    getMatches: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: [] };
        const myProfile = db.users.find((u: any) => u.id === user.id);
        if (!myProfile || !myProfile.interests) return { success: true, data: [] };

        const otherProfiles = db.users.filter((u: any) => u.id !== user.id && u.bio && u.interests);

        const matches = otherProfiles.map((other: any) => {
            const sharedInterests = (other.interests || []).filter((i: string) => myProfile.interests.includes(i));
            const score = Math.min(100, (sharedInterests.length * 20) + (other.department === myProfile.department ? 15 : 0));

            let status = 'pending';
            const matched = db.registrations.find((r: any) => r.qr_code_hash === `match_${user.id}_${other.id}`);
            if (matched) status = matched.wants_hard_copy ? 'accepted' : 'declined';

            return {
                id: other.id,
                user_a_id: user.id,
                user_b_id: other.id,
                score,
                status,
                matched_user: {
                    id: other.id,
                    name: other.name || 'Student Peer',
                    phone_number: other.phone_number,
                    gender: other.gender,
                    college_id: other.college_id,
                    role: other.role,
                    profile: {
                        bio: other.bio,
                        interests: other.interests,
                        looking_for: other.looking_for,
                        year: other.year,
                        department: other.department
                    }
                },
                shared_interests: sharedInterests,
                shared_events: 1
            };
        }).sort((a: any, b: any) => b.score - a.score);

        return { success: true, data: matches };
    },
    respondToMatch: async (userId: number, action: 'accept' | 'decline'): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        let match = db.registrations.find((r: any) => r.qr_code_hash === `match_${user.id}_${userId}`);
        if (!match) {
            match = {
                id: db.registrations.length + 1,
                user_id: user.id,
                event_id: userId,
                qr_code_hash: `match_${user.id}_${userId}`,
                checked_in: true,
                wants_hard_copy: action === 'accept'
            };
            db.registrations.push(match);
        } else {
            match.wants_hard_copy = action === 'accept';
        }
        saveDB(db);
        return { success: true, data: match };
    },
    getConnections: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: [] };
        const connectionsRegs = db.registrations.filter((r: any) => r.qr_code_hash && r.qr_code_hash.startsWith(`match_${user.id}_`) && r.wants_hard_copy);
        const connections = connectionsRegs.map((r: any) => {
            const otherId = r.event_id;
            const other = db.users.find((u: any) => u.id === otherId);
            return {
                id: other?.id || otherId,
                name: other?.name || 'Connected Student',
                phone_number: other?.phone_number || 'xxxxxx',
                email: other?.email || 'student@campus.edu',
                gender: other?.gender,
                profile: {
                    bio: other?.bio || '',
                    interests: other?.interests || [],
                    looking_for: other?.looking_for || '',
                    year: other?.year || 1,
                    department: other?.department || ''
                }
            };
        });
        return { success: true, data: connections };
    }
};

export const volunteerApi = {
    getCalls: async (): Promise<any> => {
        const db = getDB();
        const enriched = db.volunteer_calls.map((c: any) => {
            const event = db.events.find((e: any) => e.id === c.event_id);
            return {
                ...c,
                event
            };
        });
        return { success: true, data: enriched };
    },
    getCallsForEvent: async (eventId: number): Promise<any> => {
        const db = getDB();
        const calls = db.volunteer_calls.filter((c: any) => c.event_id === eventId);
        return { success: true, data: calls };
    },
    createCall: async (data: {
        event_id: number;
        title: string;
        description: string;
        role: string;
        slots: number;
        perks?: string;
        deadline: string;
    }): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const newCall = {
            id: db.volunteer_calls.length + 1,
            event_id: data.event_id,
            organizer_id: user?.id || 1,
            title: data.title,
            description: data.description,
            role: data.role,
            slots: data.slots,
            filled: 0,
            perks: data.perks || '',
            deadline: data.deadline,
            created_at: new Date().toISOString()
        };
        db.volunteer_calls.push(newCall);
        saveDB(db);
        return { success: true, data: newCall };
    },
    signup: async (callId: number, message?: string): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        const existing = db.volunteer_signups.find((s: any) => s.call_id === callId && s.user_id === user.id);
        if (existing) return { success: true, data: existing };

        const newSignup = {
            id: db.volunteer_signups.length + 1,
            call_id: callId,
            user_id: user.id,
            message: message || '',
            status: 'pending',
            created_at: new Date().toISOString()
        };
        db.volunteer_signups.push(newSignup);
        saveDB(db);
        return { success: true, data: newSignup };
    },
    getSignups: async (callId: number): Promise<any> => {
        const db = getDB();
        const signups = db.volunteer_signups.filter((s: any) => s.call_id === callId);
        const enriched = signups.map((s: any) => {
            const user = db.users.find((u: any) => u.id === s.user_id);
            return {
                ...s,
                user: user ? { id: user.id, name: user.name || 'Student Participant', phone_number: user.phone_number } : null
            };
        });
        return { success: true, data: enriched };
    },
    respondToSignup: async (signupId: number, action: 'accept' | 'reject'): Promise<any> => {
        const db = getDB();
        const idx = db.volunteer_signups.findIndex((s: any) => s.id === signupId);
        if (idx !== -1) {
            db.volunteer_signups[idx].status = action === 'accept' ? 'accepted' : 'rejected';
            if (action === 'accept') {
                const call = db.volunteer_calls.find((c: any) => c.id === db.volunteer_signups[idx].call_id);
                if (call) call.filled = (call.filled || 0) + 1;
            }
            saveDB(db);
        }
        return { success: true, data: db.volunteer_signups[idx] };
    },
    getMySignups: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: [] };
        const mySignups = db.volunteer_signups.filter((s: any) => s.user_id === user.id);
        const enriched = mySignups.map((s: any) => {
            const call = db.volunteer_calls.find((c: any) => c.id === s.call_id);
            const event = call ? db.events.find((e: any) => e.id === call.event_id) : null;
            return {
                ...s,
                call: call ? { ...call, event } : null
            };
        });
        return { success: true, data: enriched };
    }
};

export const navigationApi = {
    getBusRoutes: async (collegeId?: number): Promise<any> => {
        const db = getDB();
        let routes = db.bus_routes;
        if (collegeId) {
            routes = routes.filter((r: any) => r.college_id === collegeId);
        }
        return { success: true, data: routes };
    },
    addBusRoute: async (data: any): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const newRoute = {
            id: db.bus_routes.length + 1,
            college_id: user?.college_id || 1,
            route_name: data.route_name,
            route_number: data.route_number,
            type: data.type || 'govt',
            stops: Array.isArray(data.stops) ? data.stops : (data.stops || '').split(','),
            frequency: data.frequency || '',
            first_bus: data.first_bus || '',
            last_bus: data.last_bus || '',
            fare_approx: data.fare_approx || '',
            notes: data.notes || '',
            created_at: new Date().toISOString()
        };
        db.bus_routes.push(newRoute);
        saveDB(db);
        return { success: true, data: newRoute };
    },
    deleteBusRoute: async (id: number): Promise<any> => {
        const db = getDB();
        const idx = db.bus_routes.findIndex((r: any) => r.id === id);
        if (idx !== -1) {
            db.bus_routes.splice(idx, 1);
            saveDB(db);
        }
        return { success: true };
    },
    getCampusMap: async (collegeId?: number): Promise<any> => {
        const db = getDB();
        let points = db.campus_nav_points;
        if (collegeId) {
            points = points.filter((p: any) => p.college_id === collegeId);
        }
        return { success: true, data: points };
    },
    addCampusNavPoint: async (data: any): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const newPoint = {
            id: db.campus_nav_points.length + 1,
            college_id: user?.college_id || 1,
            name: data.name,
            type: data.type || 'building',
            directions: data.directions || '',
            nearest_bus_stop: data.nearest_bus_stop || '',
            floor: data.floor || '',
            notes: data.notes || '',
            created_at: new Date().toISOString()
        };
        db.campus_nav_points.push(newPoint);
        saveDB(db);
        return { success: true, data: newPoint };
    },
    deleteCampusNavPoint: async (id: number): Promise<any> => {
        const db = getDB();
        const idx = db.campus_nav_points.findIndex((p: any) => p.id === id);
        if (idx !== -1) {
            db.campus_nav_points.splice(idx, 1);
            saveDB(db);
        }
        return { success: true };
    }
};

export const collegeAdminApi = {
    getStats: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const collegeId = user?.college_id || 1;
        const collegeEvents = db.events.filter((e: any) => e.college_id === collegeId);
        const eventIds = collegeEvents.map((e: any) => e.id);
        const collegeRegs = db.registrations.filter((r: any) => eventIds.includes(r.event_id));
        const checkedInCount = collegeRegs.filter((r: any) => r.checked_in).length;

        return {
            success: true,
            data: {
                totalEvents: collegeEvents.length,
                totalRegistrations: collegeRegs.length,
                totalCheckedIn: checkedInCount,
                organizersCount: db.users.filter((u: any) => u.role === 'organizer' && u.college_id === collegeId).length
            }
        };
    },
    getOrganizers: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const collegeId = user?.college_id || 1;
        const organizers = db.users.filter((u: any) => u.role === 'organizer' && u.college_id === collegeId);
        return { success: true, data: organizers };
    },
    createOrganizer: async (data: any): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        const collegeId = user?.college_id || 1;
        const newOrg = {
            id: db.users.length + 1,
            phone_number: data.phone_number || `+9199${Math.floor(10000000 + Math.random() * 90000000)}`,
            name: data.name,
            role: 'organizer',
            college_id: collegeId,
            email: data.email,
            password_hash: 'h_c7fj4v',
            created_at: new Date().toISOString()
        };
        db.users.push(newOrg);
        saveDB(db);
        return { success: true, data: newOrg };
    },
    removeOrganizer: async (id: number): Promise<any> => {
        const db = getDB();
        const idx = db.users.findIndex((u: any) => u.id === id);
        if (idx !== -1) {
            db.users.splice(idx, 1);
            saveDB(db);
        }
        return { success: true };
    }
};

export const teamsApi = {
    createTeam: async (name: string): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        const code = Math.random().toString(36).substring(2, 7).toUpperCase();
        const newTeam = {
            id: db.teams.length + 1,
            name,
            code,
            leader_id: user.id,
            members: [user.id],
            created_at: new Date().toISOString()
        };
        db.teams.push(newTeam);
        saveDB(db);

        const uIdx = db.users.findIndex((u: any) => u.id === user.id);
        if (uIdx !== -1) {
            db.users[uIdx].team_id = newTeam.id;
            saveDB(db);
            localStorage.setItem('user', JSON.stringify(db.users[uIdx]));
        }
        return { success: true, data: newTeam };
    },
    joinTeam: async (code: string): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        const team = db.teams.find((t: any) => t.code === code);
        if (!team) return { success: false, message: 'Invalid team code' };

        if (!team.members.includes(user.id)) {
            team.members.push(user.id);
        }
        saveDB(db);

        const uIdx = db.users.findIndex((u: any) => u.id === user.id);
        if (uIdx !== -1) {
            db.users[uIdx].team_id = team.id;
            saveDB(db);
            localStorage.setItem('user', JSON.stringify(db.users[uIdx]));
        }
        return { success: true, data: team };
    },
    getCurrentTeam: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) return { success: false, data: null };
        const myUser = db.users.find((u: any) => u.id === user.id);
        if (!myUser || !myUser.team_id) return { success: true, data: null };

        const team = db.teams.find((t: any) => t.id === myUser.team_id);
        if (!team) return { success: true, data: null };

        const enrichedMembers = team.members.map((mId: number) => {
            const m = db.users.find((u: any) => u.id === mId);
            return {
                id: mId,
                name: m?.name || 'Team Member',
                phone_number: m?.phone_number || 'xxxxxx',
                email: m?.email || 'student@campus.edu'
            };
        });

        return {
            success: true,
            data: {
                ...team,
                members: enrichedMembers
            }
        };
    },
    leaveTeam: async (): Promise<any> => {
        const db = getDB();
        const user = getCurrentUser();
        if (!user) throw new Error('Not logged in');
        const myUser = db.users.find((u: any) => u.id === user.id);
        if (!myUser || !myUser.team_id) return { success: true };

        const team = db.teams.find((t: any) => t.id === myUser.team_id);
        if (team) {
            team.members = team.members.filter((mId: number) => mId !== user.id);
            if (team.members.length === 0) {
                const tIdx = db.teams.findIndex((t: any) => t.id === myUser.team_id);
                db.teams.splice(tIdx, 1);
            }
            saveDB(db);
        }

        const uIdx = db.users.findIndex((u: any) => u.id === user.id);
        if (uIdx !== -1) {
            delete db.users[uIdx].team_id;
            saveDB(db);
            localStorage.setItem('user', JSON.stringify(db.users[uIdx]));
        }

        return { success: true };
    }
};

export default api;
