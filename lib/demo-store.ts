/**
 * HOSPIQ Demo Data Store
 * Self-contained in-memory data layer for hackathon demo.
 * Simulates Supabase database with realistic hotel data.
 * Replace with real Supabase calls when credentials are available.
 */

import type {
    User, Guest, Department, Staff, Request, RequestEvent,
    Notification, Feedback, UserRole, RequestStatus, Priority,
    RequestSource, StaffStatus, EventType, NotificationType
} from './types/database';
import { classifyGuestRequest } from './ai/classifier';
import { getSLAMinutes, calculateSLADeadline, recommendStaff } from './ai/sla-recommender';

// ========== DEMO USERS ==========
export const DEMO_USERS: User[] = [
    { id: 'u1', email: 'demo_guest@heritage.com', name: 'Arjun Mehta', role: 'guest', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u2', email: 'demo_guest2@heritage.com', name: 'Priya Sharma', role: 'guest', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u3', email: 'demo_guest3@heritage.com', name: 'Ravi Kapoor', role: 'guest', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u10', email: 'demo_staff@heritage.com', name: 'Vikas Sharma', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u11', email: 'staff2@heritage.com', name: 'Meena Patel', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u12', email: 'staff3@heritage.com', name: 'Rajesh Kumar', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u13', email: 'staff4@heritage.com', name: 'Sunita Devi', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u14', email: 'staff5@heritage.com', name: 'Anand Singh', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u15', email: 'staff6@heritage.com', name: 'Kavita Nair', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u16', email: 'staff7@heritage.com', name: 'Deepak Yadav', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u17', email: 'staff8@heritage.com', name: 'Pooja Mishra', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u18', email: 'staff9@heritage.com', name: 'Suresh Pillai', role: 'staff', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u20', email: 'demo_supervisor@heritage.com', name: 'Aisha Verma', role: 'supervisor', created_at: '2026-08-01T00:00:00Z' },
    { id: 'u30', email: 'demo_admin@heritage.com', name: 'Rakesh Oberoi', role: 'admin', created_at: '2026-08-01T00:00:00Z' },
];

