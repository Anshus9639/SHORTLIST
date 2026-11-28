-- SHORTLIST — Milestone 3 (technical job marketplace) database tests
--
-- Verifies RLS, grants and lifecycle RPCs for job_categories, jobs, job_skills
-- and saved_jobs. Run against a database that has the migrations applied
-- (see supabase/tests/local_bootstrap.sql for a plain-Postgres setup):
--
--   psql -f supabase/tests/local_bootstrap.sql \
--        -f supabase/migrations/20261128000000_create_profiles.sql \
--        -f supabase/migrations/20261128000001_add_candidate_and_organization_identity.sql \
--        -f supabase/migrations/20261128000002_create_technical_job_marketplace.sql \
--        -f supabase/tests/marketplace_tests.sql
--
-- The suite fails loudly: any violation raises an exception.

-- ============================================================================
-- HELPERS
-- ============================================================================

create or replace function public.test_assert(condition boolean, label text)
returns void
language plpgsql
as $$
begin
  if condition is not true then
    raise exception 'FAILED: %', label;
  end if;
  raise notice 'PASS  %', label;
end;
$$;

create or replace function public.test_assert_error(statement text, label text)
returns void
language plpgsql
as $$
begin
  begin
    execute statement;
  exception when others then
    raise notice 'PASS  % (%)', label, sqlerrm;
    return;
  end;
  raise exception 'FAILED: % — statement was allowed', label;
end;
$$;

-- ============================================================================
-- FIXTURES (as superuser; RLS is bypassed for the setup itself)
-- ============================================================================

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'owner@test.com'),
  ('22222222-2222-2222-2222-222222222222', 'recruiter@test.com'),
  ('33333333-3333-3333-3333-333333333333', 'candidate@test.com'),
  ('44444444-4444-4444-4444-444444444444', 'outsider@test.com');

insert into public.organizations (id, name, slug, description, created_by)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Acme',
  'acme',
  'A test company',
  '11111111-1111-1111-1111-111111111111'
);

insert into public.organization_members (organization_id, user_id, role, status)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner', 'active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'recruiter', 'active');

insert into public.candidate_profiles (user_id, full_name)
values ('33333333-3333-3333-3333-333333333333', 'Test Candidate');

insert into public.job_categories (id, name, slug, is_active)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Engineering', 'engineering', true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc', 'Retired', 'retired', false);

insert into public.jobs (
  id, organization_id, created_by, category_id, title, slug, description,
  employment_type, workplace_type, experience_level, remote_scope, status,
  application_deadline, published_at
) values
  (
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Draft Job', 'draft-job',
    'A draft job used to verify that unpublished listings stay private.',
    'full_time', 'remote', 'mid', 'worldwide', 'draft', null, null
  ),
  (
    'cccccccc-cccc-cccc-cccc-ccccccccccc2',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Published Job', 'published-job',
    'A published job used to verify public marketplace visibility.',
    'full_time', 'remote', 'senior', 'worldwide', 'published', null, now()
  ),
  (
    'cccccccc-cccc-cccc-cccc-ccccccccccc3',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Expired Job', 'expired-job',
    'A published job whose deadline has passed and must be hidden.',
    'contract', 'hybrid', 'lead', 'worldwide', 'published', current_date - 10, now()
  ),
  (
    'cccccccc-cccc-cccc-cccc-ccccccccccc4',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Lifecycle Job', 'lifecycle-job',
    'A job used to verify the publish/pause/reopen/close/archive RPCs.',
    'full_time', 'onsite', 'junior', 'location_specific', 'draft', null, null
  );

insert into public.job_skills (job_id, skill_name, normalized_name, requirement_type)
values
  ('cccccccc-cccc-cccc-cccc-ccccccccccc2', 'React', 'react', 'required'),
  ('cccccccc-cccc-cccc-cccc-ccccccccccc1', 'TypeScript', 'typescript', 'required');

insert into public.saved_jobs (candidate_user_id, job_id)
values ('33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-ccccccccccc2');

-- ============================================================================
-- 1. ANONYMOUS VISITORS
-- ============================================================================

begin;
set local role anon;

do $$
declare visible int;
begin
  select count(*) into visible from public.jobs;
  perform public.test_assert(visible = 1, 'anon sees only published, non-expired jobs');
end;
$$;

do $$
declare visible int;
begin
  select count(*) into visible from public.jobs
   where slug in ('draft-job', 'expired-job');
  perform public.test_assert(visible = 0, 'anon cannot read drafts or expired jobs');
end;
$$;

do $$
declare visible int;
begin
  select count(*) into visible from public.job_categories;
  perform public.test_assert(visible = 1, 'anon sees only active job categories');
end;
$$;

do $$
declare visible int;
begin
  select count(*) into visible from public.job_skills;
  perform public.test_assert(visible = 1, 'anon sees skills of published jobs only');
end;
$$;

do $$
declare companies int;
begin
  select count(*) into companies from public.organizations
   where slug = 'acme';
  perform public.test_assert(companies = 1, 'anon can read public company profile columns');
end;
$$;

select public.test_assert_error(
  'select created_by from public.organizations',
  'organizations.created_by is not readable by anon'
);

select public.test_assert_error(
  'insert into public.jobs (organization_id, created_by, category_id, title, slug, description, employment_type, workplace_type, experience_level, remote_scope)
   values (''aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'', ''11111111-1111-1111-1111-111111111111'', ''bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'', ''Hack'', ''hack-job'', ''attempted insert from anon role'', ''full_time'', ''remote'', ''mid'', ''worldwide'')',
  'anon cannot create jobs'
);

select public.test_assert_error(
  'select * from public.saved_jobs',
  'anon cannot read saved jobs'
);

