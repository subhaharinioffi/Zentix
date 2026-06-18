// Shared Types

export interface User {
    id: number;
    phone_number: string;
    name: string | null;
    role: 'organizer' | 'participant';
    gender?: 'male' | 'female' | 'other';
    college_id?: number;
    email?: string;
    reg_no?: string;
    emergency_contact?: string;
    created_at: string;
}

export interface Coordinator {
    name: string;
    phone: string;
    role: 'staff' | 'student';
}

export interface College {
    id: number;
    name: string;
    short_name: string;
    banner_url: string;
    banner_width: number;
    banner_height: number;
    color: string;
    student_count: number;
    event_count: number;
    created_at: string;
}

export interface Venue {
    id: number;
    name: string;
    capacity: number;
    location: string | null;
    description: string | null;
}

export interface Event {
    id: number;
    title: string;
    description: string | null;
    venue_id: number;
    organizer_id: number;
    college_id?: number;
    start_time: string;
    end_time: string;
    max_capacity?: number;
    has_leaderboard?: boolean;
    venue?: { name: string; capacity: number };
    college?: College;
    organizer?: User;
    avg_rating?: number;
    review_count?: number;
    registration_count?: number;
    created_at?: string;

    // Payment & media
    payment_mode?: 'free' | 'paid' | 'pass_only';
    registration_fee?: number;
    banner_url?: string;
    is_hard_copy_enabled?: boolean;
    hard_copy_price?: number;
    special_prizes?: string[];

    // New Fields
    rules?: string[];
    coordinators?: Coordinator[];
    entry_fee?: number;
    is_paid?: boolean;
    team_size?: string;
    brochure_url?: string;
    food_provided?: boolean;
    pass_tier?: 'basic' | 'flagship' | 'workshop' | 'free';
    image_url?: string;
    category?: string;
    sub_events?: {
        title: string;
        category: string;
        rules?: string[];
        coordinators?: Coordinator[];
        is_paid?: boolean;
        entry_fee?: number;
        pass_tier?: 'basic' | 'flagship' | 'workshop' | 'free';
        food_provided?: boolean;
        brochure_url?: string;
    }[];
}

export interface Registration {
    id: number;
    user_id: number;
    event_id: number;
    qr_code_hash: string;
    checked_in: boolean;
    checked_in_at?: string;
    check_in_time: string | null;
}

export interface Review {
    id: number;
    event_id: number;
    user_id: number;
    rating: number; // 1-5
    comment: string;
    created_at: string;
    user?: { name: string; college?: string };
}

export interface PhotoBoothEntry {
    id: number;
    event_id: number;
    user_id: number;
    original_url: string;
    filtered_url: string;
    frame_id: string;
    created_at: string;
}

export interface VenueQRCode {
    id: number;
    event_id: number;
    current_code: string;
    rotated_at: string;
    expires_at: string;
}

export interface LeaderboardEvent {
    id: number;
    event_id: number;
    criteria: { name: string; max_score: number }[];
    attendance_boost: number;
    created_at: string;
}

export interface Score {
    id: number;
    leaderboard_event_id: number;
    user_id: number;
    college_id: number;
    criteria_scores: Record<string, number>;
    bonus: number;
    total: number;
    judged_by: number;
    created_at: string;
    user?: { name: string };
    college?: { name: string; short_name: string; color: string };
}

export interface PublicStats {
    totalEvents: number;
    totalRegistrations: number;
    totalColleges: number;
    totalStudents: number;
    topColleges: {
        id: number;
        name: string;
        short_name: string;
        color: string;
        student_count: number;
        event_count: number;
    }[];
}

export interface FriendshipProfile {
    id: number;
    user_id: number;
    bio: string;
    interests: string[];
    looking_for: string;
    year: number;
    department?: string;
    active: boolean;
    created_at: string;
    user?: User;
}

export interface FriendshipMatch {
    id: number;
    user_a_id: number;
    user_b_id: number;
    score: number;
    status: 'pending' | 'accepted' | 'declined';
    matched_at: string;
    matched_user?: User & { profile?: FriendshipProfile };
    shared_interests?: string[];
    shared_events?: number;
}

export interface VolunteerCall {
    id: number;
    event_id: number;
    organizer_id: number;
    title: string;
    description: string;
    role: string;
    slots: number;
    filled: number;
    perks?: string;
    deadline: string;
    created_at: string;
    event?: Event;
    signups?: VolunteerSignup[];
}

export interface VolunteerSignup {
    id: number;
    call_id: number;
    user_id: number;
    message?: string;
    status: 'pending' | 'accepted' | 'rejected';
    created_at: string;
    user?: User;
}

export interface BusRoute {
    id: number;
    college_id: number;
    route_name: string;
    route_number: string;
    type: 'govt' | 'private' | 'campus_shuttle';
    stops: string[];
    frequency: string;
    first_bus: string;
    last_bus: string;
    fare_approx?: string;
    notes?: string;
    pdf_url?: string;
    created_at: string;
}

export interface CampusNavPoint {
    id: number;
    college_id: number;
    name: string;
    type: 'building' | 'landmark' | 'gate' | 'parking' | 'canteen' | 'library' | 'lab' | 'hostel';
    directions: string;
    nearest_bus_stop?: string;
    floor?: string;
    notes?: string;
    created_at: string;
}
