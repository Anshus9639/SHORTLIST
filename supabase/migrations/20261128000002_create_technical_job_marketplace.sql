-- SHORTLIST — Milestone 3: Technical Job Marketplace
-- Creates job categories, jobs, job skills, saved jobs, and related RLS policies.
-- Atomic job lifecycle RPCs included.
--
-- Apply with Supabase CLI (`supabase db push`) or paste into dashboard SQL editor.

-- ============================================================================
-- JOB CATEGORIES
-- ============================================================================

create table if not exists public.job_categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.job_categories (id) on delete set null,
  name text not null,
  slug text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.job_categories is
  'Hierarchical technical job categories.';

comment on column public.job_categories.parent_id is
  'Parent category for hierarchical organization.';

comment on column public.job_categories.slug is
  'Unique slug for URL routing.';

-- Constraints
alter table public.job_categories
  add constraint job_categories_name_not_empty
  check (length(trim(name)) > 0);

alter table public.job_categories
  add constraint job_categories_slug_not_empty
  check (length(trim(slug)) > 0);

alter table public.job_categories
  add constraint job_categories_no_self_parent
  check (parent_id is distinct from id);

-- Unique slug (case-insensitive)
create unique index if not exists job_categories_slug_key
  on public.job_categories (lower(slug));

-- Index for hierarchical queries
create index if not exists job_categories_parent_id_idx
  on public.job_categories (parent_id);

create index if not exists job_categories_is_active_idx
  on public.job_categories (is_active);

-- updated_at trigger
drop trigger if exists job_categories_set_updated_at on public.job_categories;
create trigger job_categories_set_updated_at
  before update on public.job_categories
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- JOBS
-- ============================================================================

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  created_by uuid not null references auth.users (id),
  category_id uuid not null references public.job_categories (id),
  title text not null,
  slug text not null,
  summary text,
  description text not null,
  responsibilities text[] not null default '{}',
  qualifications text[] not null default '{}',
  employment_type text not null,
  workplace_type text not null,
  experience_level text not null,
  min_experience_years numeric,
  max_experience_years numeric,
  location_city text,
  location_region text,
  country_code text,
  remote_scope text,
  eligible_country_codes text[] not null default '{}',
  compensation_min numeric,
  compensation_max numeric,
  compensation_currency text,
  compensation_period text,
  show_compensation boolean not null default true,
  openings integer not null default 1,
  application_deadline date,
  status text not null default 'draft',
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.jobs is
  'Technical job listings.';

comment on column public.jobs.employment_type is
  'full_time, part_time, contract, internship, freelance';

comment on column public.jobs.workplace_type is
  'remote, hybrid, onsite';

comment on column public.jobs.experience_level is
  'fresher, entry, junior, mid, senior, lead';

comment on column public.jobs.remote_scope is
  'location_specific, country, selected_countries, worldwide';

comment on column public.jobs.compensation_period is
  'hourly, weekly, monthly, yearly, fixed_contract';

comment on column public.jobs.status is
  'draft, published, paused, closed, archived';

-- Constraints
alter table public.jobs
  add constraint jobs_title_not_empty
  check (length(trim(title)) > 0);

alter table public.jobs
  add constraint jobs_description_not_empty
  check (length(trim(description)) > 0);

alter table public.jobs
  add constraint jobs_slug_not_empty
  check (length(trim(slug)) > 0);

alter table public.jobs
  add constraint jobs_employment_type_check
  check (employment_type in ('full_time','part_time','contract','internship','freelance'));

alter table public.jobs
  add constraint jobs_workplace_type_check
  check (workplace_type in ('remote','hybrid','onsite'));

alter table public.jobs
  add constraint jobs_experience_level_check
  check (experience_level in ('fresher','entry','junior','mid','senior','lead'));

alter table public.jobs
  add constraint jobs_remote_scope_check
  check (remote_scope in ('location_specific','country','selected_countries','worldwide'));

alter table public.jobs
  add constraint jobs_compensation_period_check
  check (compensation_period in ('hourly','weekly','monthly','yearly','fixed_contract'));

alter table public.jobs
  add constraint jobs_status_check
  check (status in ('draft','published','paused','closed','archived'));

alter table public.jobs
  add constraint jobs_compensation_non_negative
  check (compensation_min is null or compensation_min >= 0);

