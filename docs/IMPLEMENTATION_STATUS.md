# Implementation status

**Milestone 1 — Foundation**
Last updated: 28 November 2026

This document is the honest ledger of what is built, what is verified, and what
is deliberately absent.

---

## Summary

| Area                        | State                              |
| --------------------------- | ---------------------------------- |
| Project scaffolding & tooling | Complete                         |
| Design system & brand       | Complete                           |
| Landing page                | Complete                           |
| Authentication UI           | Complete                           |
| Authentication wiring       | Complete (needs live credentials)  |
| Database migration          | Complete (needs live project)      |
| Environment configuration   | Complete                           |
| Documentation               | Complete                           |
| CI pipeline                 | Complete                           |
| Lint / typecheck / build    | Passing                            |
| Live Supabase end-to-end    | **Not verified** — no credentials  |

## What is built

### Scaffolding and tooling

- Next.js 16.4 App Router with TypeScript strict mode, React 19, Tailwind CSS v4,
  Turbopack, ESLint 9.
- `cacheComponents` and `partialPrefetching` enabled.
- Path alias `@/*` → `src/*`.
- Scripts: `dev`, `build`, `start`, `lint`, `typecheck`.
- `.gitignore` excludes `.env*` while allowing `.env.example`.

### Design system

- Dark token set in `src/app/globals.css`: near-black background, raised
  surfaces, hairline borders, cool accent (`#D8E0FF`), muted secondary text.
- Background utilities `bg-dot` and `bg-grid`.
- Geist Sans + Geist Mono via `next/font`.
- UI primitives: `Button` (5 variants, 4 sizes), `Input`, `Label`, `Card`,
  `Separator`.
- Shared components: `Container`, `SectionHeading`, `ShortlistLogo`,
  `AuthCard`, `FormField`, `PasswordInput`, `AuthAlert`.
- Reduced-motion, focus-visible rings, and selection styling.

### Marketing site

- `Navbar` with a static desktop menu and an accessible mobile disclosure
  (`aria-expanded`, `aria-controls`, Escape to close, closes on navigation).
- `Hero` with dual CTAs and a technical-domain rail.
- `Categories` — eight technical domains, each with a concrete description.
- `HowItWorks` — separate candidate and startup flows.
- `Philosophy` — the editorial position on evidence over keywords.
- `FinalCta` — candidate and company entry points.
- `Footer` — navigation, honest "Soon" labels for unbuilt legal pages, and a
  cached copyright year.
- No fake jobs, no fabricated metrics, no dead links.

### Authentication

- `/signup` — full name, email, password, confirm password; password rules
  (8+ characters, letter and number); confirmation-required success state.
- `/login` — email/password, callback error surfacing, forgot-password link.
- `/forgot-password` — neutral success message to prevent account enumeration.
- `/reset-password` — set a new password after a recovery link.
- `/auth/callback` — handles `code` (PKCE) and `token_hash` + `type` (email
  templates), with origin-checked redirects.
- `/account` — temporary authenticated landing: reads claims, greets the user,
  shows the email, and signs out. Not a marketplace dashboard.
- Password visibility toggles, disabled/busy submit states, `role="alert"`
  errors, field-level server errors mapped into React Hook Form.
- Supabase-aware setup notice on all auth screens when credentials are absent.

### Supabase integration

- `src/lib/supabase/client.ts` — browser client.
- `src/lib/supabase/server.ts` — cookie-bound server client for Server
  Components, Server Actions, and route handlers.
- `src/lib/supabase/proxy.ts` + `src/proxy.ts` — Next.js 16 session refresh,
  cookie propagation, and cache headers. Protected pages guard themselves;
  `/account` redirects to `/login` when there is no valid session.
- `getClaims()` used for verification, not unverified `getSession()`.
- Publishable key only. No service-role key exists in the codebase.
- Typed `Database` definitions for `public.profiles`.

### Database

`supabase/migrations/20261128000000_create_profiles.sql`:

- `public.profiles` with `id`, `full_name`, `avatar_url`, timestamps.
- FK to `auth.users` with `on delete cascade`.
- RLS enabled; `anon` has no access; `authenticated` can select/update only its
  own row.
- `handle_new_user()` signup trigger (SECURITY DEFINER, pinned search path).
- `set_updated_at()` update trigger (SECURITY INVOKER).
- Idempotent: safe to re-run.

### Documentation and CI