rollback;

-- ============================================================================
-- 2. CANDIDATE (authenticated, non-member)
-- ============================================================================

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);

do $$
declare visible int;
begin
  select count(*) into visible from public.jobs;
  perform public.test_assert(visible = 1, 'candidate sees only public jobs');
end;
$$;

do $$
declare own_saved int;
begin
  select count(*) into own_saved from public.saved_jobs;
  perform public.test_assert(own_saved = 1, 'candidate reads only their own saved jobs');
end;
$$;

do $$
declare inserted boolean;
begin
  insert into public.saved_jobs (candidate_user_id, job_id)
  values ('33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-ccccccccccc2')
  on conflict do nothing;
  select exists(
    select 1 from public.saved_jobs
    where candidate_user_id = '33333333-3333-3333-3333-333333333333'
  ) into inserted;
  perform public.test_assert(inserted, 'candidate can save a published job');
end;
$$;

select public.test_assert_error(
  'insert into public.saved_jobs (candidate_user_id, job_id)
   values (''33333333-3333-3333-3333-333333333333'', ''cccccccc-cccc-cccc-cccc-ccccccccccc1'')',
  'candidate cannot save a draft job'
);

select public.test_assert_error(
  'insert into public.saved_jobs (candidate_user_id, job_id)
   values (''44444444-4444-4444-4444-444444444444'', ''cccccccc-cccc-cccc-cccc-ccccccccccc2'')',
  'candidate cannot save a job on another candidate''s behalf'
);

do $$
declare updated int;
begin
  update public.jobs set title = 'Hijacked' where slug = 'published-job';
  get diagnostics updated = row_count;
  perform public.test_assert(updated = 0, 'candidate cannot update jobs');
end;
$$;

rollback;

-- ============================================================================
-- 3. RECRUITER MEMBER
-- ============================================================================

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);

do $$
declare visible int;
begin
  select count(*) into visible from public.jobs;
  perform public.test_assert(visible = 4, 'recruiter sees every job in their organization');
end;
$$;

-- Regression: a recruiter may edit a listing created by the owner.
do $$
declare updated int;
begin
  update public.jobs set title = 'Published Job (edited)' where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc2';
  get diagnostics updated = row_count;
  perform public.test_assert(updated = 1, 'recruiter can edit a job created by the owner');
end;
$$;

-- created_by is immutable even for a permitted editor.
select public.test_assert_error(
  'update public.jobs set created_by = ''22222222-2222-2222-2222-222222222222'' where id = ''cccccccc-cccc-cccc-cccc-ccccccccccc2''',
  'job created_by cannot be reassigned'
);

rollback;

-- ============================================================================
-- 4. LIFECYCLE RPCS
-- ============================================================================

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);

do $$
declare v_status text;
begin
  perform public.publish_job('cccccccc-cccc-cccc-cccc-ccccccccccc4');
  select status into v_status from public.jobs where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc4';
  perform public.test_assert(v_status = 'published', 'publish_job moves draft -> published');
end;
$$;

select public.test_assert_error(
  'select public.publish_job(''cccccccc-cccc-cccc-cccc-ccccccccccc4'')',
  'publish_job rejects an already published job'
);

do $$
declare v_status text;
begin
  perform public.pause_job('cccccccc-cccc-cccc-cccc-ccccccccccc4');
  select status into v_status from public.jobs where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc4';
  perform public.test_assert(v_status = 'paused', 'pause_job moves published -> paused');
end;
$$;

select public.test_assert_error(
  'select public.pause_job(''cccccccc-cccc-cccc-cccc-ccccccccccc4'')',
  'pause_job rejects an already paused job'
);

do $$
declare v_status text;
begin
  perform public.reopen_job('cccccccc-cccc-cccc-cccc-ccccccccccc4');
  select status into v_status from public.jobs where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc4';
  perform public.test_assert(v_status = 'published', 'reopen_job moves paused -> published');

  perform public.close_job('cccccccc-cccc-cccc-cccc-ccccccccccc4');
  select status into v_status from public.jobs where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc4';
  perform public.test_assert(v_status = 'closed', 'close_job moves published -> closed');

  perform public.archive_job('cccccccc-cccc-cccc-cccc-ccccccccccc4');
  select status into v_status from public.jobs where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc4';
  perform public.test_assert(v_status = 'archived', 'archive_job moves closed -> archived');
end;
$$;

select public.test_assert_error(
  'select public.close_job(''cccccccc-cccc-cccc-cccc-ccccccccccc1'')',
  'close_job rejects draft jobs'
);

select public.test_assert_error(
  'select public.reopen_job(''cccccccc-cccc-cccc-cccc-ccccccccccc4'')',
  'reopen_job rejects archived jobs'
);

do $$
declare deleted int;
begin
  delete from public.jobs where id = 'cccccccc-cccc-cccc-cccc-ccccccccccc4';
  get diagnostics deleted = row_count;
  perform public.test_assert(deleted = 0, 'recruiter cannot delete jobs (owner only)');
end;
$$;

rollback;

-- ============================================================================
-- 5. OUTSIDER (authenticated, not a member)
-- ============================================================================

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', true);

do $$
declare visible int;
begin
  select count(*) into visible from public.jobs;
  perform public.test_assert(visible = 1, 'outsider sees only public jobs');
end;
$$;

select public.test_assert_error(
  'select public.publish_job(''cccccccc-cccc-cccc-cccc-ccccccccccc1'')',
  'outsider cannot publish another organization''s job'
);

select public.test_assert_error(
  'update public.jobs set title = ''Hijacked'' where id = ''cccccccc-cccc-cccc-cccc-ccccccccccc2''',
  'outsider cannot update another organization''s job'
);

rollback;