alter table public.jobs
  add constraint jobs_compensation_max_ge_min
  check (compensation_max is null or compensation_min is null or compensation_max >= compensation_min);

alter table public.jobs
  add constraint jobs_experience_non_negative
  check (min_experience_years is null or min_experience_years >= 0);

alter table public.jobs
  add constraint jobs_max_experience_ge_min
  check (max_experience_years is null or min_experience_years is null or max_experience_years >= min_experience_years);

alter table public.jobs
  add constraint jobs_openings_positive
  check (openings > 0);

alter table public.jobs
  add constraint jobs_currency_format_check
  check (compensation_currency is null or compensation_currency ~ '^[A-Z]{3}$');

alter table public.jobs
  add constraint jobs_country_code_check
  check (country_code is null or country_code ~ '^[A-Z]{2}$');

alter table public.jobs
  add constraint jobs_remote_scope_selected_check
  check (remote_scope is null or remote_scope <> 'selected_countries' or cardinality(eligible_country_codes) > 0);

alter table public.jobs
  add constraint jobs_deadline_not_past_when_publishing
  check (
    application_deadline is null or
    status <> 'published' or
    application_deadline >= current_date
  );

-- Unique slug (case-insensitive)
create unique index if not exists jobs_slug_key
  on public.jobs (lower(slug));

-- Indexes for common queries
create index if not exists jobs_organization_id_idx
  on public.jobs (organization_id);

create index if not exists jobs_category_id_idx
  on public.jobs (category_id);

create index if not exists jobs_status_idx
  on public.jobs (status);

create index if not exists jobs_published_at_idx
  on public.jobs (published_at desc);

create index if not exists jobs_application_deadline_idx
  on public.jobs (application_deadline);

create index if not exists jobs_created_by_idx
  on public.jobs (created_by);

create index if not exists jobs_category_status_idx
  on public.jobs (category_id, status);

create index if not exists jobs_organization_status_idx
  on public.jobs (organization_id, status);

-- Search vector for full-text search
alter table public.jobs
  add column if not exists search_vector tsvector
  generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(array_to_string(responsibilities, ' '), '')), 'D') ||
    setweight(to_tsvector('english', coalesce(array_to_string(qualifications, ' '), '')), 'D')
  ) stored;

create index if not exists jobs_search_vector_idx
  on public.jobs using gin (search_vector);

-- updated_at trigger
drop trigger if exists jobs_set_updated_at on public.jobs;
create trigger jobs_set_updated_at
  before update on public.jobs
  for each row
  execute function public.set_updated_at();

-- created_by is immutable: any active owner/recruiter may edit a job, but the
-- original author must never be reassigned by a client update.
create or replace function public.prevent_job_created_by_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.created_by is distinct from new.created_by then
    raise exception 'created_by cannot be modified' using errcode = 'P0013';
  end if;
  return new;
end;
$$;

drop trigger if exists jobs_protected_columns_guard on public.jobs;
create trigger jobs_protected_columns_guard
  before update on public.jobs
  for each row
  execute function public.prevent_job_created_by_update();

revoke all on function public.prevent_job_created_by_update() from public, anon;

-- ============================================================================
-- JOB SKILLS
-- ============================================================================

create table if not exists public.job_skills (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  skill_name text not null,
  normalized_name text not null,
  requirement_type text not null,
  created_at timestamptz not null default now()
);

comment on table public.job_skills is
  'Required and preferred skills for a job listing.';

-- Constraints
alter table public.job_skills
  add constraint job_skills_requirement_type_check
  check (requirement_type in ('required','preferred'));

alter table public.job_skills
  add constraint job_skills_skill_name_not_empty
  check (length(trim(skill_name)) > 0);

alter table public.job_skills
  add constraint job_skills_normalized_name_not_empty
  check (length(trim(normalized_name)) > 0);

-- Unique normalized skill per job
create unique index if not exists job_skills_job_id_normalized_name_key
  on public.job_skills (job_id, normalized_name);

-- Index for queries
create index if not exists job_skills_job_id_idx
  on public.job_skills (job_id);

create index if not exists job_skills_normalized_name_idx
  on public.job_skills (normalized_name);

