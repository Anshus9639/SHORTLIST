# Database Design

SHORTLIST Milestone 2 database schema builds on the Milestone 1 `profiles`
foundation. All new tables live in the `public` schema with Row Level Security
enabled.

## Migration

File: `supabase/migrations/20261128000001_add_candidate_and_organization_identity.sql`

This is an additive migration. The Milestone 1 migration
`20261128000000_create_profiles.sql` is preserved and unmodified.

## Tables

### candidate_profiles

| Column | Type | Constraints |
|--------|------|-------------|
| user_id | uuid | PK, references auth.users(id), cascade delete |
| headline | text | |
| summary | text | |
| location | text | |
| country | text | |
| experience_level | text | CHECK: fresher\|entry\|junior\|mid\|senior\|lead |
| availability | text | CHECK: available\|employed_open_to_opportunities\|not_available |
| preferred_work_modes | text[] | DEFAULT '{}' |
| preferred_employment_types | text[] | DEFAULT '{}' |
| profile_visibility | text | CHECK: private\|public, DEFAULT 'private' |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

Trigger: `candidate_profiles_set_updated_at` (before update)

### candidate_skills

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| candidate_user_id | uuid | FK → candidate_profiles(user_id), cascade delete |
| skill_name | text | NOT NULL, CHECK: length > 0 |
| normalized_name | text | NOT NULL, CHECK: length > 0 |
| proficiency | text | CHECK: beginner\|intermediate\|advanced\|expert |
| years_experience | numeric | CHECK: >= 0 |
| is_primary | boolean | DEFAULT FALSE |
| created_at | timestamptz | DEFAULT now() |

Indexes: `(candidate_user_id)`, `(candidate_user_id, normalized_name)` unique

### candidate_experiences

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| candidate_user_id | uuid | FK → candidate_profiles(user_id), cascade delete |
| company_name | text | NOT NULL, CHECK: length > 0 |
| job_title | text | NOT NULL, CHECK: length > 0 |
| description | text | |
| start_date | date | NOT NULL |
| end_date | date | CHECK: >= start_date |
| is_current | boolean | DEFAULT FALSE, CHECK: if true then end_date IS NULL |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

Trigger: `candidate_experiences_set_updated_at` (before update)

Index: `(candidate_user_id)`

### candidate_education

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| candidate_user_id | uuid | FK → candidate_profiles(user_id), cascade delete |
| institution | text | NOT NULL, CHECK: length > 0 |
| degree | text | |
| field_of_study | text | |
| start_date | date | |
| end_date | date | CHECK: >= start_date |
| description | text | |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

Trigger: `candidate_education_set_updated_at` (before update)

Index: `(candidate_user_id)`

### candidate_projects

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| candidate_user_id | uuid | FK → candidate_profiles(user_id), cascade delete |
| title | text | NOT NULL, CHECK: length > 0 |
| description | text | |
| technologies | text[] | DEFAULT '{}' |
| github_url | text | CHECK: matches github.com pattern |
| live_url | text | CHECK: matches https?:// pattern |
| is_featured | boolean | DEFAULT FALSE |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

Trigger: `candidate_projects_set_updated_at` (before update)

Index: `(candidate_user_id)`

### organizations

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| name | text | NOT NULL, CHECK: length > 0 |
| slug | text | NOT NULL, CHECK: length > 0, UNIQUE (lowercase) |
| website | text | CHECK: matches https?:// |
| description | text | |
| logo_url | text | |
| industry | text | |
| company_size | text | CHECK: 1-10\|11-50\|51-200\|201-500\|501-1000\|1000+ |
| headquarters | text | |
| verification_status | text | CHECK: unverified\|pending\|verified\|rejected, DEFAULT 'unverified' |
| created_by | uuid | NOT NULL, FK → auth.users(id), restrict delete |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

Trigger: `organizations_set_updated_at` (before update)

Indexes: `(created_by)`, `lower(slug)` unique

### organization_members

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| organization_id | uuid | FK → organizations(id), cascade delete |
| user_id | uuid | FK → auth.users(id), cascade delete |
| role | text | CHECK: owner\|recruiter\|hiring_manager |
| status | text | CHECK: active\|invited\|suspended, DEFAULT 'active' |
| created_at | timestamptz | DEFAULT now() |

Indexes: `(organization_id, user_id)` unique, `(user_id)`, `(organization_id)`

## Functions

### create_organization(...)

`SECURITY DEFINER`, `search_path = ''`, fully qualified object names.

Arguments: p_name, p_slug, p_website, p_description, p_industry,
p_company_size, p_headquarters, p_logo_url

Returns: uuid (organization ID)

- Validates authentication via `auth.uid()`
- Validates required fields and formats
- Normalizes slug to lowercase alphanumeric hyphens
- Creates organization and owner membership atomically
- Revoked from PUBLIC/anon, granted to authenticated

### is_organization_owner(p_organization_id)

`SECURITY DEFINER`, `search_path = ''`, fully qualified object names.

Returns: boolean

- Checks if `auth.uid()` is an active owner of the organization
- Bypasses RLS on `organization_members` to avoid recursion
- Revoked from PUBLIC/anon, granted to authenticated

### prevent_org_protected_column_update()

`SECURITY DEFINER`, `search_path = ''`.

Trigger function that guards `verification_status` and `created_by`
columns on `organizations` table. Raises exception with custom error
codes if either column is modified.

Revoked from PUBLIC/anon.

## Row Level Security

RLS is enabled on all new tables. Default privileges are revoked from `anon`
and `authenticated`; explicit grants are provided.

### Candidate tables (profiles, skills, experiences, education, projects)

- `authenticated`: SELECT, INSERT, UPDATE, DELETE
- Policies require `auth.uid() = user_id` (or `candidate_user_id` via subquery)
- Both `USING` and `WITH CHECK` used for INSERT/UPDATE

### organizations

- `authenticated`: SELECT
- `authenticated`: UPDATE on permitted columns only (name, slug, website, description, logo_url, industry, company_size, headquarters)
- Table-level UPDATE explicitly REVOKED; column-level UPDATE granted for editable columns only
- SELECT policy: organization_id IN (user's active memberships)
- UPDATE policy: organization_id IN (user's active owner memberships)
- `verification_status` and `created_by` protected by:
  1. No column-level UPDATE grant
  2. BEFORE UPDATE trigger `org_protected_columns_guard` raises exception
  3. RLS policy restricts UPDATE to owners only

### organization_members

- `authenticated`: SELECT
- SELECT policy: user_id = auth.uid() (own records)
- SELECT policy: `public.is_organization_owner(organization_id)` (owner reads all)
- No client INSERT/UPDATE/DELETE — managed through server actions only
- `is_organization_owner()` is `SECURITY DEFINER` to avoid RLS recursion

## Defense in Depth

Two layers protect `organizations.verification_status` and `organizations.created_by`:

1. **Column-level privileges**: No UPDATE grant for `authenticated` on protected columns
2. **Trigger guard**: `org_protected_columns_guard` raises exception (P0010/P0011) on any modification attempt

This ensures protection even if future privilege changes accidentally grant broader access.
