// Shared Types (Copied from backend/shared)

export interface User {
    id: number;
    phone_number: string;
    name: string | null;
    role: 'organizer' | 'participant';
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
    start_time: string;
    end_time: string;
    venue?: Venue;
    organizer?: User;
}

export interface Registration {
    id: number;
    user_id: number;
    event_id: number;
    qr_code_hash: string;
    checked_in: boolean;
    check_in_time: string | null;
}
