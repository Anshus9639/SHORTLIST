-- SHORTLIST — Milestone 2: Identity and Onboarding
-- Creates candidate profiles, skills, experience, education, projects,
-- organizations, organization members, and related RLS policies.
-- Atomic organization creation RPC included.
--
-- Apply with Supabase CLI (`supabase db push`) or paste into dashboard SQL editor.

-- ============================================================================
-- CANDIDATE PROFILES
-- ============================================================================

create table if not exists public.candidate_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  headline text,
  summary text,
  location text,
  country text,
  experience_level text not null default 'junior',
  availability text not null default 'available',
  preferred_work_modes text[] not null default '{}',
  preferred_employment_types text[] not null default '{}',
  profile_visibility text not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.candidate_profiles is
  'Candidate technical profile. One row per auth.users record.';
comment on column public.candidate_profiles.headline is
  'Professional headline / tagline.';
comment on column public.candidate_profiles.summary is
  'Extended professional summary.';
comment on column public.candidate_profiles.experience_level is
  'fresher, entry, junior, mid, senior, lead';
comment on column public.candidate_profiles.availability is
  'available, employed_open_to_opportunities, not_available';
comment on column public.candidate_profiles.profile_visibility is
  'private, public';

-- Constraints for candidate profile enums
alter table public.candidate_profiles
  add constraint candidate_profiles_experience_level_check
  check (experience_level in ('fresher','entry','junior','mid','senior','lead'));

alter table public.candidate_profiles
  add constraint candidate_profiles_availability_check
  check (availability in ('available','employed_open_to_opportunities','not_available'));

alter table public.candidate_profiles
  add constraint candidate_profiles_visibility_check
  check (profile_visibility in ('private','public'));

-- updated_at trigger
drop trigger if exists candidate_profiles_set_updated_at on public.candidate_profiles;
create trigger candidate_profiles_set_updated_at
  before update on public.candidate_profiles
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- CANDIDATE SKILLS
-- ============================================================================