-- ============================================================================
-- SAVED JOBS
-- ============================================================================

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  candidate_user_id uuid not null references public.candidate_profiles (user_id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.saved_jobs is
  'Jobs saved by candidates for later review.';

-- One saved job per candidate per job
create unique index if not exists saved_jobs_candidate_user_id_job_id_key
  on public.saved_jobs (candidate_user_id, job_id);

-- Indexes
create index if not exists saved_jobs_candidate_user_id_idx
  on public.saved_jobs (candidate_user_id);

create index if not exists saved_jobs_job_id_idx
  on public.saved_jobs (job_id);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all new tables
alter table public.job_categories enable row level security;
alter table public.jobs enable row level security;
alter table public.job_skills enable row level security;
alter table public.saved_jobs enable row level security;

-- Revoke default privileges
revoke all on table public.job_categories from anon, authenticated;
revoke all on table public.jobs from anon, authenticated;
revoke all on table public.job_skills from anon, authenticated;
revoke all on table public.saved_jobs from anon, authenticated;

-- ============================================================================
-- JOB CATEGORIES POLICIES
-- ============================================================================

-- Public read access to active categories
grant select on table public.job_categories to anon, authenticated;

drop policy if exists job_categories_select_active on public.job_categories;
create policy job_categories_select_active
  on public.job_categories
  for select
  to anon, authenticated
  using (is_active = true);

-- No direct client modifications to taxonomy
-- Only trusted admin operations should modify categories

-- ============================================================================
-- JOBS POLICIES
-- ============================================================================

-- Public users can read published jobs (not expired)
grant select on table public.jobs to anon, authenticated;

drop policy if exists jobs_select_published on public.jobs;
create policy jobs_select_published
  on public.jobs
  for select
  to anon, authenticated
  using (
    status = 'published'
    and (application_deadline is null or application_deadline >= current_date)
  );

-- Organization members can read their organization's jobs (all statuses)
grant select on table public.jobs to authenticated;

drop policy if exists jobs_select_org_member on public.jobs;
create policy jobs_select_org_member
  on public.jobs
  for select
  to authenticated
  using (
    organization_id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid()) and status = 'active'
    )
  );

-- Organization owners and recruiters can create jobs
grant insert on table public.jobs to authenticated;

drop policy if exists jobs_insert_owner_recruiter on public.jobs;
create policy jobs_insert_owner_recruiter
  on public.jobs
  for insert
  to authenticated
  with check (
    created_by = (select auth.uid())
    and organization_id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid())
        and role in ('owner','recruiter')
        and status = 'active'
    )
  );

-- Organization owners and recruiters can update their organization's jobs
grant update on table public.jobs to authenticated;

drop policy if exists jobs_update_owner_recruiter on public.jobs;
create policy jobs_update_owner_recruiter
  on public.jobs
  for update
  to authenticated
  using (
    organization_id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid())
        and role in ('owner','recruiter')
        and status = 'active'
    )
  )
  with check (
    organization_id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid())
        and role in ('owner','recruiter')
        and status = 'active'
    )
  );

-- `created_by` immutability is enforced by the jobs_protected_columns_guard
-- trigger above, so any owner/recruiter in the organization can maintain a job
-- regardless of who created it.

-- No direct status updates through policies - use lifecycle RPCs
-- Organizations can delete their own jobs (owners only)
grant delete on table public.jobs to authenticated;

drop policy if exists jobs_delete_owner on public.jobs;
create policy jobs_delete_owner
  on public.jobs
  for delete
  to authenticated
  using (
    organization_id in (
      select organization_id from public.organization_members
      where user_id = (select auth.uid())
        and role = 'owner'
        and status = 'active'
    )
  );

-- ============================================================================
-- JOB SKILLS POLICIES
-- ============================================================================

-- Public read access to skills for published jobs
grant select on table public.job_skills to anon, authenticated;

drop policy if exists job_skills_select_published on public.job_skills;
create policy job_skills_select_published
  on public.job_skills
  for select
  to anon, authenticated
  using (
    job_id in (
      select id from public.jobs
      where status = 'published'
        and (application_deadline is null or application_deadline >= current_date)
    )
  );

-- Organization members can read skills for their organization's jobs
grant select on table public.job_skills to authenticated;

