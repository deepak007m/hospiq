import { createClient } from '@/lib/supabase/client';
import type { Request, Task, RequestMessage, Department, Service, User, StaffAvailability } from '@/lib/types/database';

export async function getDepartments(): Promise<Department[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('departments')
        .select('*')
        .order('name');

    if (error) {
        console.error("Failed to fetch departments", error);
        return [];
    }
    return data || [];
}

export async function getServices(): Promise<Service[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('services')
        .select(`
            *,
            department:departments(*)
        `)
        .order('name');

    if (error) {
        console.error("Failed to fetch services", error);
        return [];
    }
    return data || [];
}

export async function getGuestRequests(): Promise<Request[]> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from('requests')
        .select(`
            *,
            service:services(*, department:departments(*)),
            room:rooms(*)
        `)
        .eq('guest_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Failed to fetch guest requests", error);
        return [];
    }
    return data || [];
}

export async function getStaffTasks(): Promise<Task[]> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from('tasks')
        .select(`
            *,
            request:requests(*, guest:profiles(*), room:rooms(*), service:services(*)),
            department:departments(*)
        `)
        .eq('assigned_staff_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Failed to fetch staff tasks", error);
        return [];
    }
    return data || [];
}

export async function getSupervisorTasks(departmentId?: string): Promise<Task[]> {
    const supabase = createClient();

    let query = supabase
        .from('tasks')
        .select(`
            *,
            request:requests(*, guest:profiles(*), room:rooms(*), service:services(*)),
            department:departments(*),
            assigned_staff:profiles(*)
        `)
        .order('created_at', { ascending: false });

    if (departmentId) {
        query = query.eq('department_id', departmentId);
    }

    const { data, error } = await query;

    if (error) {
        console.error("Failed to fetch supervisor tasks", error);
        return [];
    }
    return data || [];
}

export async function getStaffAvailability(): Promise<StaffAvailability[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('staff_availability')
        .select(`
            *,
            staff:profiles(*, department:departments(*))
        `)
        .order('updated_at', { ascending: false });

    if (error) {
        console.error("Failed to fetch staff availability", error);
        return [];
    }
    return data || [];
}

export async function getRequestMessages(requestId: string): Promise<RequestMessage[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('request_messages')
        .select(`
            *,
            sender:profiles(*)
        `)
        .eq('request_id', requestId)
        .order('created_at', { ascending: true });

    if (error) {
        console.error("Failed to fetch messages", error);
        return [];
    }
    return data || [];
}