create table if not exists public.candidate_skills (
  id uuid primary key default gen_random_uuid(),
  candidate_user_id uuid not null references public.candidate_profiles (user_id) on delete cascade,
  skill_name text not null,
  normalized_name text not null,
  proficiency text,
  years_experience numeric,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

comment on table public.candidate_skills is
  'Candidate technical skills. Self-reported proficiency, not independently verified.';

-- Constraints
alter table public.candidate_skills
  add constraint candidate_skills_proficiency_check
  check (proficiency is null or proficiency in ('beginner','intermediate','advanced','expert'));

alter table public.candidate_skills
  add constraint candidate_skills_years_experience_check
  check (years_experience is null or years_experience >= 0);

alter table public.candidate_skills
  add constraint candidate_skills_skill_name_not_empty
  check (length(trim(skill_name)) > 0);

alter table public.candidate_skills
  add constraint candidate_skills_normalized_name_not_empty
  check (length(trim(normalized_name)) > 0);

-- Unique normalized skill per candidate
create unique index if not exists candidate_skills_candidate_user_id_normalized_name_key
  on public.candidate_skills (candidate_user_id, normalized_name);

-- Index for queries
create index if not exists candidate_skills_candidate_user_id_idx
  on public.candidate_skills (candidate_user_id);

-- ============================================================================
-- CANDIDATE EXPERIENCE
-- ============================================================================

create table if not exists public.candidate_experiences (
  id uuid primary key default gen_random_uuid(),
  candidate_user_id uuid not null references public.candidate_profiles (user_id) on delete cascade,
  company_name text not null,
  job_title text not null,
  description text,
  start_date date not null,
  end_date date,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.candidate_experiences is
  'Candidate work experience records.';

-- Constraints
alter table public.candidate_experiences
  add constraint candidate_experiences_company_name_not_empty
  check (length(trim(company_name)) > 0);

alter table public.candidate_experiences
  add constraint candidate_experiences_job_title_not_empty
  check (length(trim(job_title)) > 0);

alter table public.candidate_experiences
  add constraint candidate_experiences_date_order_check
  check (end_date is null or end_date >= start_date);

alter table public.candidate_experiences
  add constraint candidate_experiences_current_no_end_date
  check (is_current = false or end_date is null);

-- Index
create index if not exists candidate_experiences_candidate_user_id_idx
  on public.candidate_experiences (candidate_user_id);

-- updated_at trigger
drop trigger if exists candidate_experiences_set_updated_at on public.candidate_experiences;
create trigger candidate_experiences_set_updated_at
  before update on public.candidate_experiences
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- CANDIDATE EDUCATION
-- ============================================================================

create table if not exists public.candidate_education (
  id uuid primary key default gen_random_uuid(),
  candidate_user_id uuid not null references public.candidate_profiles (user_id) on delete cascade,
  institution text not null,
  degree text,
  field_of_study text,
  start_date date,
  end_date date,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.candidate_education is
  'Candidate education records.';

-- Constraints
alter table public.candidate_education
  add constraint candidate_education_institution_not_empty
  check (length(trim(institution)) > 0);

alter table public.candidate_education
  add constraint candidate_education_date_order_check
  check (end_date is null or end_date >= start_date);

-- Index
create index if not exists candidate_education_candidate_user_id_idx
  on public.candidate_education (candidate_user_id);

-- updated_at trigger
drop trigger if exists candidate_education_set_updated_at on public.candidate_education;
create trigger candidate_education_set_updated_at
  before update on public.candidate_education
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- CANDIDATE PROJECTS
-- ============================================================================

create table if not exists public.candidate_projects (
  id uuid primary key default gen_random_uuid(),
  candidate_user_id uuid not null references public.candidate_profiles (user_id) on delete cascade,
  title text not null,
  description text,
  technologies text[] not null default '{}',
  github_url text,
  live_url text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.candidate_projects is
  'Candidate project records. Repository contents and deployments not independently verified.';

-- Constraints
alter table public.candidate_projects
  add constraint candidate_projects_title_not_empty
  check (length(trim(title)) > 0);

alter table public.candidate_projects
  add constraint candidate_projects_github_url_check
  check (github_url is null or github_url ~* '^https?://(www\.)?github\.com/');

alter table public.candidate_projects
  add constraint candidate_projects_live_url_check
  check (live_url is null or live_url ~* '^https?://');

-- Index
create index if not exists candidate_projects_candidate_user_id_idx
  on public.candidate_projects (candidate_user_id);

-- updated_at trigger
drop trigger if exists candidate_projects_set_updated_at on public.candidate_projects;
create trigger candidate_projects_set_updated_at
  before update on public.candidate_projects
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- ORGANIZATIONS
-- ============================================================================

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  website text,
  description text,
  logo_url text,
  industry text,
  company_size text,
  headquarters text,
  verification_status text not null default 'unverified',
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.organizations is
  'Organization / company profiles. Verification status controlled by platform.';

-- Constraints
alter table public.organizations
  add constraint organizations_name_not_empty
  check (length(trim(name)) > 0);

alter table public.organizations
  add constraint organizations_slug_not_empty
  check (length(trim(slug)) > 0);

alter table public.organizations
  add constraint organizations_website_check
  check (website is null or website ~* '^https?://');

alter table public.organizations
  add constraint organizations_company_size_check
  check (company_size is null or company_size in ('1-10','11-50','51-200','201-500','501-1000','1000+'));

alter table public.organizations
  add constraint organizations_verification_status_check
  check (verification_status in ('unverified','pending','verified','rejected'));

-- Unique slug (case-insensitive)
create unique index if not exists organizations_slug_key
  on public.organizations (lower(slug));

-- Index
create index if not exists organizations_created_by_idx
  on public.organizations (created_by);

-- updated_at trigger
drop trigger if exists organizations_set_updated_at on public.organizations;
create trigger organizations_set_updated_at
  before update on public.organizations
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- ORGANIZATION MEMBERS
-- ============================================================================

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'recruiter',
  status text not null default 'active',
  created_at timestamptz not null default now()
);

comment on table public.organization_members is
  'Organization membership. Roles: owner, recruiter, hiring_manager.';

-- Constraints
alter table public.organization_members
  add constraint organization_members_role_check
  check (role in ('owner','recruiter','hiring_manager'));

alter table public.organization_members
  add constraint organization_members_status_check
  check (status in ('active','invited','suspended'));

-- One membership per user per organization
create unique index if not exists organization_members_organization_id_user_id_key
  on public.organization_members (organization_id, user_id);

-- Indexes
create index if not exists organization_members_user_id_idx
  on public.organization_members (user_id);

create index if not exists organization_members_organization_id_idx
  on public.organization_members (organization_id);

-- ============================================================================
-- HELPER FUNCTION: Check if user is organization owner
-- Created BEFORE policies that reference it to avoid "function does not exist" error
-- SECURITY DEFINER avoids RLS recursion when called from policies
-- ============================================================================

create or replace function public.is_organization_owner(p_organization_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    return false;
  end if;
  
  return exists (
    select 1 from public.organization_members
    where organization_id = p_organization_id
      and user_id = v_user_id
      and role = 'owner'
      and status = 'active'
  );
end;
$$;

revoke all on function public.is_organization_owner(uuid) from public, anon;
grant execute on function public.is_organization_owner(uuid) to authenticated;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all new tables
alter table public.candidate_profiles enable row level security;
alter table public.candidate_skills enable row level security;
alter table public.candidate_experiences enable row level security;
alter table public.candidate_education enable row level security;
alter table public.candidate_projects enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;

-- Revoke default privileges
revoke all on table public.candidate_profiles from anon, authenticated;
revoke all on table public.candidate_skills from anon, authenticated;
revoke all on table public.candidate_experiences from anon, authenticated;
revoke all on table public.candidate_education from anon, authenticated;
revoke all on table public.candidate_projects from anon, authenticated;
revoke all on table public.organizations from anon, authenticated;
revoke all on table public.organization_members from anon, authenticated;

-- ============================================================================
-- CANDIDATE POLICIES
-- ============================================================================

-- Candidate profiles: users can only access their own
grant select, insert, update, delete on table public.candidate_profiles to authenticated;

drop policy if exists candidate_profiles_select_own on public.candidate_profiles;
create policy candidate_profiles_select_own
  on public.candidate_profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists candidate_profiles_insert_own on public.candidate_profiles;
create policy candidate_profiles_insert_own
  on public.candidate_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists candidate_profiles_update_own on public.candidate_profiles;
create policy candidate_profiles_update_own
  on public.candidate_profiles
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists candidate_profiles_delete_own on public.candidate_profiles;
create policy candidate_profiles_delete_own
  on public.candidate_profiles
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Candidate skills: users can only access their own candidate's skills
grant select, insert, update, delete on table public.candidate_skills to authenticated;

drop policy if exists candidate_skills_select_own on public.candidate_skills;
create policy candidate_skills_select_own
  on public.candidate_skills
  for select
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_skills_insert_own on public.candidate_skills;
create policy candidate_skills_insert_own
  on public.candidate_skills
  for insert
  to authenticated
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_skills_update_own on public.candidate_skills;
create policy candidate_skills_update_own
  on public.candidate_skills
  for update
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  )
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_skills_delete_own on public.candidate_skills;
create policy candidate_skills_delete_own
  on public.candidate_skills
  for delete
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

-- Candidate experiences: users can only access their own
grant select, insert, update, delete on table public.candidate_experiences to authenticated;

drop policy if exists candidate_experiences_select_own on public.candidate_experiences;
create policy candidate_experiences_select_own
  on public.candidate_experiences
  for select
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_experiences_insert_own on public.candidate_experiences;
create policy candidate_experiences_insert_own
  on public.candidate_experiences
  for insert
  to authenticated
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_experiences_update_own on public.candidate_experiences;
create policy candidate_experiences_update_own
  on public.candidate_experiences
  for update
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  )
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_experiences_delete_own on public.candidate_experiences;
create policy candidate_experiences_delete_own
  on public.candidate_experiences
  for delete
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

-- Candidate education: users can only access their own
grant select, insert, update, delete on table public.candidate_education to authenticated;

drop policy if exists candidate_education_select_own on public.candidate_education;
create policy candidate_education_select_own
  on public.candidate_education
  for select
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_education_insert_own on public.candidate_education;
create policy candidate_education_insert_own
  on public.candidate_education
  for insert
  to authenticated
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_education_update_own on public.candidate_education;
create policy candidate_education_update_own
  on public.candidate_education
  for update
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  )
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_education_delete_own on public.candidate_education;
create policy candidate_education_delete_own
  on public.candidate_education
  for delete
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

-- Candidate projects: users can only access their own
grant select, insert, update, delete on table public.candidate_projects to authenticated;

drop policy if exists candidate_projects_select_own on public.candidate_projects;
create policy candidate_projects_select_own
  on public.candidate_projects
  for select
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_projects_insert_own on public.candidate_projects;
create policy candidate_projects_insert_own
  on public.candidate_projects
  for insert
  to authenticated
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_projects_update_own on public.candidate_projects;
create policy candidate_projects_update_own
  on public.candidate_projects
  for update
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  )
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists candidate_projects_delete_own on public.candidate_projects;
create policy candidate_projects_delete_own
  on public.candidate_projects
  for delete
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- ORGANIZATION POLICIES
-- ============================================================================