drop policy if exists job_skills_select_org_member on public.job_skills;
create policy job_skills_select_org_member
  on public.job_skills
  for select
  to authenticated
  using (
    job_id in (
      select id from public.jobs
      where organization_id in (
        select organization_id from public.organization_members
        where user_id = (select auth.uid()) and status = 'active'
      )
    )
  );

-- Organization owners and recruiters can manage job skills
grant insert, update, delete on table public.job_skills to authenticated;

drop policy if exists job_skills_insert_owner_recruiter on public.job_skills;
create policy job_skills_insert_owner_recruiter
  on public.job_skills
  for insert
  to authenticated
  with check (
    job_id in (
      select id from public.jobs
      where organization_id in (
        select organization_id from public.organization_members
        where user_id = (select auth.uid())
          and role in ('owner','recruiter')
          and status = 'active'
      )
    )
  );

drop policy if exists job_skills_update_owner_recruiter on public.job_skills;
create policy job_skills_update_owner_recruiter
  on public.job_skills
  for update
  to authenticated
  using (
    job_id in (
      select id from public.jobs
      where organization_id in (
        select organization_id from public.organization_members
        where user_id = (select auth.uid())
          and role in ('owner','recruiter')
          and status = 'active'
      )
    )
  )
  with check (
    job_id in (
      select id from public.jobs
      where organization_id in (
        select organization_id from public.organization_members
        where user_id = (select auth.uid())
          and role in ('owner','recruiter')
          and status = 'active'
      )
    )
  );

drop policy if exists job_skills_delete_owner_recruiter on public.job_skills;
create policy job_skills_delete_owner_recruiter
  on public.job_skills
  for delete
  to authenticated
  using (
    job_id in (
      select id from public.jobs
      where organization_id in (
        select organization_id from public.organization_members
        where user_id = (select auth.uid())
          and role in ('owner','recruiter')
          and status = 'active'
      )
    )
  );

-- ============================================================================
-- SAVED JOBS POLICIES
-- ============================================================================

-- Candidates can manage their own saved jobs
grant select, insert, delete on table public.saved_jobs to authenticated;

drop policy if exists saved_jobs_select_own on public.saved_jobs;
create policy saved_jobs_select_own
  on public.saved_jobs
  for select
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

drop policy if exists saved_jobs_insert_own on public.saved_jobs;
create policy saved_jobs_insert_own
  on public.saved_jobs
  for insert
  to authenticated
  with check (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
    and job_id in (
      select id from public.jobs
      where status = 'published'
        and (application_deadline is null or application_deadline >= current_date)
    )
  );

