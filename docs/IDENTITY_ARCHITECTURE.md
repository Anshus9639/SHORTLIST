# Identity Architecture

SHORTLIST Milestone 2 introduces identity, candidate profiles, and organization
management on top of the Milestone 1 authentication foundation.

## User Identity Model

A single `auth.users` record can have multiple independent contexts:

- **Candidate context** — one `candidate_profiles` row per user
- **Employer context** — one or more `organization_members` rows per user

There is no mutually exclusive `account_type` column. A user can be both a
candidate and an employer simultaneously, and can add either context at any
time.

## Candidate Model

```
auth.users (1) ──┬── (1) candidate_profiles
                 ├──── (N) candidate_skills
                 ├──── (N) candidate_experiences
                 ├──── (N) candidate_education
                 └──── (N) candidate_projects
```

- `candidate_profiles.user_id` → `auth.users.id` (primary key, cascade delete)
- All candidate tables reference `candidate_profiles.user_id`
- RLS: users can only access their own candidate data
- Profile visibility is `private` by default; public discovery is deferred

### Experience levels

`fresher`, `entry`, `junior`, `mid`, `senior`, `lead`

### Availability

`available`, `employed_open_to_opportunities`, `not_available`

### Profile visibility

`private`, `public`

## Organization Model

```
auth.users ──┬──── (N) organization_members ────┬──── (1) organizations
             │                                   │
             └──── (1) organizations (created_by)┘
```

- `organizations.created_by` → `auth.users.id`
- `organization_members.user_id` → `auth.users.id`
- `organization_members.organization_id` → `organizations.id`
- Unique constraint on `(organization_id, user_id)`
- RLS: members can read organizations they belong to; only owners can update

### Roles

`owner`, `recruiter`, `hiring_manager`

### Membership status

`active`, `invited`, `suspended`

### Company sizes

`1-10`, `11-50`, `51-200`, `201-500`, `501-1000`, `1000+`

### Verification status

`unverified`, `pending`, `verified`, `rejected`

New organizations always start as `unverified`. Users cannot self-verify.

## Atomic Organization Creation

`public.create_organization(...)` is a `SECURITY DEFINER` RPC that:

1. Resolves the caller via `auth.uid()` (rejects unauthenticated callers)
2. Validates name, slug, website, and company size
3. Normalizes the slug to lowercase alphanumeric with hyphens
4. Inserts the organization row
5. Inserts the caller's membership as `owner` with `active` status
6. Returns the organization ID

The entire operation is transactional. Slug conflicts fail cleanly.

Execution is revoked from `PUBLIC` and `anon`; granted only to `authenticated`.

## Authorization Flow

All route protection is server-side:

- `/candidate/*` — requires session + candidate profile (redirects to onboarding)
- `/employer/*` — requires session + active organization membership
- `/workspace` — requires session + at least one context
- `/onboarding` — requires session; shows candidate/employer choice
- `/account` — requires session; shows sign-in status and sign-out

Role checks use database queries and RPCs, never client-provided values.

## Database Relationships

| Table | References | Cascade |
|-------|-----------|---------|
| candidate_profiles | auth.users(id) | on delete cascade |
| candidate_skills | candidate_profiles(user_id) | on delete cascade |
| candidate_experiences | candidate_profiles(user_id) | on delete cascade |
| candidate_education | candidate_profiles(user_id) | on delete cascade |
| candidate_projects | candidate_profiles(user_id) | on delete cascade |
| organizations | auth.users(id) (created_by) | on delete restrict |
| organization_members | organizations(id) | on delete cascade |
| organization_members | auth.users(id) | on delete cascade |

## RLS Overview

All new tables have RLS enabled with explicit grants:

- `candidate_profiles`, `candidate_skills`, `candidate_experiences`,
  `candidate_education`, `candidate_projects`: full CRUD for `authenticated`,
  restricted to own data via `auth.uid() = user_id`
- `organizations`: `select` for members, `update` for owners only
  (`verification_status` and `created_by` are not updatable via table policy)
- `organization_members`: `select` for own records and organization owners;
  no client insert/update/delete — managed through server actions only

## Route Protection

Protection is implemented in Server Components using `getClaims()` and
database checks:

1. Page loads on the server
2. `getClaims()` verifies the session
3. Database query checks for candidate profile or organization membership
4. Redirect to onboarding or workspace if context is missing
5. Client components only render after server-side authorization succeeds
