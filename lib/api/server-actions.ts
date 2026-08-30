'use server';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { PriorityLevel, RequestStatus } from '@/lib/types/database';

async function getSupabaseServer() {
    const cookieStore = await cookies();
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch {
                        // handled on client side generally
                    }
                },
            },
        }
    );
}

export async function createGuestRequestByAI(params: {
    room_id?: string;
    title: string;
    description: string;
    department_name: string; // from AI classifier
    suggested_priority: PriorityLevel;
}) {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    // 1. Resolve Department
    let { data: dept } = await supabase.from('departments').select('id').eq('name', params.department_name).single();

    // If AI hallucinates a department, fallback to Front Desk
    if (!dept) {
        const { data: fallback } = await supabase.from('departments').select('id').eq('name', 'Front Desk').single();
        if (!fallback) throw new Error("Database misconfigured: Front Desk department missing.");
        dept = fallback;
    }

    // 2. Resolve or Create a generic service for this department
    const serviceName = 'General Request';
    let { data: service } = await supabase
        .from('services')
        .select('*')
        .eq('department_id', dept.id)
        .eq('name', serviceName)
        .single();

    if (!service) {
        const { data: newService, error: srvErr } = await supabase.from('services').insert({
            name: serviceName,
            description: 'Dynamically generated service for ' + params.department_name,
            department_id: dept.id,
            default_priority: 'MEDIUM',
            default_sla_minutes: 30,
            estimated_duration_minutes: 15,
            active: true
        }).select().single();
        if (srvErr) throw new Error("Failed to provision local service.");
        service = newService;
    }

    if (!service) throw new Error("Service unavailable.");

    // Calculate SLA
    const sla_deadline = new Date(Date.now() + service.default_sla_minutes * 60000).toISOString();

    // 3. Create Request
    const { data: request, error: reqError } = await supabase
        .from('requests')
        .insert({
            guest_id: user.id,
            room_id: params.room_id || null,
            service_id: service.id,
            title: params.title,
            description: params.description,
            priority: params.suggested_priority,
            status: 'NEW',
            sla_deadline
        })
        .select()
        .single();

    if (reqError) throw new Error(`Failed to create request: ${reqError.message}`);

    const { error: taskError } = await supabase
        .from('tasks')
        .insert({
            request_id: request.id,
            department_id: dept.id,
            priority: params.suggested_priority,
            status: 'UNASSIGNED',
            sla_deadline,
            estimated_duration_minutes: service.estimated_duration_minutes,
        });

    if (taskError) {
        console.error("Failed to map task to request atomicity.", taskError);
    }

    return request;
}


/**
 * Staff Action: Accept a Task
 */
export async function acceptTaskAction(taskId: string) {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    // RLS will prevent this if they are not in the right department
    const { error } = await supabase
        .from('tasks')
        .update({
            status: 'ACCEPTED',
            assigned_staff_id: user.id,
            accepted_at: new Date().toISOString()
        })
        .eq('id', taskId)
        .eq('status', 'UNASSIGNED');

    if (error) throw new Error(error.message);

    // Update staff availability to busy
    await supabase.from('staff_availability').upsert({
        staff_id: user.id,
        status: 'BUSY',
        updated_at: new Date().toISOString()
    });
}

/**
 * Staff Action: Start Task
 */
export async function startTaskAction(taskId: string) {
    const supabase = await getSupabaseServer();
    const { error } = await supabase
        .from('tasks')
        .update({
            status: 'IN_PROGRESS',
            started_at: new Date().toISOString()
        })
        .eq('id', taskId);

    if (error) throw new Error(error.message);
}

/**
 * Staff Action: Complete Task
 */
export async function completeTaskAction(taskId: string, completionNotes?: string) {
    const supabase = await getSupabaseServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { error } = await supabase
        .from('tasks')
        .update({
            status: 'COMPLETED',
            completion_notes: completionNotes || null,
            completed_at: new Date().toISOString()
        })
        .eq('id', taskId);

    if (error) throw new Error(error.message);

    // Free up staff availability
    await supabase.from('staff_availability').upsert({
        staff_id: user.id,
        status: 'AVAILABLE',
        updated_at: new Date().toISOString()
    });
}
