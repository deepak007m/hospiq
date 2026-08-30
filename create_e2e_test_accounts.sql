-- SQL Script to generate E2E test accounts for Phase 4 Verification
-- Run this securely in the Supabase SQL Editor

-- 1. Create Guest Test Account
INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'test_guest@infinistay.com', crypt('TempE2ETestPass1!@', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now())
ON CONFLICT (id) DO UPDATE SET encrypted_password = EXCLUDED.encrypted_password, role = EXCLUDED.role, aud = EXCLUDED.aud;

INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', format('{"sub":"%s","email":"%s"}', 'a0000000-0000-0000-0000-000000000001', 'test_guest@infinistay.com')::jsonb, 'email', now(), now(), now())
ON CONFLICT (provider_id, provider) DO NOTHING;

-- 2. Create Staff Test Account
INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'test_staff@infinistay.com', crypt('TempE2ETestPass1!@', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now())
ON CONFLICT (id) DO UPDATE SET encrypted_password = EXCLUDED.encrypted_password, role = EXCLUDED.role, aud = EXCLUDED.aud;

INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', format('{"sub":"%s","email":"%s"}', 'a0000000-0000-0000-0000-000000000002', 'test_staff@infinistay.com')::jsonb, 'email', now(), now(), now())
ON CONFLICT (provider_id, provider) DO NOTHING;

-- 3. Create Supervisor Test Account
INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'test_supervisor@infinistay.com', crypt('TempE2ETestPass1!@', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now())
ON CONFLICT (id) DO UPDATE SET encrypted_password = EXCLUDED.encrypted_password, role = EXCLUDED.role, aud = EXCLUDED.aud;

INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003', format('{"sub":"%s","email":"%s"}', 'a0000000-0000-0000-0000-000000000003', 'test_supervisor@infinistay.com')::jsonb, 'email', now(), now(), now())
ON CONFLICT (provider_id, provider) DO NOTHING;

-- 4. Create Admin Test Account
INSERT INTO auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'test_admin@infinistay.com', crypt('TempE2ETestPass1!@', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now())
ON CONFLICT (id) DO UPDATE SET encrypted_password = EXCLUDED.encrypted_password, role = EXCLUDED.role, aud = EXCLUDED.aud;

INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES 
  ('a0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000004', format('{"sub":"%s","email":"%s"}', 'a0000000-0000-0000-0000-000000000004', 'test_admin@infinistay.com')::jsonb, 'email', now(), now(), now())
ON CONFLICT (provider_id, provider) DO NOTHING;

-- 5. Link Test Accounts in public.profiles (overrides the handle_new_user trigger defaults)
INSERT INTO public.profiles (id, email, full_name, role)
VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'test_guest@infinistay.com', 'Test Guest', 'guest'),
  ('a0000000-0000-0000-0000-000000000002', 'test_staff@infinistay.com', 'Test Maintenance Staff', 'staff'),
  ('a0000000-0000-0000-0000-000000000003', 'test_supervisor@infinistay.com', 'Test Supervisor', 'supervisor'),
  ('a0000000-0000-0000-0000-000000000004', 'test_admin@infinistay.com', 'Test Admin', 'admin')
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, full_name = EXCLUDED.full_name;

-- 6. Link Staff & Supervisor to Maintenance Department
DO $$
DECLARE 
  maint_dept_id uuid;
BEGIN
  SELECT id INTO maint_dept_id FROM public.departments WHERE name = 'Maintenance' LIMIT 1;
  IF maint_dept_id IS NULL THEN
    SELECT id INTO maint_dept_id FROM public.departments LIMIT 1;
  END IF;

  IF maint_dept_id IS NOT NULL THEN
      UPDATE public.profiles SET department_id = maint_dept_id WHERE id IN ('a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003');
  END IF;
  
  -- Create or Update Staff Availability
  INSERT INTO public.staff_availability (staff_id, status)
  VALUES ('a0000000-0000-0000-0000-000000000002', 'AVAILABLE')
  ON CONFLICT (staff_id) DO UPDATE SET status = 'AVAILABLE';
END $$;