// ========== DEPARTMENTS ==========
export const DEMO_DEPARTMENTS: Department[] = [
    { id: 'd1', name: 'Housekeeping', icon: '🛏️', color: '#8B6914', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd2', name: 'Maintenance', icon: '🔧', color: '#B91C1C', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd3', name: 'Room Service', icon: '🍽️', color: '#0F766E', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd4', name: 'Restaurant', icon: '🍴', color: '#7C3AED', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd5', name: 'Transportation', icon: '🚗', color: '#1D4ED8', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd6', name: 'Laundry', icon: '👕', color: '#BE185D', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd7', name: 'Concierge', icon: '🎩', color: '#9A3412', created_at: '2026-08-01T00:00:00Z' },
    { id: 'd8', name: 'Amenities', icon: '✨', color: '#166534', created_at: '2026-08-01T00:00:00Z' },
];

// ========== STAFF ==========
export const DEMO_STAFF: Staff[] = [
    { id: 's1', user_id: 'u10', department_id: 'd2', skills: ['Maintenance', 'Air Conditioning', 'Electrical'], current_workload: 1, status: 'available', shift: 'Morning', user: DEMO_USERS[3], department: DEMO_DEPARTMENTS[1] },
    { id: 's2', user_id: 'u11', department_id: 'd1', skills: ['Housekeeping', 'Room Cleaning', 'Laundry'], current_workload: 3, status: 'available', shift: 'Morning', user: DEMO_USERS[4], department: DEMO_DEPARTMENTS[0] },
    { id: 's3', user_id: 'u12', department_id: 'd2', skills: ['Maintenance', 'Plumbing', 'Electrical'], current_workload: 5, status: 'busy', shift: 'Morning', user: DEMO_USERS[5], department: DEMO_DEPARTMENTS[1] },
    { id: 's4', user_id: 'u13', department_id: 'd1', skills: ['Housekeeping', 'Room Cleaning', 'Toiletries'], current_workload: 2, status: 'available', shift: 'Afternoon', user: DEMO_USERS[6], department: DEMO_DEPARTMENTS[0] },
    { id: 's5', user_id: 'u14', department_id: 'd3', skills: ['Room Service', 'Food Order', 'Beverage'], current_workload: 4, status: 'busy', shift: 'Morning', user: DEMO_USERS[7], department: DEMO_DEPARTMENTS[2] },
    { id: 's6', user_id: 'u15', department_id: 'd4', skills: ['Restaurant', 'Menu', 'Reservation'], current_workload: 2, status: 'available', shift: 'Morning', user: DEMO_USERS[8], department: DEMO_DEPARTMENTS[3] },
    { id: 's7', user_id: 'u16', department_id: 'd5', skills: ['Transportation', 'Taxi', 'Airport Transfer'], current_workload: 1, status: 'available', shift: 'Morning', user: DEMO_USERS[9], department: DEMO_DEPARTMENTS[4] },
    { id: 's8', user_id: 'u17', department_id: 'd6', skills: ['Laundry', 'Dry Cleaning', 'Pressing'], current_workload: 3, status: 'available', shift: 'Morning', user: DEMO_USERS[10], department: DEMO_DEPARTMENTS[5] },
    { id: 's9', user_id: 'u18', department_id: 'd7', skills: ['Concierge', 'Local Information', 'Booking'], current_workload: 2, status: 'available', shift: 'Morning', user: DEMO_USERS[11], department: DEMO_DEPARTMENTS[6] },
];

// ========== GUESTS ==========
export const DEMO_GUESTS: Guest[] = [
    { id: 'g1', user_id: 'u1', room_number: '305', check_in: '2026-08-25T14:00:00Z', check_out: '2026-08-30T12:00:00Z', user: DEMO_USERS[0] },
    { id: 'g2', user_id: 'u2', room_number: '210', check_in: '2026-08-26T14:00:00Z', check_out: '2026-08-29T12:00:00Z', user: DEMO_USERS[1] },
    { id: 'g3', user_id: 'u3', room_number: '412', check_in: '2026-08-27T14:00:00Z', check_out: '2026-08-31T12:00:00Z', user: DEMO_USERS[2] },
];

// ========== SEED REQUESTS ==========
function minutesAgo(n: number): string {
    return new Date(Date.now() - n * 60 * 1000).toISOString();
}

function hoursAgo(n: number): string {
    return new Date(Date.now() - n * 60 * 60 * 1000).toISOString();
}

function deadlineFromNow(mins: number): string {
    return new Date(Date.now() + mins * 60 * 1000).toISOString();
}

function pastDeadline(mins: number): string {
    return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

export let DEMO_REQUESTS: Request[] = [
    {
        id: 'req1', guest_id: 'g1', room_number: '305',
        description: 'The AC in my room is not working and it is getting very hot.',
        source: 'GUEST_PORTAL',
        category: 'Maintenance', subcategory: 'Air Conditioning',
        priority: 'HIGH', department_id: 'd2', assigned_staff_id: 's1',
        status: 'IN_PROGRESS', sla_minutes: 15,
        sla_deadline: deadlineFromNow(8),
        ai_confidence: 0.94, ai_reasoning: 'AC failure directly affects guest comfort and requires prompt intervention.',
        created_at: minutesAgo(7), updated_at: minutesAgo(3),
        guest: DEMO_GUESTS[0], department: DEMO_DEPARTMENTS[1], assigned_staff: DEMO_STAFF[0],
    },
    {
        id: 'req2', guest_id: 'g2', room_number: '210',
        description: 'Please send extra towels and toiletries to my room.',
        source: 'GUEST_PORTAL',
        category: 'Housekeeping', subcategory: 'Towels',
        priority: 'LOW', department_id: 'd1', assigned_staff_id: 's2',
        status: 'COMPLETED', sla_minutes: 60,
        sla_deadline: pastDeadline(20),
        ai_confidence: 0.91,
        ai_reasoning: 'Additional towel request routed to Housekeeping for fulfillment.',
        completion_note: 'Delivered 3 bath towels and complete toiletry kit.',
        created_at: hoursAgo(2), updated_at: minutesAgo(25), completed_at: minutesAgo(25),
        guest: DEMO_GUESTS[1], department: DEMO_DEPARTMENTS[0], assigned_staff: DEMO_STAFF[1],
    },
    {
        id: 'req3', guest_id: 'g3', room_number: '412',
        description: 'There is a water leak from the bathroom ceiling. Water is dripping on the floor.',
        source: 'FRONT_DESK',
        category: 'Maintenance', subcategory: 'Plumbing',
        priority: 'CRITICAL', department_id: 'd2', assigned_staff_id: 's3',
        status: 'ESCALATED', sla_minutes: 5,
        sla_deadline: pastDeadline(10),
        ai_confidence: 0.97,
        ai_reasoning: 'Water leakage is a critical issue requiring immediate Maintenance intervention.',
        created_at: minutesAgo(25), updated_at: minutesAgo(5),
        guest: DEMO_GUESTS[2], department: DEMO_DEPARTMENTS[1], assigned_staff: DEMO_STAFF[2],
    },
    {
        id: 'req4', guest_id: 'g1', room_number: '305',
        description: 'I would like to order a masala dosa, sambar and coffee for breakfast.',
        source: 'GUEST_PORTAL',
        category: 'Room Service', subcategory: 'Food Order',
        priority: 'MEDIUM', department_id: 'd3', assigned_staff_id: 's5',
        status: 'ACCEPTED', sla_minutes: 30,
        sla_deadline: deadlineFromNow(22),
        ai_confidence: 0.89,
        ai_reasoning: 'Room Service food order request. Routed to Room Service for prompt delivery.',
        created_at: minutesAgo(8), updated_at: minutesAgo(2),
        guest: DEMO_GUESTS[0], department: DEMO_DEPARTMENTS[2], assigned_staff: DEMO_STAFF[4],
    },
    {
        id: 'req5', guest_id: 'g2', room_number: '210',
        description: 'The toilet is not flushing properly.',
        source: 'FRONT_DESK',
        category: 'Maintenance', subcategory: 'Toilet',
        priority: 'HIGH', department_id: 'd2',
        status: 'ASSIGNED', sla_minutes: 15,
        sla_deadline: deadlineFromNow(5),
        ai_confidence: 0.92,
        ai_reasoning: 'Toilet malfunction is a critical bathroom amenity issue requiring immediate Maintenance attention.',
        created_at: minutesAgo(10), updated_at: minutesAgo(5),
        guest: DEMO_GUESTS[1], department: DEMO_DEPARTMENTS[1],
    },
    {
        id: 'req6', guest_id: 'g3', room_number: '412',
        description: 'Please arrange a taxi to the airport for tomorrow 5 AM.',
        source: 'GUEST_PORTAL',
        category: 'Transportation', subcategory: 'Taxi/Cab',
        priority: 'MEDIUM', department_id: 'd5', assigned_staff_id: 's7',
        status: 'IN_PROGRESS', sla_minutes: 30,
        sla_deadline: deadlineFromNow(18),
        ai_confidence: 0.88,
        ai_reasoning: 'Transportation request for airport pickup. Routed to Transportation team.',
        created_at: minutesAgo(12), updated_at: minutesAgo(4),
        guest: DEMO_GUESTS[2], department: DEMO_DEPARTMENTS[4], assigned_staff: DEMO_STAFF[6],
    },
    {
        id: 'req7', guest_id: 'g1', room_number: '305',
        description: 'Please pick up my clothes for laundry.',
        source: 'GUEST_PORTAL',
        category: 'Laundry', subcategory: 'Laundry Request',
        priority: 'MEDIUM', department_id: 'd6', assigned_staff_id: 's8',
        status: 'ASSIGNED', sla_minutes: 30,
        sla_deadline: deadlineFromNow(15),
        ai_confidence: 0.86, ai_reasoning: 'Laundry service request routed to the Laundry team.',
        created_at: minutesAgo(15), updated_at: minutesAgo(8),
        guest: DEMO_GUESTS[0], department: DEMO_DEPARTMENTS[5], assigned_staff: DEMO_STAFF[7],
    },
    {
        id: 'req8', guest_id: 'g2', room_number: '210',
        description: 'Could you recommend some nearby heritage sites I can visit today?',
        source: 'MESSAGING',
        category: 'Concierge', subcategory: 'Local Information',
        priority: 'LOW', department_id: 'd7', assigned_staff_id: 's9',
        status: 'COMPLETED', sla_minutes: 60,
        sla_deadline: pastDeadline(25),
        ai_confidence: 0.82,
        ai_reasoning: 'Tourist information request routed to Concierge team.',
        completion_note: 'Provided curated list of 5 heritage sites with timings and transport options.',
        created_at: hoursAgo(3), updated_at: minutesAgo(30), completed_at: minutesAgo(30),
        guest: DEMO_GUESTS[1], department: DEMO_DEPARTMENTS[6], assigned_staff: DEMO_STAFF[8],
    },
    {
        id: 'req9', guest_id: 'g3', room_number: '412',
        description: 'The room needs cleaning. Bed not made and bathroom not clean.',
        source: 'PHONE',
        category: 'Housekeeping', subcategory: 'Room Cleaning',
        priority: 'MEDIUM', department_id: 'd1', assigned_staff_id: 's4',
        status: 'IN_PROGRESS', sla_minutes: 30,
        sla_deadline: deadlineFromNow(12),
        ai_confidence: 0.90,
        ai_reasoning: 'Housekeeping requested to service the guest room.',
        created_at: minutesAgo(18), updated_at: minutesAgo(6),
        guest: DEMO_GUESTS[2], department: DEMO_DEPARTMENTS[0], assigned_staff: DEMO_STAFF[3],
    },
    {
        id: 'req10', guest_id: 'g1', room_number: '305',
        description: 'Lights in the bathroom are not working.',
        source: 'GUEST_PORTAL',
        category: 'Maintenance', subcategory: 'Electrical',
        priority: 'HIGH', department_id: 'd2',
        status: 'NEW', sla_minutes: 15,
        sla_deadline: deadlineFromNow(14),
        ai_confidence: 0.87,
        ai_reasoning: 'Electrical issue requires urgent safety assessment by the Maintenance team.',
        created_at: minutesAgo(1), updated_at: minutesAgo(1),
        guest: DEMO_GUESTS[0], department: DEMO_DEPARTMENTS[1],
    },
    {
        id: 'req11', guest_id: 'g2', room_number: '210',
        description: 'I need an extra blanket and pillow please.',
        source: 'GUEST_PORTAL',
        category: 'Housekeeping', subcategory: 'Bedding',
        priority: 'LOW', department_id: 'd1', assigned_staff_id: 's2',
        status: 'COMPLETED', sla_minutes: 60,
        sla_deadline: pastDeadline(40),
        ai_confidence: 0.88,
        ai_reasoning: 'Bedding request routed to Housekeeping.',
        completion_note: 'Delivered extra blanket and 2 pillows.',
        created_at: hoursAgo(4), updated_at: hoursAgo(3), completed_at: hoursAgo(3),
        guest: DEMO_GUESTS[1], department: DEMO_DEPARTMENTS[0], assigned_staff: DEMO_STAFF[1],
    },
    {
        id: 'req12', guest_id: 'g3', room_number: '412',
        description: 'Please book a table for 4 at the restaurant for 7 PM.',
        source: 'FRONT_DESK',
        category: 'Restaurant', subcategory: 'Reservation',
        priority: 'LOW', department_id: 'd4', assigned_staff_id: 's6',
        status: 'COMPLETED', sla_minutes: 60,
        sla_deadline: pastDeadline(10),
        ai_confidence: 0.91,
        ai_reasoning: 'Restaurant reservation request routed to Restaurant team.',
        completion_note: 'Table 8 reserved for 4 guests at 7 PM. Confirmed.',
        created_at: hoursAgo(5), updated_at: hoursAgo(4), completed_at: hoursAgo(4),
        guest: DEMO_GUESTS[2], department: DEMO_DEPARTMENTS[3], assigned_staff: DEMO_STAFF[5],
    },
    {
        id: 'req13', guest_id: 'g1', room_number: '305',
        description: 'WiFi is very slow and keeps disconnecting.',
        source: 'MESSAGING',
        category: 'Maintenance', subcategory: 'WiFi & Internet',
        priority: 'MEDIUM', department_id: 'd2', assigned_staff_id: 's1',
        status: 'COMPLETED', sla_minutes: 30,
        sla_deadline: pastDeadline(15),
        ai_confidence: 0.85,
        ai_reasoning: 'Network connectivity issue routed to Maintenance team.',
        completion_note: 'Reset network extender in wing B. Signal strength improved.',
        created_at: hoursAgo(6), updated_at: hoursAgo(5), completed_at: hoursAgo(5),
        guest: DEMO_GUESTS[0], department: DEMO_DEPARTMENTS[1], assigned_staff: DEMO_STAFF[0],
    },
    {
        id: 'req14', guest_id: 'g2', room_number: '210',
        description: 'No hot water in the shower since morning.',
        source: 'PHONE',
        category: 'Maintenance', subcategory: 'Plumbing',
        priority: 'HIGH', department_id: 'd2',
        status: 'CLASSIFIED', sla_minutes: 15,
        sla_deadline: deadlineFromNow(10),
        ai_confidence: 0.93,
        ai_reasoning: 'Water supply issue impacts basic guest amenities. Prioritized for Maintenance response.',
        created_at: minutesAgo(5), updated_at: minutesAgo(5),
        guest: DEMO_GUESTS[1], department: DEMO_DEPARTMENTS[1],
    },
    {
        id: 'req15', guest_id: 'g3', room_number: '412',
        description: 'Can you send a cup of masala chai?',
        source: 'GUEST_PORTAL',
        category: 'Room Service', subcategory: 'Beverage',
        priority: 'LOW', department_id: 'd3', assigned_staff_id: 's5',
        status: 'COMPLETED', sla_minutes: 60,
        sla_deadline: pastDeadline(5),
        ai_confidence: 0.86,
        ai_reasoning: 'Beverage request routed to Room Service.',
        completion_note: 'Masala chai delivered.',
        created_at: hoursAgo(2), updated_at: minutesAgo(50), completed_at: minutesAgo(50),
        guest: DEMO_GUESTS[2], department: DEMO_DEPARTMENTS[2], assigned_staff: DEMO_STAFF[4],
    },
];

// ========== SEED EVENTS ==========
export let DEMO_EVENTS: RequestEvent[] = [
    { id: 'ev1', request_id: 'req1', event_type: 'REQUEST_CREATED', created_at: minutesAgo(7) },
    { id: 'ev2', request_id: 'req1', event_type: 'AI_CLASSIFIED', metadata: { category: 'Maintenance', subcategory: 'Air Conditioning', confidence: 0.94 }, created_at: minutesAgo(7) },
    { id: 'ev3', request_id: 'req1', event_type: 'PRIORITY_ASSIGNED', metadata: { priority: 'HIGH' }, created_at: minutesAgo(7) },
    { id: 'ev4', request_id: 'req1', event_type: 'DEPARTMENT_ASSIGNED', metadata: { department: 'Maintenance' }, created_at: minutesAgo(7) },
    { id: 'ev5', request_id: 'req1', event_type: 'STAFF_RECOMMENDED', metadata: { staff: 'Vikas Sharma', reason: 'Available, lowest workload, Maintenance match' }, created_at: minutesAgo(6) },
    { id: 'ev6', request_id: 'req1', event_type: 'STAFF_ASSIGNED', actor_id: 'u20', created_at: minutesAgo(6) },
    { id: 'ev7', request_id: 'req1', event_type: 'STAFF_ACCEPTED', actor_id: 'u10', created_at: minutesAgo(5) },
    { id: 'ev8', request_id: 'req1', event_type: 'TASK_STARTED', actor_id: 'u10', created_at: minutesAgo(3) },
    { id: 'ev9', request_id: 'req3', event_type: 'REQUEST_CREATED', created_at: minutesAgo(25) },
    { id: 'ev10', request_id: 'req3', event_type: 'AI_CLASSIFIED', metadata: { category: 'Maintenance', subcategory: 'Plumbing', confidence: 0.97 }, created_at: minutesAgo(24) },
    { id: 'ev11', request_id: 'req3', event_type: 'SLA_BREACHED', created_at: minutesAgo(15) },
    { id: 'ev12', request_id: 'req3', event_type: 'ESCALATED', metadata: { reason: 'SLA breached — critical water leak' }, created_at: minutesAgo(10) },
];

// ========== SEED NOTIFICATIONS ==========
export let DEMO_NOTIFICATIONS: Notification[] = [
    { id: 'n1', user_id: 'u10', type: 'NEW_TASK', title: 'New High Priority Task', body: 'AC repair needed in Room 305', request_id: 'req1', read: false, created_at: minutesAgo(6) },
    { id: 'n2', user_id: 'u20', type: 'SLA_BREACH', title: 'SLA Breached — Room 412', body: 'Water leak request has breached SLA. Immediate action required.', request_id: 'req3', read: false, created_at: minutesAgo(10) },
    { id: 'n3', user_id: 'u1', type: 'GUEST_UPDATE', title: 'Your request is in progress', body: 'Vikas is currently handling your AC repair.', request_id: 'req1', read: false, created_at: minutesAgo(3) },
    { id: 'n4', user_id: 'u20', type: 'ESCALATION', title: 'Request Escalated — Room 412', body: 'Critical water leak has been escalated.', request_id: 'req3', read: true, created_at: minutesAgo(10) },
];

// ========== FEEDBACK ==========
export let DEMO_FEEDBACK: Feedback[] = [
    { id: 'f1', request_id: 'req2', guest_id: 'g2', rating: 5, comment: 'Very prompt service! Thank you.', created_at: minutesAgo(20) },
    { id: 'f2', request_id: 'req8', guest_id: 'g2', rating: 4, comment: 'Great recommendations! Very helpful.', created_at: minutesAgo(28) },
    { id: 'f3', request_id: 'req11', guest_id: 'g2', rating: 5, comment: 'Quick delivery, comfortable blanket.', created_at: hoursAgo(3) },
    { id: 'f4', request_id: 'req12', guest_id: 'g3', rating: 4, comment: 'Table was ready. Good service.', created_at: hoursAgo(4) },
    { id: 'f5', request_id: 'req13', guest_id: 'g1', rating: 3, comment: 'WiFi is better now but still a bit slow.', created_at: hoursAgo(5) },
    { id: 'f6', request_id: 'req15', guest_id: 'g3', rating: 5, comment: 'Perfect chai!', created_at: minutesAgo(48) },
];

// ========== HELPER: Get data for current user role ==========
export function getDemoUser(role: UserRole): User {
    return DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
}

export function getDemoGuest(userId: string): Guest | undefined {
    let guest = DEMO_GUESTS.find((g) => g.user_id === userId);
    if (!guest) {
        guest = {
            id: `g_dyn_${userId.substring(0, 6)}`,
            user_id: userId,
            room_number: '10' + Math.floor(Math.random() * 9),
            check_in: new Date().toISOString(),
            check_out: new Date(Date.now() + 86400000 * 3).toISOString()
        };
        DEMO_GUESTS.push(guest);
    }
    return guest;
}

export function getDemoStaff(userId: string): Staff | undefined {
    let staff = DEMO_STAFF.find((s) => s.user_id === userId);
    if (!staff) {
        staff = {
            id: `s_dyn_${userId.substring(0, 6)}`,
            user_id: userId,
            department_id: 'd1',
            skills: ['General Service'],
            current_workload: 0,
            status: 'available',
            shift: 'Morning',
            department: DEMO_DEPARTMENTS[0],
        };
        DEMO_STAFF.push(staff);
    }
    return staff;
}

export function getRequestsForGuest(guestId: string): Request[] {
    return DEMO_REQUESTS.filter((r) => r.guest_id === guestId).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export function getRequestsForStaff(staffId: string): Request[] {
    return DEMO_REQUESTS.filter((r) => r.assigned_staff_id === staffId).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export function getAllRequests(): Request[] {
    return [...DEMO_REQUESTS].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export function getEventsForRequest(requestId: string): RequestEvent[] {
    return DEMO_EVENTS.filter((e) => e.request_id === requestId).sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
}

export function getNotificationsForUser(userId: string): Notification[] {
    return DEMO_NOTIFICATIONS.filter((n) => n.user_id === userId).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export function getFeedbackForRequest(requestId: string): Feedback | undefined {
    return DEMO_FEEDBACK.find((f) => f.request_id === requestId);
}

// ========== MUTATING OPERATIONS ==========

let requestCounter = 16;
let eventCounter = 100;
let notifCounter = 50;
let feedbackCounter = 10;

export function createRequest(data: {
    guestId: string;
    roomNumber: string;
    description: string;
    source: RequestSource;
}): { request: Request; events: RequestEvent[] } {
    // Classify with AI
    const classification = classifyGuestRequest(data.description);
    const department = DEMO_DEPARTMENTS.find((d) => d.name === classification.department) || DEMO_DEPARTMENTS[1];

    // Calculate SLA
    const slaMinutes = getSLAMinutes(classification.priority, classification.category);
    const slaDeadline = calculateSLADeadline(classification.priority, classification.category);

    // Recommend staff
    const deptStaff = DEMO_STAFF.filter((s) => s.department_id === department.id);
    const recommendations = recommendStaff(deptStaff, department.name, classification.priority, classification.category);
    const assignedStaff = recommendations[0]?.staff;

    const guest = DEMO_GUESTS.find((g) => g.id === data.guestId);

    const newRequest: Request = {
        id: `req${requestCounter++}`,
        guest_id: data.guestId,
        room_number: data.roomNumber,
        description: data.description,
        source: data.source,
        category: classification.category,
        subcategory: classification.subcategory,
        priority: classification.priority,
        department_id: department.id,
        assigned_staff_id: assignedStaff?.id,
        status: assignedStaff ? 'ASSIGNED' : 'CLASSIFIED',
        sla_minutes: slaMinutes,
        sla_deadline: slaDeadline.toISOString(),
        ai_confidence: classification.confidence,
        ai_reasoning: classification.reasoning,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        guest,
        department,
        assigned_staff: assignedStaff,
    };

    DEMO_REQUESTS.push(newRequest);

    // Create events
    const events: RequestEvent[] = [
        { id: `ev${eventCounter++}`, request_id: newRequest.id, event_type: 'REQUEST_CREATED', created_at: new Date().toISOString() },
        { id: `ev${eventCounter++}`, request_id: newRequest.id, event_type: 'AI_CLASSIFIED', metadata: { category: classification.category, subcategory: classification.subcategory, confidence: classification.confidence }, created_at: new Date().toISOString() },
        { id: `ev${eventCounter++}`, request_id: newRequest.id, event_type: 'PRIORITY_ASSIGNED', metadata: { priority: classification.priority }, created_at: new Date().toISOString() },
        { id: `ev${eventCounter++}`, request_id: newRequest.id, event_type: 'DEPARTMENT_ASSIGNED', metadata: { department: department.name }, created_at: new Date().toISOString() },
    ];

    if (assignedStaff) {
        events.push({ id: `ev${eventCounter++}`, request_id: newRequest.id, event_type: 'STAFF_RECOMMENDED', metadata: { staff: assignedStaff.user?.name, topReasons: recommendations[0]?.reasons.join(', ') }, created_at: new Date().toISOString() });
        events.push({ id: `ev${eventCounter++}`, request_id: newRequest.id, event_type: 'STAFF_ASSIGNED', created_at: new Date().toISOString() });

        // Bump workload
        const staffRef = DEMO_STAFF.find((s) => s.id === assignedStaff.id);
        if (staffRef) staffRef.current_workload++;

        // Notify staff
        DEMO_NOTIFICATIONS.push({
            id: `n${notifCounter++}`,
            user_id: assignedStaff.user_id,
            type: 'NEW_TASK',
            title: `New ${classification.priority} Task`,
            body: `${classification.category} — ${data.roomNumber}: ${data.description.substring(0, 60)}...`,
            request_id: newRequest.id,
            read: false,
            created_at: new Date().toISOString(),
        });
    }

    DEMO_EVENTS.push(...events);

    // Guest notification
    if (guest) {
        DEMO_NOTIFICATIONS.push({
            id: `n${notifCounter++}`,
            user_id: guest.user_id,
            type: 'GUEST_UPDATE',
            title: 'Request received',
            body: `Your ${classification.category} request has been received and ${assignedStaff ? `assigned to ${assignedStaff.user?.name}` : 'is being processed'}.`,
            request_id: newRequest.id,
            read: false,
            created_at: new Date().toISOString(),
        });
    }

    return { request: newRequest, events };
}

export function updateRequestStatus(requestId: string, newStatus: RequestStatus, actorId: string, note?: string): boolean {
    const req = DEMO_REQUESTS.find((r) => r.id === requestId);
    if (!req) return false;

    req.status = newStatus;
    req.updated_at = new Date().toISOString();
    if (note) req.completion_note = note;
    if (newStatus === 'COMPLETED') req.completed_at = new Date().toISOString();

    const eventTypeMap: Partial<Record<RequestStatus, EventType>> = {
        ACCEPTED: 'STAFF_ACCEPTED',
        IN_PROGRESS: 'TASK_STARTED',
        COMPLETED: 'TASK_COMPLETED',
        ESCALATED: 'ESCALATED',
        CANCELLED: 'CANCELLED',
    };

    const eventType = eventTypeMap[newStatus];
    if (eventType) {
        DEMO_EVENTS.push({
            id: `ev${eventCounter++}`,
            request_id: requestId,
            event_type: eventType,
            actor_id: actorId,
            metadata: note ? { note } : undefined,
            created_at: new Date().toISOString(),
        });
    }

    // Notify guest on completion
    if (newStatus === 'COMPLETED' && req.guest) {
        DEMO_NOTIFICATIONS.push({
            id: `n${notifCounter++}`,
            user_id: req.guest.user_id || req.guest_id,
            type: 'COMPLETION',
            title: 'Request Completed ✓',
            body: `Your ${req.category} request for Room ${req.room_number} has been completed.`,
            request_id: requestId,
            read: false,
            created_at: new Date().toISOString(),
        });
        DEMO_EVENTS.push({
            id: `ev${eventCounter++}`,
            request_id: requestId,
            event_type: 'GUEST_NOTIFIED',
            created_at: new Date().toISOString(),
        });

        // Release staff workload
        if (req.assigned_staff_id) {
            const staff = DEMO_STAFF.find((s) => s.id === req.assigned_staff_id);
            if (staff && staff.current_workload > 0) staff.current_workload--;
        }
    }

    return true;
}

export function submitFeedback(requestId: string, guestId: string, rating: number, comment?: string): Feedback {
    const fb: Feedback = {
        id: `f${feedbackCounter++}`,
        request_id: requestId,
        guest_id: guestId,
        rating,
        comment,
        created_at: new Date().toISOString(),
    };
    DEMO_FEEDBACK.push(fb);

    DEMO_EVENTS.push({
        id: `ev${eventCounter++}`,
        request_id: requestId,
        event_type: 'FEEDBACK_RECEIVED',
        metadata: { rating, comment },
        created_at: new Date().toISOString(),
    });

    return fb;
}

export function markNotificationsRead(userId: string): void {
    DEMO_NOTIFICATIONS.forEach((n) => {
        if (n.user_id === userId) n.read = true;
    });
}

// ========== ANALYTICS ==========
export function getAnalytics() {
    const allReqs = DEMO_REQUESTS;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayReqs = allReqs.filter((r) => new Date(r.created_at) >= today);
    const completedToday = todayReqs.filter((r) => r.status === 'COMPLETED');
    const breached = allReqs.filter((r) => r.sla_deadline && new Date(r.sla_deadline) < new Date() && r.status !== 'COMPLETED');

    const completedAll = allReqs.filter((r) => r.status === 'COMPLETED' && r.completed_at);
    const avgCompletionMs = completedAll.length
        ? completedAll.reduce((sum, r) => sum + (new Date(r.completed_at!).getTime() - new Date(r.created_at).getTime()), 0) / completedAll.length
        : 0;

    const byDepartment = DEMO_DEPARTMENTS.map((d) => ({
        name: d.name,
        count: allReqs.filter((r) => r.department_id === d.id).length,
        color: d.color,
    }));

    const byPriority: Record<Priority, number> = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    allReqs.forEach((r) => { byPriority[r.priority]++; });

    const byHour = Array.from({ length: 24 }, (_, h) => ({
        hour: `${h}:00`,
        count: allReqs.filter((r) => new Date(r.created_at).getHours() === h).length,
    }));

    const feedbackRatings = DEMO_FEEDBACK.map((f) => f.rating);
    const avgRating = feedbackRatings.length ? feedbackRatings.reduce((a, b) => a + b, 0) / feedbackRatings.length : 0;

    const slaCompliant = completedAll.filter((r) => r.completed_at && r.sla_deadline && new Date(r.completed_at) <= new Date(r.sla_deadline));
    const slaCompliance = completedAll.length ? (slaCompliant.length / completedAll.length) * 100 : 0;

    const serviceFrequency: Record<string, number> = {};
    allReqs.forEach((r) => {
        const key = r.subcategory || r.category;
        serviceFrequency[key] = (serviceFrequency[key] || 0) + 1;
    });

    const topServices = Object.entries(serviceFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, count]) => ({ name, count }));

    return {
        totalToday: todayReqs.length,
        totalWeek: allReqs.length,
        completedToday: completedToday.length,
        activeRequests: allReqs.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status)).length,
        criticalCount: allReqs.filter((r) => r.priority === 'CRITICAL' && !['COMPLETED', 'CANCELLED'].includes(r.status)).length,
        atRiskCount: allReqs.filter((r) => r.status === 'AT_RISK').length,
        breachedCount: breached.length,
        avgCompletionMinutes: Math.round(avgCompletionMs / 60000),
        avgRating: parseFloat(avgRating.toFixed(1)),
        slaCompliance: parseFloat(slaCompliance.toFixed(1)),
        byDepartment,
        byPriority,
        byHour,
        topServices,
        feedbackRatings,
    };
}
