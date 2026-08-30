-- PHASE 1 MASTER UPGRADE SCRIPT: REQUEST & TASK ARCHITECTURE
-- Safe for execution on top of existing `profiles`. Will not delete profiles.

----------------------------------------------------
-- 1. UTILITY FUNCTIONS
----------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

----------------------------------------------------
-- 2. ENUMS
----------------------------------------------------

DO $$ BEGIN
    CREATE TYPE room_status AS ENUM ('AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE', 'OUT_OF_SERVICE');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE request_status AS ENUM ('NEW', 'ACKNOWLEDGED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'COMPLETED', 'CANCELLED', 'ESCALATED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Notice: Tasks uses 'UNASSIGNED', 'REASSIGNED', 'PAUSED' which Requests do not have
DO $$ BEGIN
    CREATE TYPE task_status AS ENUM ('UNASSIGNED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'REASSIGNED', 'ESCALATED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE priority_level AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE staff_state AS ENUM ('AVAILABLE', 'BUSY', 'ON_BREAK', 'OFF_DUTY');
EXCEPTION WHEN duplicate_object THEN null; END $$;

----------------------------------------------------
-- 3. CORE ENTITY TABLES 
----------------------------------------------------

-- Departments
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure v2 columns exist if table was already created by v1
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT true;
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS name TEXT;
DO $$ BEGIN
    ALTER TABLE public.departments ADD CONSTRAINT departments_name_key UNIQUE (name);
EXCEPTION WHEN undefined_column THEN null; WHEN duplicate_object THEN null; WHEN duplicate_table THEN null; WHEN others THEN null; END $$;

-- Services (Catalog)
CREATE TABLE IF NOT EXISTS public.services (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  department_id UUID REFERENCES public.departments(id) ON DELETE CASCADE,
  default_priority priority_level DEFAULT 'MEDIUM',
  default_sla_minutes INTEGER DEFAULT 30,
  estimated_duration_minutes INTEGER DEFAULT 15,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.services ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT true;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS estimated_duration_minutes INTEGER DEFAULT 15;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Rooms
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_number TEXT NOT NULL UNIQUE,
  floor TEXT,
  type TEXT,
  status room_status DEFAULT 'AVAILABLE',
  current_guest_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add department_id to profiles without breaking it
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL;

----------------------------------------------------
-- 4. OPERATIONAL TABLES (REQUESTS & TASKS)
----------------------------------------------------

-- REQUESTS (Guest Demand)
CREATE TABLE IF NOT EXISTS public.requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  room_id UUID REFERENCES public.rooms(id) ON DELETE SET NULL,
  service_id UUID REFERENCES public.services(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  description TEXT,
  priority priority_level DEFAULT 'MEDIUM',
  status request_status DEFAULT 'NEW',
  sla_deadline TIMESTAMP WITH TIME ZONE,
  completion_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  acknowledged_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE
);

-- TASKS (Staff Fulfillment)
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES public.requests(id) ON DELETE CASCADE NOT NULL UNIQUE,
  department_id UUID REFERENCES public.departments(id) ON DELETE RESTRICT NOT NULL,
  assigned_staff_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  priority priority_level DEFAULT 'MEDIUM',
  status task_status DEFAULT 'UNASSIGNED',
  sla_deadline TIMESTAMP WITH TIME ZONE,
  estimated_duration_minutes INTEGER,
  instructions TEXT,
  completion_notes TEXT,
  rejection_reason TEXT,
  escalation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_at TIMESTAMP WITH TIME ZONE,
  accepted_at TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE,
  paused_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE
);

-- STAFF AVAILABILITY
CREATE TABLE IF NOT EXISTS public.staff_availability (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  staff_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  status staff_state DEFAULT 'AVAILABLE',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  actor_id UUID REFERENCES auth.users(id),
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

----------------------------------------------------
-- 5. INDEXES FOR PERFORMANCE
----------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_requests_guest_id ON public.requests(guest_id);
CREATE INDEX IF NOT EXISTS idx_requests_room_id ON public.requests(room_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON public.requests(status);
CREATE INDEX IF NOT EXISTS idx_tasks_request_id ON public.tasks(request_id);
CREATE INDEX IF NOT EXISTS idx_tasks_department_id ON public.tasks(department_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_staff_id ON public.tasks(assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_department_id ON public.profiles(department_id);


----------------------------------------------------
-- 6. ENABLE RLS
----------------------------------------------------
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;


----------------------------------------------------
-- 7. RLS POLICIES
----------------------------------------------------

-- Departments & Services: Everyone authenticated can view
DROP POLICY IF EXISTS "Public can view active departments" ON public.departments;
CREATE POLICY "Public can view active departments" ON public.departments FOR SELECT USING (active = true);

DROP POLICY IF EXISTS "Admins manage departments" ON public.departments;
CREATE POLICY "Admins manage departments" ON public.departments FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public can view active services" ON public.services;
CREATE POLICY "Public can view active services" ON public.services FOR SELECT USING (active = true);

DROP POLICY IF EXISTS "Admins manage services" ON public.services;
CREATE POLICY "Admins manage services" ON public.services FOR ALL USING (public.is_admin());

-- Rooms: Everyone authenticated can view rooms
DROP POLICY IF EXISTS "Anyone can view rooms" ON public.rooms;
CREATE POLICY "Anyone can view rooms" ON public.rooms FOR SELECT USING (auth.role() = 'authenticated');

-- Staff Availability: Staff views/updates own, Supervisors/Admins view all
DROP POLICY IF EXISTS "Staff manages own availability" ON public.staff_availability;
CREATE POLICY "Staff manages own availability" ON public.staff_availability FOR ALL USING (auth.uid() = staff_id);

DROP POLICY IF EXISTS "Operational view availability" ON public.staff_availability;
CREATE POLICY "Operational view availability" ON public.staff_availability FOR SELECT USING (
  EXISTS(SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('supervisor', 'admin'))
);

-- Requests
-- 1. Guests: Select/Insert own
DROP POLICY IF EXISTS "Guests view own requests" ON public.requests;
CREATE POLICY "Guests view own requests" ON public.requests FOR SELECT USING (auth.uid() = guest_id);

DROP POLICY IF EXISTS "Guests insert own requests" ON public.requests;
CREATE POLICY "Guests insert own requests" ON public.requests FOR INSERT WITH CHECK (auth.uid() = guest_id);

-- 2. Staff: View requests tied to their tasks
DROP POLICY IF EXISTS "Staff view related requests" ON public.requests;
CREATE POLICY "Staff view related requests" ON public.requests FOR SELECT USING (
  EXISTS(SELECT 1 FROM public.tasks t WHERE t.request_id = requests.id AND t.assigned_staff_id = auth.uid()) OR
  EXISTS(SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.department_id = requests.department_id AND p.role = 'supervisor') OR
  public.is_admin()
);

-- Tasks
-- Staff can view Assigned or Dept Tasks
DROP POLICY IF EXISTS "Staff/Supervisurs view relevant tasks" ON public.tasks;
CREATE POLICY "Staff/Supervisurs view relevant tasks" ON public.tasks FOR SELECT USING (
  assigned_staff_id = auth.uid() OR
  EXISTS(SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.department_id = tasks.department_id) OR
  public.is_admin()
);

-- Staff updates explicitly assigned tasks
DROP POLICY IF EXISTS "Staff updating tasks" ON public.tasks;
CREATE POLICY "Staff updating tasks" ON public.tasks FOR UPDATE USING (
  assigned_staff_id = auth.uid() OR
  EXISTS(SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.department_id = tasks.department_id AND p.role = 'supervisor') OR
  public.is_admin()
);

-- Audit Logs
DROP POLICY IF EXISTS "Admins view all logs" ON public.audit_logs;
CREATE POLICY "Admins view all logs" ON public.audit_logs FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "System insert logs" ON public.audit_logs;
CREATE POLICY "System insert logs" ON public.audit_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');


----------------------------------------------------
-- 8. INITIAL SYSTEM SEED DATA
----------------------------------------------------

INSERT INTO public.departments (name, description, active)
SELECT * FROM (VALUES
  ('Housekeeping', 'Room cleaning and amenities', true),
  ('Maintenance', 'Repairs and infrastructure', true),
  ('Room Service', 'In-room dining and beverages', true),
  ('Front Desk', 'Reception and general inquiries', true)
) as v(name, description, active)
WHERE NOT EXISTS (SELECT 1 FROM public.departments LIMIT 1);
