// Database types for HOSPIQ - matches Supabase schema

export type UserRole = 'guest' | 'staff' | 'supervisor' | 'admin';

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
export type RequestStatus = 'NEW' | 'ACKNOWLEDGED' | 'ASSIGNED' | 'IN_PROGRESS' | 'WAITING' | 'COMPLETED' | 'CANCELLED' | 'ESCALATED';
export type TaskStatus = 'UNASSIGNED' | 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED' | 'REASSIGNED' | 'ESCALATED' | 'CANCELLED';
export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type StaffState = 'AVAILABLE' | 'BUSY' | 'ON_BREAK' | 'OFF_DUTY';

export interface User {
    id: string;
    email: string;
    full_name: string;
    role: UserRole;
    department_id?: string;
    created_at: string;
}

export interface Department {
    id: string;
    name: string;
    description?: string;
    active: boolean;
    created_at: string;
}

export interface Service {
    id: string;
    name: string;
    description?: string;
    department_id: string;
    default_priority: PriorityLevel;
    default_sla_minutes: number;
    estimated_duration_minutes: number;
    active: boolean;
    department?: Department;
}

export interface Room {
    id: string;
    room_number: string;
    floor?: string;
    type?: string;
    status: RoomStatus;
    current_guest_id?: string;
}

export interface Request {
    id: string;
    guest_id: string;
    room_id?: string;
    service_id: string;
    title: string;
    description?: string;
    priority: PriorityLevel;
    status: RequestStatus;
    sla_deadline?: string;
    completion_notes?: string;
    created_at: string;
    updated_at: string;
    acknowledged_at?: string;
    completed_at?: string;
    cancelled_at?: string;

    // Relations for joins
    guest?: User;
    room?: Room;
    service?: Service;
}

export interface Task {
    id: string;
    request_id: string;
    department_id: string;
    assigned_staff_id?: string;
    assigned_by?: string;
    priority: PriorityLevel;
    status: TaskStatus;
    sla_deadline?: string;
    estimated_duration_minutes?: number;
    instructions?: string;
    completion_notes?: string;
    rejection_reason?: string;
    escalation_reason?: string;
    created_at: string;
    updated_at: string;
    assigned_at?: string;
    accepted_at?: string;
    started_at?: string;
    paused_at?: string;
    completed_at?: string;
    cancelled_at?: string;

    // Relations for joins
    request?: Request;
    department?: Department;
    assigned_staff?: User;
}

export interface RequestMessage {
    id: string;
    request_id: string;
    sender_id: string;
    message: string;
    created_at: string;
    sender?: User;
}

export interface StaffAvailability {
    id: string;
    staff_id: string;
    status: StaffState;
    updated_at: string;
    staff?: User;
}

export interface AuditLog {
    id: string;
    actor_id?: string;
    actor_role?: string;
    action: string;
    entity_type: string;
    entity_id?: string;
    old_data?: any;
    new_data?: any;
    created_at: string;
}