-- Organizations: members can read, owners can update permitted columns only
grant select on table public.organizations to authenticated;
grant update (
  name, slug, website, description, logo_url, industry, company_size, headquarters
) on table public.organizations to authenticated;

-- Explicitly revoke table-level UPDATE to prevent access to protected columns
revoke update on table public.organizations from authenticated;

drop policy if exists organizations_select_member on public.organizations;
create policy organizations_select_member
  on public.organizations
  for select
  to authenticated
  using (
    id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid()) and status = 'active'
    )
  );

-- Only owners can update, and they cannot change verification_status, created_by
drop policy if exists organizations_update_owner on public.organizations;
create policy organizations_update_owner
  on public.organizations
  for update
  to authenticated
  using (
    id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid()) and role = 'owner' and status = 'active'
    )
  )
  with check (
    id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid()) and role = 'owner' and status = 'active'
    )
  );

-- ============================================================================
-- ORGANIZATION MEMBERS POLICIES
-- ============================================================================

-- Users can read their own memberships
grant select on table public.organization_members to authenticated;

drop policy if exists organization_members_select_own on public.organization_members;
create policy organization_members_select_own
  on public.organization_members
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Organization owners can read all memberships in their organization
-- Uses SECURITY DEFINER helper to avoid RLS recursion
drop policy if exists organization_members_select_owner on public.organization_members;
create policy organization_members_select_owner
  on public.organization_members
  for select
  to authenticated
  using (public.is_organization_owner(organization_id));