- `README.md`, `docs/FOUNDATION.md`, `docs/SUPABASE_SETUP.md`, this file.
- `.github/workflows/ci.yml`: Node 22, `npm ci`, lint, typecheck, build, no
  secrets.

## Verification performed

| Check | Result |
| ----- | ------ |
| `npm run lint` | Pass — no warnings or errors |
| `npm run typecheck` | Pass — no errors |
| `npm run build` | Pass — 12 routes generated, no env file required |
| Responsive layout | Checked at 320 / 375 / 768 / 1440 px, no horizontal overflow |
| Mobile navigation | Opens, closes on Escape, `aria-expanded` toggles |
| Client validation | Empty login shows field errors and `aria-invalid` |
| Auth screens with placeholder env | Rendered correctly; placeholder env removed afterwards |
| Auth screens without env | Setup notice renders instead of a fake form |
| Browser console | No errors on the marketing site after the footer fix |

## Not verified

- **Live Supabase authentication.** No project credentials were available in
  this environment. Signup, confirmation, login, reset, and sign-out have not
  been exercised against a real project.
- **Migration execution.** The SQL has not been run against a live Postgres
  instance. It was reviewed for syntax and idempotency but not executed.
- **RLS behavior with two real users.**
- **Production deployment on Vercel.**

The manual checklist for closing these gaps is in
[docs/SUPABASE_SETUP.md § 6](SUPABASE_SETUP.md#6-test-the-flows).

## Deferred to later milestones

- Job listings, search, filters, and job detail pages.
- Candidate profiles and portfolios.
- Company profiles and team pages.
- Applications, pipelines, and messaging.
- AI matching, scoring, and resume parsing.
- Assessments.
- Payments and subscriptions.
- Admin tooling and moderation.
- Avatar storage and uploads.
- Role-based authorization (any future role column must be server-controlled).
- Legal pages (privacy, terms) — currently labelled "Soon" in the footer.

## Known constraints

- `NEXT_PUBLIC_*` values are inlined at build time; changing `.env.local`
  requires restarting the dev server (or rebuilding for production).
- The navbar is intentionally static and not session-aware. A session-aware
  header needs an isolated Suspense child to avoid making marketing pages
  dynamic.
- The `code`-based email flow depends on a PKCE cookie in the same browser.
  Cross-device confirmation requires the `token_hash` templates documented in
  the setup guide.
- `components.json` is a leftover from the shadcn initializer and does not
  exactly describe the hand-written primitives. It is unused at runtime.

---

## Milestone 2 — Identity and Onboarding
Last updated: 28 November 2026

### Summary

| Area                        | State                              |
| --------------------------- | ---------------------------------- |
| Database migration          | **Applied to remote** (shortlist-dev) |
| Candidate profiles          | Implemented                        |
| Candidate skills            | Implemented                        |
| Candidate experience        | Implemented                        |
| Candidate education         | Implemented                        |
| Candidate projects          | Implemented                        |
| Organizations               | Implemented                        |
| Organization members        | Implemented                        |
| Atomic org creation RPC     | Implemented                        |
| RLS policies                | Implemented                        |
| Onboarding flow             | Implemented                        |
| Candidate workspace         | Implemented                        |
| Employer workspace          | Implemented                        |
| Workspace selection         | Implemented                        |
| Role-aware navigation       | Implemented                        |
| Protected routes            | Implemented                        |
| Lint / typecheck / build    | Passing                            |
| Tests                       | 29 passing                         |
| Live Supabase end-to-end    | **Partial** — schema verified, auth flows not tested |

### What is built

#### Database

New migration `supabase/migrations/20261128000001_add_candidate_and_organization_identity.sql` creates:

- `public.candidate_profiles` — candidate technical profile (1:1 with auth.users)
- `public.candidate_skills` — self-reported technical skills
- `public.candidate_experiences` — work experience records
- `public.candidate_education` — education records
- `public.candidate_projects` — technical project records
- `public.organizations` — organization/company profiles
- `public.organization_members` — membership with roles (owner, recruiter, hiring_manager)
- `public.create_organization()` — atomic RPC for org + owner membership
- `public.is_organization_owner()` — `SECURITY DEFINER` helper for ownership checks (avoids RLS recursion)
- `public.prevent_org_protected_column_update()` — trigger guard for `verification_status` and `created_by`
- RLS policies on all new tables
- Column-level UPDATE grants on `organizations` (table-level UPDATE revoked)
- Constraints for enum-like values, date ordering, URL validation, etc.

#### Routes

| Route                          | Purpose                                          |
| ------------------------------ | ------------------------------------------------ |
| `/onboarding`                  | Candidate vs employer choice (auth required)     |
| `/candidate/onboarding`        | Multi-section candidate profile creation         |
| `/candidate/profile`           | Candidate profile display                        |
| `/candidate/settings`          | Candidate profile settings                       |
| `/employer/onboarding`         | Company profile creation                         |
| `/employer/company`            | Company profile display                          |
| `/employer/settings`           | Company profile editing (owner only)             |
| `/workspace`                   | Workspace context selection                      |
| `/api/auth/signout`            | Signout endpoint                                 |

### Security hardening (post-audit)

- **Column-level privileges**: Table-level `UPDATE` on `organizations` revoked from `authenticated`; column-level `UPDATE` granted only for editable fields (`name`, `slug`, `website`, `description`, `logo_url`, `industry`, `company_size`, `headquarters`). Protected columns (`created_by`, `verification_status`, `id`, `created_at`, `updated_at`) have no UPDATE grant.
- **Trigger guard**: `org_protected_columns_guard` raises exception (P0010/P0011) on any attempt to modify `verification_status` or `created_by`.
- **RLS recursion fix**: `is_organization_owner()` changed to `SECURITY DEFINER` with `search_path = ''` to bypass RLS on `organization_members`; `organization_members_select_owner` policy now calls this helper instead of self-referencing subquery.
- `organizations_select_member` and `organizations_update_owner` policies verified to not cause recursive RLS evaluation (they query `organization_members` without self-reference).
- Privilege verification checks included in migration as commented `DO` block for manual verification.

### Verification performed

| Check | Result |
| ----- | ------ |
| `npm run lint` | Pass — no warnings or errors |
| `npm run typecheck` | Pass — no errors |
| `npm run test` | Pass — 29 tests |
| `npm run build` | Pass — 21 routes generated |
| `supabase migration list --remote` | Both migrations applied to `shortlist-dev` |
| Database schema | All 8 tables + 5 functions created, RLS enabled |
| Column-level privileges | 8 editable columns granted UPDATE, 5 protected columns denied |
| Table-level UPDATE | Revoked from `authenticated` on `organizations` |
| Protected column trigger | `org_protected_columns_guard` exists, SECURITY DEFINER |
| RLS policies | 10 policies across 7 tables, no recursion |
| `is_organization_owner()` | SECURITY DEFINER, owned by superuser, EXECUTE to authenticated |
| `organization_members_select_owner` | Uses helper function, no recursive subquery |
| `organizations_select_member` / `organizations_update_owner` | No recursive RLS evaluation |

### Live database verification (shortlist-dev)

| Test | Result | Notes |
| ----- | ------ | ------ |
| Migration applied | ✅ Passed | Both `20261128000000` and `20261128000001` show applied |
| Tables created | ✅ Passed | 8 tables (profiles, candidate_*, organizations, organization_members) |
| RLS enabled | ✅ Passed | All 8 tables have `rowsecurity = true` |
| Functions deployed | ✅ Passed | 5 functions (create_organization, is_organization_owner, prevent_org_protected_column_update, set_updated_at, handle_new_user) |
| Column-level grants | ✅ Passed | 8 editable columns UPDATE=true, 5 protected columns UPDATE=false, table UPDATE=false |
| Table-level UPDATE revoked | ✅ Passed | `has_table_privilege('authenticated', 'organizations', 'UPDATE') = false` |
| Protected column trigger | ✅ Passed | `org_protected_columns_guard` BEFORE UPDATE trigger exists |
| RLS policies | ✅ Passed | 10 policies, all `rowsecurity = true` |
| `is_organization_owner()` | ✅ Passed | SECURITY DEFINER, owned by postgres (16384), EXECUTE to authenticated |
| RLS recursion | ✅ Passed | `organization_members_select_owner` uses helper, no self-reference |
| `organizations_select_member` / `organizations_update_owner` | ✅ Passed | Query `organization_members` without self-reference |
| Function ownership | ✅ Passed | `is_organization_owner` owned by postgres (16384), SECURITY DEFINER = BYPASSRLS |
| Column-level privilege checks | ✅ Passed | All 13 column privilege assertions pass |

### Not verified (require authenticated test accounts)

- Cross-user candidate profile isolation (need 2+ real users)
- Organization membership isolation (need multiple users)
- Owner can update permitted fields end-to-end (browser session)
- Recruiter blocked from owner-only operations (browser session)
- Protected column trigger firing (browser session)
- End-to-end onboarding flows (signup → email confirm → profile creation)
- Authentication flows (signup, login, password reset, signout)

### Deferred to later milestones

- Job posting, job discovery, public job listings.
- Applications, resume parsing, AI matching.
- Technical assessments, payments, subscriptions.
- Automated recruiter invitations, advanced team management.
- File uploads for logos/avatars.
- Public candidate discovery (profiles remain private in this milestone).

---

## Milestone 3 — Technical Job Marketplace
Last updated: 28 November 2026

### Summary

| Area                        | State                              |
| --------------------------- | ---------------------------------- |
| Database schema             | Complete (migration applied)       |
| Job marketplace UI          | Complete                           |
| Public job listings         | Complete                           |
| Employer job creation       | Complete                           |
| Job search & filters        | Complete                           |
| Job detail pages            | Complete                           |
| Saved jobs                  | Complete                           |
| Company profiles            | Complete                           |
| Lint / typecheck / build    | Passing                            |
| Tests                       | 29 passing                         |

### What is built

#### Database
- New migration `supabase/migrations/20261128000002_create_technical_job_marketplace.sql` creates:
  - `job_categories` — hierarchical job categories
  - `jobs` — job listings with full details
  - `job_skills` — required/preferred technical skills per job
  - `saved_jobs` — candidate job bookmarks
  - RLS policies on all new tables
  - Helper functions: `can_manage_organization_jobs`, `publish_job`, `pause_job`, `close_job`, `archive_job`, `reopen_job`

#### Security hardening (post-audit)
- **`created_by` immutability**: Added `jobs_protected_columns_guard` trigger (BEFORE UPDATE, `SECURITY DEFINER`) that raises `P0013` if any client update attempts to change `jobs.created_by`. The update policy now allows any active owner/recruiter in the organization to edit a job, while the trigger enforces that the original author cannot be reassigned.
- **Public organization columns**: Anonymous visitors now receive a column-level `SELECT` grant on `organizations` limited to 12 public columns (`id`, `name`, `slug`, `website`, `description`, `logo_url`, `industry`, `company_size`, `headquarters`, `verification_status`, `created_at`, `updated_at`). The `created_by` column is explicitly excluded so public company pages never leak the owning user's id.

#### Routes
| Route                          | Purpose                                          |
| ------------------------------ | ------------------------------------------------ |
| `/jobs`                        | Public job marketplace with search & filters     |
| `/jobs/[slug]`                 | Job detail page with save/unsave                 |
| `/jobs/[slug]/edit`            | Employer job editing                             |
| `/employer/jobs`               | Employer job dashboard                           |
| `/employer/jobs/new`           | Create new job listing (7-section form)          |
| `/employer/jobs/[jobId]`       | Employer job detail view                         |
| `/employer/jobs/[jobId]/edit`  | Employer job editing                             |
| `/companies`                   | Company directory                                |
| `/companies/[slug]`            | Company profile with job listings                |
| `/candidate/saved-jobs`        | Candidate saved jobs dashboard                   |

#### UI Components
- `JobFilters` — search, category, experience, workplace, employment, sort filters
- `JobCard` / `JobRow` — job listing components
- `Badge` — status/category/skill badges with variants
- `Select` — enhanced with `onValueChange` support
- `Textarea` — form textarea component
- `TextInput` with transforms — comma-separated country codes

#### Verification performed
| Check | Result |
| ----- | ------ |
| `npm run lint` | Pass — 0 errors, 5 warnings (`next/image` suggestions) |
| `npm run typecheck` | Pass — no errors |
| `npm run test` | Pass — 29 tests |
| `npm run build` | Pass — 31 routes generated |
| Migration syntax | Validated — idempotent, no syntax errors |
| RLS test suite | Created — `supabase/tests/marketplace_tests.sql` |

### Not verified
- Live Supabase end-to-end job flows (requires credentials)
- Cross-user job visibility isolation (RLS test suite ready, needs live DB)
- Real-time job updates

### Deferred to later milestones
- Applications, resume parsing, AI matching
- Technical assessments, payments, subscriptions
- Automated recruiter invitations, advanced team management
- File uploads for logos/avatars
- Public candidate discovery