drop policy if exists saved_jobs_delete_own on public.saved_jobs;
create policy saved_jobs_delete_own
  on public.saved_jobs
  for delete
  to authenticated
  using (
    candidate_user_id in (
      select user_id from public.candidate_profiles where user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- PUBLIC ORGANIZATION ACCESS (for company directory and profiles)
-- ============================================================================

-- Public read access to organizations with published jobs.
-- Anonymous visitors only get the public profile columns: `created_by` stays
-- private so company pages can never leak the owning user's id.
revoke select on table public.organizations from anon;
grant select (
  id,
  name,
  slug,
  website,
  description,
  logo_url,
  industry,
  company_size,
  headquarters,
  verification_status,
  created_at,
  updated_at
) on table public.organizations to anon;

drop policy if exists organizations_select_public on public.organizations;
create policy organizations_select_public
  on public.organizations
  for select
  to anon, authenticated
  using (
    id in (
      select distinct organization_id from public.jobs
      where status = 'published'
        and (application_deadline is null or application_deadline >= current_date)
    )
  );

-- ============================================================================
-- JOB LIFECYCLE RPC FUNCTIONS
-- ============================================================================

-- Publish a job (draft -> published)
create or replace function public.publish_job(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_job record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthenticated' using errcode = 'P0001';
  end if;

  -- Get the job
  select * into v_job
  from public.jobs
  where id = p_job_id;

  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  -- Verify ownership/permission
  if not exists (
    select 1 from public.organization_members
    where organization_id = v_job.organization_id
      and user_id = v_user_id
      and role in ('owner','recruiter')
      and status = 'active'
  ) then
    raise exception 'Unauthorized' using errcode = 'P0003';
  end if;

  -- Verify current state
  if v_job.status <> 'draft' then
    raise exception 'Only draft jobs can be published' using errcode = 'P0004';
  end if;

  -- Validate required fields for publication
  if v_job.title is null or length(trim(v_job.title)) = 0 then
    raise exception 'Job title is required' using errcode = 'P0005';
  end if;
  if v_job.description is null or length(trim(v_job.description)) = 0 then
    raise exception 'Job description is required' using errcode = 'P0006';
  end if;
  if v_job.category_id is null then
    raise exception 'Job category is required' using errcode = 'P0007';
  end if;
  if v_job.employment_type is null then
    raise exception 'Employment type is required' using errcode = 'P0008';
  end if;
  if v_job.workplace_type is null then
    raise exception 'Workplace type is required' using errcode = 'P0009';
  end if;
  if v_job.experience_level is null then
    raise exception 'Experience level is required' using errcode = 'P0010';
  end if;
  if v_job.slug is null or length(trim(v_job.slug)) = 0 then
    raise exception 'Job slug is required' using errcode = 'P0011';
  end if;
  if v_job.application_deadline is not null and v_job.application_deadline < current_date then
    raise exception 'Application deadline cannot be in the past' using errcode = 'P0012';
  end if;

  -- Update to published
  update public.jobs
  set
    status = 'published',
    published_at = now(),
    updated_at = now()
  where id = p_job_id;
end;
$$;

revoke all on function public.publish_job(uuid) from public, anon;
grant execute on function public.publish_job(uuid) to authenticated;

-- Pause a published job
create or replace function public.pause_job(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_job record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthenticated' using errcode = 'P0001';
  end if;

  select * into v_job
  from public.jobs
  where id = p_job_id;

  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.organization_members
    where organization_id = v_job.organization_id
      and user_id = v_user_id
      and role in ('owner','recruiter')
      and status = 'active'
  ) then
    raise exception 'Unauthorized' using errcode = 'P0003';
  end if;

  if v_job.status <> 'published' then
    raise exception 'Only published jobs can be paused' using errcode = 'P0013';
  end if;

  update public.jobs
  set
    status = 'paused',
    updated_at = now()
  where id = p_job_id;
end;
$$;

revoke all on function public.pause_job(uuid) from public, anon;
grant execute on function public.pause_job(uuid) to authenticated;

-- Close a job (hiring complete)
create or replace function public.close_job(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_job record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthenticated' using errcode = 'P0001';
  end if;

  select * into v_job
  from public.jobs
  where id = p_job_id;

  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.organization_members
    where organization_id = v_job.organization_id
      and user_id = v_user_id
      and role in ('owner','recruiter')
      and status = 'active'
  ) then
    raise exception 'Unauthorized' using errcode = 'P0003';
  end if;

  if v_job.status not in ('published','paused') then
    raise exception 'Only published or paused jobs can be closed' using errcode = 'P0014';
  end if;

  update public.jobs
  set
    status = 'closed',
    closed_at = now(),
    updated_at = now()
  where id = p_job_id;
end;
$$;

revoke all on function public.close_job(uuid) from public, anon;
grant execute on function public.close_job(uuid) to authenticated;

-- Archive a closed job
create or replace function public.archive_job(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_job record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthenticated' using errcode = 'P0001';
  end if;

  select * into v_job
  from public.jobs
  where id = p_job_id;

  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.organization_members
    where organization_id = v_job.organization_id
      and user_id = v_user_id
      and role in ('owner','recruiter')
      and status = 'active'
  ) then
    raise exception 'Unauthorized' using errcode = 'P0003';
  end if;

  if v_job.status <> 'closed' then
    raise exception 'Only closed jobs can be archived' using errcode = 'P0015';
  end if;

  update public.jobs
  set
    status = 'archived',
    updated_at = now()
  where id = p_job_id;
end;
$$;

revoke all on function public.archive_job(uuid) from public, anon;
grant execute on function public.archive_job(uuid) to authenticated;

-- Reopen a paused job (paused -> published)
create or replace function public.reopen_job(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_job record;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthenticated' using errcode = 'P0001';
  end if;

  select * into v_job
  from public.jobs
  where id = p_job_id;

  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.organization_members
    where organization_id = v_job.organization_id
      and user_id = v_user_id
      and role in ('owner','recruiter')
      and status = 'active'
  ) then
    raise exception 'Unauthorized' using errcode = 'P0003';
  end if;

  if v_job.status <> 'paused' then
    raise exception 'Only paused jobs can be reopened' using errcode = 'P0016';
  end if;

  -- Re-validate required fields
  if v_job.application_deadline is not null and v_job.application_deadline < current_date then
    raise exception 'Application deadline has passed' using errcode = 'P0012';
  end if;

  update public.jobs
  set
    status = 'published',
    updated_at = now()
  where id = p_job_id;
end;
$$;

revoke all on function public.reopen_job(uuid) from public, anon;
grant execute on function public.reopen_job(uuid) to authenticated;

-- Helper: Check if user can manage organization jobs
create or replace function public.can_manage_organization_jobs(p_organization_id uuid)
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
      and role in ('owner','recruiter')
      and status = 'active'
  );
end;
$$;

revoke all on function public.can_manage_organization_jobs(uuid) from public, anon;
grant execute on function public.can_manage_organization_jobs(uuid) to authenticated;

-- ============================================================================
-- JOB CATEGORY SEED DATA
-- ============================================================================

-- Parent categories
insert into public.job_categories (id, name, slug, description, sort_order, is_active) values
  ('11111111-1111-1111-1111-111111111111', 'Software Engineering', 'software-engineering', 'Frontend, backend, full-stack, mobile, and architecture roles', 1, true),
  ('22222222-2222-2222-2222-222222222222', 'AI & Machine Learning', 'ai-machine-learning', 'AI engineering, ML research, LLM engineering, MLOps, and research', 2, true),
  ('33333333-3333-3333-3333-333333333333', 'Data Engineering & Analytics', 'data-engineering-analytics', 'Data engineering, data science, analytics, and platform engineering', 3, true),
  ('44444444-4444-4444-4444-444444444444', 'Cloud & DevOps', 'cloud-devops', 'Cloud engineering, DevOps, SRE, platform, and infrastructure', 4, true),
  ('55555555-5555-5555-5555-555555555555', 'Cybersecurity', 'cybersecurity', 'Security engineering, AppSec, cloud security, and DevSecOps', 5, true),
  ('66666666-6666-6666-6666-666666666666', 'Emerging Technology', 'emerging-technology', 'Robotics, embedded, blockchain, AR/VR, and autonomous systems', 6, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Software Engineering children
insert into public.job_categories (id, parent_id, name, slug, description, sort_order, is_active) values
  ('11111111-1111-1111-1111-111111111112', '11111111-1111-1111-1111-111111111111', 'Frontend Development', 'frontend-development', 'React, Vue, Angular, and frontend architecture', 1, true),
  ('11111111-1111-1111-1111-111111111113', '11111111-1111-1111-1111-111111111111', 'Backend Development', 'backend-development', 'API design, databases, and server-side architecture', 2, true),
  ('11111111-1111-1111-1111-111111111114', '11111111-1111-1111-1111-111111111111', 'Full Stack Development', 'full-stack-development', 'End-to-end product development', 3, true),
  ('11111111-1111-1111-1111-111111111115', '11111111-1111-1111-1111-111111111111', 'Mobile Development', 'mobile-development', 'Cross-platform and native mobile applications', 4, true),
  ('11111111-1111-1111-1111-111111111116', '11111111-1111-1111-1111-111111111111', 'Android Development', 'android-development', 'Kotlin, Jetpack Compose, and Android platform', 5, true),
  ('11111111-1111-1111-1111-111111111117', '11111111-1111-1111-1111-111111111111', 'iOS Development', 'ios-development', 'Swift, SwiftUI, and Apple platform development', 6, true),
  ('11111111-1111-1111-1111-111111111118', '11111111-1111-1111-1111-111111111111', 'QA Automation', 'qa-automation', 'Test automation, CI/CD, and quality engineering', 7, true),
  ('11111111-1111-1111-1111-111111111119', '11111111-1111-1111-1111-111111111111', 'Software Architecture', 'software-architecture', 'System design, scalability, and technical leadership', 8, true),
  ('11111111-1111-1111-1111-111111111120', '11111111-1111-1111-1111-111111111111', 'Game Development', 'game-development', 'Game engines, graphics, and interactive experiences', 9, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- AI & Machine Learning children
insert into public.job_categories (id, parent_id, name, slug, description, sort_order, is_active) values
  ('22222222-2222-2222-2222-222222222223', '22222222-2222-2222-2222-222222222222', 'AI Engineering', 'ai-engineering', 'Applied AI, LLM integration, and production AI systems', 1, true),
  ('22222222-2222-2222-2222-222222222224', '22222222-2222-2222-2222-222222222222', 'Machine Learning', 'machine-learning', 'ML models, training pipelines, and model deployment', 2, true),
  ('22222222-2222-2222-2222-222222222225', '22222222-2222-2222-2222-222222222222', 'Deep Learning', 'deep-learning', 'Neural networks, transformers, and advanced architectures', 3, true),
  ('22222222-2222-2222-2222-222222222226', '22222222-2222-2222-2222-222222222222', 'LLM Engineering', 'llm-engineering', 'Large language models, fine-tuning, and RAG systems', 4, true),
  ('22222222-2222-2222-2222-222222222227', '22222222-2222-2222-2222-222222222222', 'RAG Engineering', 'rag-engineering', 'Retrieval-augmented generation and knowledge systems', 5, true),
  ('22222222-2222-2222-2222-222222222228', '22222222-2222-2222-2222-222222222222', 'Agentic AI', 'agentic-ai', 'Autonomous agents, tool use, and multi-agent systems', 6, true),
  ('22222222-2222-2222-2222-222222222229', '22222222-2222-2222-2222-222222222222', 'NLP', 'nlp', 'Natural language processing and text understanding', 7, true),
  ('22222222-2222-2222-2222-222222222230', '22222222-2222-2222-2222-222222222222', 'Computer Vision', 'computer-vision', 'Image recognition, video analysis, and visual understanding', 8, true),
  ('22222222-2222-2222-2222-222222222231', '22222222-2222-2222-2222-222222222222', 'MLOps', 'mlops', 'ML pipelines, monitoring, and production ML infrastructure', 9, true),
  ('22222222-2222-2222-2222-222222222232', '22222222-2222-2222-2222-222222222222', 'AI Research', 'ai-research', 'Fundamental research and novel architectures', 10, true),
  ('22222222-2222-2222-2222-222222222233', '22222222-2222-2222-2222-222222222222', 'AI Training & Evaluation', 'ai-training-evaluation', 'Model training, evaluation, and alignment', 11, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Data Engineering & Analytics children
insert into public.job_categories (id, parent_id, name, slug, description, sort_order, is_active) values
  ('33333333-3333-3333-3333-333333333334', '33333333-3333-3333-3333-333333333333', 'Data Engineering', 'data-engineering', 'Data pipelines, warehousing, and ETL/ELT systems', 1, true),
  ('33333333-3333-3333-3333-333333333335', '33333333-3333-3333-3333-333333333333', 'Data Science', 'data-science', 'Statistical modeling, experimentation, and insights', 2, true),
  ('33333333-3333-3333-3333-333333333336', '33333333-3333-3333-3333-333333333333', 'Data Analytics', 'data-analytics', 'Business intelligence, visualization, and reporting', 3, true),
  ('33333333-3333-3333-3333-333333333337', '33333333-3333-3333-3333-333333333333', 'Analytics Engineering', 'analytics-engineering', 'dbt, data modeling, and semantic layers', 4, true),
  ('33333333-3333-3333-3333-333333333338', '33333333-3333-3333-3333-333333333333', 'Database Engineering', 'database-engineering', 'Database optimization, scaling, and administration', 5, true),
  ('33333333-3333-3333-3333-333333333339', '33333333-3333-3333-3333-333333333333', 'Big Data', 'big-data', 'Spark, Flink, and large-scale data processing', 6, true),
  ('33333333-3333-3333-3333-333333333340', '33333333-3333-3333-3333-333333333333', 'Data Platform Engineering', 'data-platform-engineering', 'Internal data platforms and developer tooling', 7, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Cloud & DevOps children
insert into public.job_categories (id, parent_id, name, slug, description, sort_order, is_active) values
  ('44444444-4444-4444-4444-444444444445', '44444444-4444-4444-4444-444444444444', 'Cloud Engineering', 'cloud-engineering', 'AWS, GCP, Azure architecture and services', 1, true),
  ('44444444-4444-4444-4444-444444444446', '44444444-4444-4444-4444-444444444444', 'DevOps', 'devops', 'CI/CD, automation, and developer productivity', 2, true),
  ('44444444-4444-4444-4444-444444444447', '44444444-4444-4444-4444-444444444444', 'Site Reliability Engineering', 'sre', 'Observability, reliability, and incident response', 3, true),
  ('44444444-4444-4444-4444-444444444448', '44444444-4444-4444-4444-444444444444', 'Platform Engineering', 'platform-engineering', 'Internal developer platforms and infrastructure', 4, true),
  ('44444444-4444-4444-4444-444444444449', '44444444-4444-4444-4444-444444444444', 'Kubernetes', 'kubernetes', 'Container orchestration and cluster management', 5, true),
  ('44444444-4444-4444-4444-444444444450', '44444444-4444-4444-4444-444444444444', 'Infrastructure Engineering', 'infrastructure-engineering', 'IaC, networking, and cloud foundations', 6, true),
  ('44444444-4444-4444-4444-444444444451', '44444444-4444-4444-4444-444444444444', 'Network Engineering', 'network-engineering', 'Cloud networking, security, and connectivity', 7, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Cybersecurity children
insert into public.job_categories (id, parent_id, name, slug, description, sort_order, is_active) values
  ('55555555-5555-5555-5555-555555555556', '55555555-5555-5555-5555-555555555555', 'Security Engineering', 'security-engineering', 'Security architecture, threat modeling, and secure design', 1, true),
  ('55555555-5555-5555-5555-555555555557', '55555555-5555-5555-5555-555555555555', 'Application Security', 'application-security', 'Secure SDLC, code review, and vulnerability management', 2, true),
  ('55555555-5555-5555-5555-555555555558', '55555555-5555-5555-5555-555555555555', 'Cloud Security', 'cloud-security', 'Cloud-native security, CSPM, and identity', 3, true),
  ('55555555-5555-5555-5555-555555555559', '55555555-5555-5555-5555-555555555555', 'Penetration Testing', 'penetration-testing', 'Red teaming, ethical hacking, and vulnerability research', 4, true),
  ('55555555-5555-5555-5555-555555555560', '55555555-5555-5555-5555-555555555555', 'DevSecOps', 'devsecops', 'Security automation in CI/CD and infrastructure', 5, true),
  ('55555555-5555-5555-5555-555555555561', '55555555-5555-5555-5555-555555555555', 'Security Research', 'security-research', 'Vulnerability research, exploits, and zero-days', 5, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Emerging Technology children
insert into public.job_categories (id, parent_id, name, slug, description, sort_order, is_active) values
  ('66666666-6666-6666-6666-666666666667', '66666666-6666-6666-6666-666666666666', 'Robotics', 'robotics', 'Robot control, perception, and autonomy', 1, true),
  ('66666666-6666-6666-6666-666666666668', '66666666-6666-6666-6666-666666666666', 'Embedded Systems', 'embedded-systems', 'Real-time systems, RTOS, and hardware integration', 2, true),
  ('66666666-6666-6666-6666-666666666669', '66666666-6666-6666-6666-666666666666', 'Firmware Engineering', 'firmware-engineering', 'Low-level software, bootloaders, and device drivers', 3, true),
  ('66666666-6666-6666-6666-666666666670', '66666666-6666-6666-6666-666666666666', 'IoT', 'iot', 'Connected devices, protocols, and edge computing', 4, true),
  ('66666666-6666-6666-6666-666666666671', '66666666-6666-6666-6666-666666666666', 'Blockchain', 'blockchain', 'Smart contracts, consensus, and Web3 infrastructure', 5, true),
  ('66666666-6666-6666-6666-666666666672', '66666666-6666-6666-6666-666666666666', 'AR/VR', 'ar-vr', 'Spatial computing, computer vision, and 3D rendering', 6, true),
  ('66666666-6666-6666-6666-666666666673', '66666666-6666-6666-6666-666666666666', 'Hardware Engineering', 'hardware-engineering', 'PCB design, FPGA, and hardware-software integration', 7, true),
  ('66666666-6666-6666-6666-666666666674', '66666666-6666-6666-6666-666666666666', 'Autonomous Systems', 'autonomous-systems', 'Self-driving, drones, and robotic autonomy', 8, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;