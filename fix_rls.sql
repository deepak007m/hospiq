-- Run this in your Supabase SQL Editor to fix the infinite recursion bug!

-- 1. Create a SECURITY DEFINER function to securely check if a user is an admin without triggering RLS recursively
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 2. Drop the broken recursive policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

-- 3. Recreate the policies using the secure function
CREATE POLICY "Admins can view all profiles" 
  ON public.profiles FOR SELECT 
  USING ( public.is_admin() );

CREATE POLICY "Admins can update all profiles" 
  ON public.profiles FOR UPDATE 
  USING ( public.is_admin() );
