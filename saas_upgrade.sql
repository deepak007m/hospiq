-- Infinistay complete SaaS Upgrade Script
-- Idempotent script: Safe to run multiple times without deleting existing core profiles Data

----------------------------------------------------
-- 1. UTILITY: SAFE ADMIN RLS FUNCTION
----------------------------------------------------
-- Prevents infinite recursion in RLS by using SECURITY DEFINER layer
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
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE request_status AS ENUM ('NEW', 'ACKNOWLEDGED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'WAITING', 'COMPLETED', 'CANCELLED', 'ESCALATED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE request_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

----------------------------------------------------
-- 3. CORE TABLES
----------------------------------------------------

-- Departments table
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_number TEXT NOT NULL UNIQUE,
  floor TEXT,
  type TEXT,
  status room_status DEFAULT 'AVAILABLE',
  current_guest_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Extended Staff Profiles
CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  department_id UUID REFERENCES public.departments(id),
  status TEXT DEFAULT 'AVAILABLE', 
  shift TEXT,
  skills TEXT[],
  current_workload INTEGER DEFAULT 0
);

-- Extended Guest Profiles
CREATE TABLE IF NOT EXISTS public.guest_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  room_id UUID REFERENCES public.rooms(id),
  check_in TIMESTAMP WITH TIME ZONE,
  check_out TIMESTAMP WITH TIME ZONE
);

-- Requests Flow (Central system)
CREATE TABLE IF NOT EXISTS public.requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  department_id UUID REFERENCES public.departments(id),
  assigned_staff_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  room_id UUID REFERENCES public.rooms(id),
  category TEXT NOT NULL,
  description TEXT,
  priority request_priority DEFAULT 'MEDIUM',
  status request_status DEFAULT 'NEW',
  sla_minutes INTEGER NOT NULL,
  sla_deadline TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  completion_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Realtime Messaging
CREATE TABLE IF NOT EXISTS public.request_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES public.requests(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users(id) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit Logging
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  actor_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  previous_value JSONB,
  new_value JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


----------------------------------------------------
-- 4. ENABLE RLS
----------------------------------------------------
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;


----------------------------------------------------
-- 5. RLS POLICIES
----------------------------------------------------

-- Departments: Everyone authenticated can view
DROP POLICY IF EXISTS "Anyone can view departments" ON public.departments;
CREATE POLICY "Anyone can view departments" 
  ON public.departments FOR SELECT 
  USING (auth.role() = 'authenticated');

-- Rooms: Everyone authenticated can view relevant rooms
DROP POLICY IF EXISTS "Anyone can view rooms" ON public.rooms;
CREATE POLICY "Anyone can view rooms" 
  ON public.rooms FOR SELECT 
  USING (auth.role() = 'authenticated');

-- Guest Profiles: Guests view own, Staff+ view all
DROP POLICY IF EXISTS "Guests can view own extended profile" ON public.guest_profiles;
CREATE POLICY "Guests can view own extended profile" 
  ON public.guest_profiles FOR SELECT 
  USING (auth.uid() = id OR public.is_admin());

-- Staff Profiles: Staff view own, Supervisors/Admins view all
DROP POLICY IF EXISTS "Staff can view own extended profile" ON public.staff_profiles;
CREATE POLICY "Staff can view own extended profile" 
  ON public.staff_profiles FOR SELECT 
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Staff can update own status" ON public.staff_profiles;
CREATE POLICY "Staff can update own status" 
  ON public.staff_profiles FOR UPDATE
  USING (auth.uid() = id);

-- Requests (The complex logic)
-- 1. Guests can only Select and Insert their own requests
DROP POLICY IF EXISTS "Guests view own requests" ON public.requests;
CREATE POLICY "Guests view own requests" 
  ON public.requests FOR SELECT 
  USING (auth.uid() = guest_id);

DROP POLICY IF EXISTS "Guests insert own requests" ON public.requests;
CREATE POLICY "Guests insert own requests" 
  ON public.requests FOR INSERT 
  WITH CHECK (auth.uid() = guest_id);

-- 2. Staff can view assigned or department requests, and update their assigned requests
DROP POLICY IF EXISTS "Staff view accessible requests" ON public.requests;
CREATE POLICY "Staff view accessible requests" 
  ON public.requests FOR SELECT 
  USING (
    auth.uid() = assigned_staff_id OR 
    EXISTS (SELECT 1 FROM public.staff_profiles p WHERE p.id = auth.uid() AND (p.department_id = requests.department_id OR requests.department_id IS NULL))
  );

DROP POLICY IF EXISTS "Staff update accessible requests" ON public.requests;
CREATE POLICY "Staff update accessible requests" 
  ON public.requests FOR UPDATE 
  USING (
    auth.uid() = assigned_staff_id OR 
    EXISTS (SELECT 1 FROM public.staff_profiles p WHERE p.id = auth.uid() AND (p.department_id = requests.department_id OR requests.department_id IS NULL))
  );

-- Request Messages
DROP POLICY IF EXISTS "Participants can view request messages" ON public.request_messages;
CREATE POLICY "Participants can view request messages" 
  ON public.request_messages FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.requests r 
      WHERE r.id = request_messages.request_id 
      AND (
        r.guest_id = auth.uid() OR 
        r.assigned_staff_id = auth.uid() OR 
        public.is_admin()
      )
    )
  );

DROP POLICY IF EXISTS "Participants can insert request messages" ON public.request_messages;
CREATE POLICY "Participants can insert request messages" 
  ON public.request_messages FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.requests r 
      WHERE r.id = request_messages.request_id 
      AND (
        r.guest_id = auth.uid() OR 
        r.assigned_staff_id = auth.uid() OR 
        public.is_admin()
      )
    )
  );

----------------------------------------------------
-- 6. DUMMY DATA SEEDING
----------------------------------------------------

-- Seed generic departments safely if none exist
INSERT INTO public.departments (name, icon, color)
SELECT * FROM (VALUES
  ('Housekeeping', 'SprayCan', '#0284c7'),
  ('Maintenance', 'Wrench', '#c2410c'),
  ('Room Service', 'Utensils', '#b91c1c'),
  ('Front Desk', 'ConciergeBell', '#047857')
) as v(name, icon, color)
WHERE NOT EXISTS (SELECT 1 FROM public.departments LIMIT 1);
