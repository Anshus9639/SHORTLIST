-- SHORTLIST — Milestone 2 Database Tests
-- Run with: psql -f supabase/tests/identity_tests.sql <database>
-- Requires: two test users (owner_user, recruiter_user, non_member_user)
-- Run as superuser or role with CREATE ROLE privilege

-- ============================================================================
-- TEST SETUP
-- ============================================================================

-- Create test roles (run once)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'owner_user') THEN
    CREATE ROLE owner_user LOGIN PASSWORD 'test_pass';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'recruiter_user') THEN
    CREATE ROLE recruiter_user LOGIN PASSWORD 'test_pass';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'non_member_user') THEN
    CREATE ROLE non_member_user LOGIN PASSWORD 'test_pass';
  END IF;
END;
$$;

-- ============================================================================
-- TEST HELPER: Run as a specific role
-- ============================================================================

-- Helper to run tests as a specific user
-- Usage: SELECT run_as('owner_user', 'SELECT * FROM public.organizations;');
CREATE OR REPLACE FUNCTION run_as(role_name text, query text)
RETURNS SETOF record
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  EXECUTE 'SET ROLE ' || role_name || '; ' || query;
END;
$$;

-- ============================================================================
-- TEST DATA SETUP
-- ============================================================================

-- Insert test organization owned by owner_user
INSERT INTO public.organizations (name, slug, website, description, industry, company_size, headquarters, logo_url, verification_status, created_by)
VALUES (
  'Test Company',
  'test-company',
  'https://test.example.com',
  'A test company',
  'Technology',
  '11-50',
  'San Francisco, CA',
  'https://test.example.com/logo.png',
  'unverified',
  (SELECT id FROM auth.users WHERE email = 'owner@test.com')
) ON CONFLICT (slug) DO NOTHING
RETURNING id;

-- Get the organization ID for tests
DO $$
DECLARE
  v_org_id uuid;
BEGIN
  SELECT id INTO v_org_id FROM public.organizations WHERE slug = 'test-company';
  
  -- Create owner membership
  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (
    v_org_id,
    (SELECT id FROM auth.users WHERE email = 'owner@test.com'),
    'owner', 'active'
  ) ON CONFLICT DO NOTHING;
  
  -- Create recruiter membership
  INSERT INTO public.organization_members (organization_id, user_id, role, status)
  VALUES (
    v_org_id,
    (SELECT id FROM auth.users WHERE email = 'recruiter@test.com'),
    'recruiter', 'active'
  ) ON CONFLICT DO NOTHING;
  
  RAISE NOTICE 'Test org ID: %', v_org_id;
END;
$$;

-- ============================================================================
-- TEST 1: Owner reads their organization
-- ============================================================================

-- Expected: SUCCESS
-- Run as: owner_user
-- SELECT run_as('owner_user', 'SELECT * FROM public.organizations WHERE slug = ''test-company'';');

-- ============================================================================
-- TEST 2: Owner updates permitted company fields
-- ============================================================================