-- No insert/update/delete from client - only through protected RPC
-- (Owners can manage members through server-side actions only)

-- ============================================================================
-- DEFENSE IN DEPTH: Protected column trigger
-- ============================================================================
-- Prevents updates to verification_status and created_by even if RLS policy is bypassed
-- (e.g., via service role or future privilege changes)

create or replace function public.prevent_org_protected_column_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.verification_status is distinct from new.verification_status then
    raise exception 'verification_status cannot be modified directly' using errcode = 'P0010';
  end if;
  if old.created_by is distinct from new.created_by then
    raise exception 'created_by cannot be modified' using errcode = 'P0011';
  end if;
  return new;
end;
$$;

drop trigger if exists org_protected_columns_guard on public.organizations;
create trigger org_protected_columns_guard
  before update on public.organizations
  for each row
  execute function public.prevent_org_protected_column_update();

revoke all on function public.prevent_org_protected_column_update() from public, anon;

-- ============================================================================
-- ATOMIC ORGANIZATION CREATION RPC
-- ============================================================================

create or replace function public.create_organization(
  p_name text,
  p_slug text,
  p_website text default null,
  p_description text default null,
  p_industry text default null,
  p_company_size text default null,
  p_headquarters text default null,
  p_logo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_org_id uuid;
  v_normalized_slug text;
begin
  -- 1. Get authenticated user
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthenticated' using errcode = 'P0001';
  end if;

  -- 2. Validate required fields
  if p_name is null or length(trim(p_name)) = 0 then
    raise exception 'Organization name is required' using errcode = 'P0002';
  end if;
  if p_slug is null or length(trim(p_slug)) = 0 then
    raise exception 'Organization slug is required' using errcode = 'P0003';
  end if;

  -- 3. Normalize slug
  v_normalized_slug := lower(regexp_replace(trim(p_slug), '[^a-z0-9-]+', '', 'g'));
  if v_normalized_slug = '' then
    raise exception 'Invalid slug format' using errcode = 'P0004';
  end if;

  -- 4. Validate website if provided
  if p_website is not null and length(trim(p_website)) > 0 then
    if not trim(p_website) ~* '^https?://' then
      raise exception 'Website must be a valid URL' using errcode = 'P0005';
    end if;
  end if;

  -- 5. Validate company_size if provided
  if p_company_size is not null and length(trim(p_company_size)) > 0 then
    if p_company_size not in ('1-10','11-50','51-200','201-500','501-1000','1000+') then
      raise exception 'Invalid company size' using errcode = 'P0006';
    end if;
  end if;

  -- 6. Create organization and membership atomically
  insert into public.organizations (name, slug, website, description, industry, company_size, headquarters, logo_url, verification_status, created_by)
  values (
    trim(p_name),
    v_normalized_slug,
    nullif(trim(p_website), ''),
    nullif(trim(p_description), ''),
    nullif(trim(p_industry), ''),
    nullif(trim(p_company_size), ''),
    nullif(trim(p_headquarters), ''),
    nullif(trim(p_logo_url), ''),
    'unverified',
    v_user_id
  )
  returning id into v_org_id;

  insert into public.organization_members (organization_id, user_id, role, status)
  values (v_org_id, v_user_id, 'owner', 'active');

  return v_org_id;
end;
$$;

revoke all on function public.create_organization(text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.create_organization(text,text,text,text,text,text,text,text) to authenticated;

-- ============================================================================
-- PRIVILEGE VERIFICATION CHECKS
-- These assertions verify the intended privilege configuration.
-- Run manually in SQL editor after migration to confirm.
-- ============================================================================

-- DO $$
-- BEGIN
--   -- Table-level UPDATE should NOT be granted
--   IF has_table_privilege('authenticated', 'public.organizations', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated should not have table-level UPDATE on organizations';
--   END IF;
--
--   -- Column-level UPDATE should be granted for editable columns
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'name', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.name';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'slug', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.slug';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'website', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.website';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'description', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.description';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'logo_url', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.logo_url';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'industry', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.industry';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'company_size', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.company_size';
--   END IF;
--   IF NOT has_column_privilege('authenticated', 'public.organizations', 'headquarters', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated missing UPDATE on organizations.headquarters';
--   END IF;
--
--   -- Protected columns should NOT have UPDATE
--   IF has_column_privilege('authenticated', 'public.organizations', 'created_by', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated should not have UPDATE on organizations.created_by';
--   END IF;
--   IF has_column_privilege('authenticated', 'public.organizations', 'verification_status', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated should not have UPDATE on organizations.verification_status';
--   END IF;
--   IF has_column_privilege('authenticated', 'public.organizations', 'id', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated should not have UPDATE on organizations.id';
--   END IF;
--   IF has_column_privilege('authenticated', 'public.organizations', 'created_at', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated should not have UPDATE on organizations.created_at';
--   END IF;
--   IF has_column_privilege('authenticated', 'public.organizations', 'updated_at', 'UPDATE') THEN
--     RAISE EXCEPTION 'authenticated should not have UPDATE on organizations.updated_at';
--   END IF;
--
--   RAISE NOTICE 'All privilege checks passed';
-- END;
-- $$;