-- Expected: SUCCESS
-- Run as: owner_user
-- SELECT run_as('owner_user', '
--   UPDATE public.organizations 
--   SET description = ''Updated description'', industry = ''AI''
--   WHERE slug = ''test-company''
--   RETURNING description, industry;
-- ');

-- ============================================================================
-- TEST 3: Owner cannot modify created_by
-- ============================================================================

-- Expected: ERROR with P0011 (trigger guard) or privilege denial
-- Run as: owner_user
-- SELECT run_as('owner_user', '
--   UPDATE public.organizations 
--   SET created_by = ''00000000-0000-0000-0000-000000000000''
--   WHERE slug = ''test-company''
-- ');

-- ============================================================================
-- TEST 4: Owner cannot modify verification_status
-- ============================================================================

-- Expected: ERROR with P0010 (trigger guard) or privilege denial
-- Run as: owner_user
-- SELECT run_as('owner_user', '
--   UPDATE public.organizations 
--   SET verification_status = ''verified''
--   WHERE slug = ''test-company''
-- ');

-- ============================================================================
-- TEST 5: Non-member cannot read an organization
-- ============================================================================

-- Expected: 0 rows (RLS denial)
-- Run as: non_member_user
-- SELECT run_as('non_member_user', 'SELECT * FROM public.organizations WHERE slug = ''test-company'';');

-- ============================================================================
-- TEST 6: Non-member cannot update an organization
-- ============================================================================

-- Expected: 0 rows updated (RLS denial)
-- Run as: non_member_user
-- SELECT run_as('non_member_user', '
--   UPDATE public.organizations 
--   SET description = ''Hacked''
--   WHERE slug = ''test-company''
--   RETURNING *;
-- ');

-- ============================================================================
-- TEST 7: Recruiter cannot perform owner-only operations
-- ============================================================================

-- Expected: 0 rows updated (RLS denial - recruiter is not owner)
-- Run as: recruiter_user
-- SELECT run_as('recruiter_user', '
--   UPDATE public.organizations 
--   SET description = ''Recruiter edit''
--   WHERE slug = ''test-company''
--   RETURNING *;
-- ');

-- ============================================================================
-- TEST 8: Membership reads do not cause recursion
-- ============================================================================

-- Expected: SUCCESS, no SQLSTATE 42P17
-- Run as: owner_user
-- SELECT run_as('owner_user', '
--   SELECT * FROM public.organization_members 
--   WHERE organization_id = (SELECT id FROM public.organizations WHERE slug = ''test-company'');
-- ');

-- Run as: recruiter_user
-- SELECT run_as('recruiter_user', '
--   SELECT * FROM public.organization_members 
--   WHERE organization_id = (SELECT id FROM public.organizations WHERE slug = ''test-company'');
-- ');

-- ============================================================================
-- TEST 9: No SQLSTATE 42P17 occurs
-- ============================================================================

-- Run all queries above and verify no "infinite recursion detected in policy for relation organization_members"

-- ============================================================================
-- TEST 10: Organization creation remains atomic
-- ============================================================================

-- Expected: SUCCESS, returns org ID, creates org + owner membership
-- Run as: owner_user (or any authenticated user)
-- SELECT public.create_organization(
--   'New Company',
--   'new-company',
--   'https://new.example.com',
--   'A new company',
--   'Fintech',
--   '1-10',
--   'New York, NY',
--   'https://new.example.com/logo.png'
-- );

-- Verify both rows created:
-- SELECT * FROM public.organizations WHERE slug = 'new-company';
-- SELECT * FROM public.organization_members WHERE organization_id = (SELECT id FROM public.organizations WHERE slug = 'new-company');

-- ============================================================================
-- PRIVILEGE VERIFICATION TESTS
-- ============================================================================

-- Run as superuser to verify privilege configuration:

-- 1. Table-level UPDATE should NOT be granted
SELECT has_table_privilege('authenticated', 'public.organizations', 'UPDATE') AS has_table_update;

-- 2. Column-level UPDATE should be granted for editable columns
SELECT has_column_privilege('authenticated', 'public.organizations', 'name', 'UPDATE') AS can_update_name;
SELECT has_column_privilege('authenticated', 'public.organizations', 'slug', 'UPDATE') AS can_update_slug;
SELECT has_column_privilege('authenticated', 'public.organizations', 'website', 'UPDATE') AS can_update_website;
SELECT has_column_privilege('authenticated', 'public.organizations', 'description', 'UPDATE') AS can_update_description;
SELECT has_column_privilege('authenticated', 'public.organizations', 'logo_url', 'UPDATE') AS can_update_logo_url;
SELECT has_column_privilege('authenticated', 'public.organizations', 'industry', 'UPDATE') AS can_update_industry;
SELECT has_column_privilege('authenticated', 'public.organizations', 'company_size', 'UPDATE') AS can_update_company_size;
SELECT has_column_privilege('authenticated', 'public.organizations', 'headquarters', 'UPDATE') AS can_update_headquarters;

-- 3. Protected columns should NOT have UPDATE
SELECT has_column_privilege('authenticated', 'public.organizations', 'created_by', 'UPDATE') AS can_update_created_by;
SELECT has_column_privilege('authenticated', 'public.organizations', 'verification_status', 'UPDATE') AS can_update_verification;
SELECT has_column_privilege('authenticated', 'public.organizations', 'id', 'UPDATE') AS can_update_id;
SELECT has_column_privilege('authenticated', 'public.organizations', 'created_at', 'UPDATE') AS can_update_created_at;
SELECT has_column_privilege('authenticated', 'public.organizations', 'updated_at', 'UPDATE') AS can_update_updated_at;

-- ============================================================================
-- HELPER FUNCTION TESTS
-- ============================================================================

-- Test is_organization_owner
SELECT public.is_organization_owner((SELECT id FROM public.organizations WHERE slug = 'test-company')) AS owner_is_owner;

-- Test as recruiter
-- SET ROLE recruiter_user;
-- SELECT public.is_organization_owner((SELECT id FROM public.organizations WHERE slug = 'test-company'));
-- RESET ROLE;

-- Test as non-member
-- SET ROLE non_member_user;
-- SELECT public.is_organization_owner((SELECT id FROM public.organizations WHERE slug = 'test-company'));
-- RESET ROLE;

-- ============================================================================
-- CLEANUP (run after tests)
-- ============================================================================

-- DELETE FROM public.organization_members WHERE organization_id = (SELECT id FROM public.organizations WHERE slug = 'test-company');
-- DELETE FROM public.organizations WHERE slug = 'test-company';
-- DROP ROLE IF EXISTS owner_user, recruiter_user, non_member_user;