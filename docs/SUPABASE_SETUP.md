# Supabase setup

This guide takes a fresh Supabase project to a working SHORTLIST auth
foundation. Nothing here requires a paid plan.

You will need:

- A Supabase account.
- This repository installed locally (`npm install`).
- Optionally, the Supabase CLI (`npx supabase --version`).

---

## 1. Create the project

1. Go to <https://supabase.com/dashboard> and create a new project.
2. Choose a region close to your users and save the database password somewhere
   safe. The app never uses the database password directly.
3. Wait for provisioning to finish.

## 2. Copy the public credentials

In the dashboard, open **Project Settings → API Keys**.

- Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- Copy the **publishable key** (`sb_publishable_…`) →
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Do **not** copy the secret key or the legacy `service_role` key. SHORTLIST never
needs them in the frontend, and putting one in a `NEXT_PUBLIC_*` variable would
expose full database access to every visitor.

Then create your local environment file:

```bash
cp .env.example .env.local
```

Fill it in:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`NEXT_PUBLIC_*` values are inlined at build time, so **restart the dev server**
after editing `.env.local`.

## 3. Configure redirect URLs

Open **Authentication → URL Configuration**.

**Site URL**

```
http://localhost:3000
```

**Redirect URLs** — add every origin you will use:

```
http://localhost:3000/auth/callback
https://your-production-domain.com/auth/callback
```

Vercel preview deployments change hostnames on every build. If you want preview
auth to work, add a wildcard entry such as
`https://*-your-team.vercel.app/auth/callback` and treat preview auth as
non-production.

If these entries are missing, Supabase silently falls back to the Site URL and
the user lands on the homepage without a session.

## 4. Apply the database migration

Two migrations must be applied:

1. `supabase/migrations/20261128000000_create_profiles.sql` — Milestone 1
   (`public.profiles`, RLS, signup trigger)
2. `supabase/migrations/20261128000001_add_candidate_and_organization_identity.sql`
   — Milestone 2 (candidate profiles, skills, experience, education, projects,
   organizations, organization members, RLS policies, `create_organization` RPC)

### Option A — Dashboard SQL editor (simplest)

1. Open **SQL Editor → New query**.
2. Paste the contents of migration 1, then run it.
3. Paste the contents of migration 2, then run it.

Both scripts are idempotent: they use `create table if not exists`,
`create or replace function`, and `drop … if exists` before creating policies
and triggers, so re-running them is safe.

### Option B — Supabase CLI

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

The project ref is the subdomain of your project URL. The linked project must
be `shortlist-dev` (ouptyarlezmfdtfrqmwq), not `jobfit-ai`.

### Verify

In the SQL editor:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public';
```

Expected tables: `profiles`, `candidate_profiles`, `candidate_skills`,
`candidate_experiences`, `candidate_education`, `candidate_projects`,
`organizations`, `organization_members`.

All should show `rowsecurity = true`.


## 5. Email confirmation

**Authentication → Sign In / Providers → Email** controls confirmation.

- **Confirm email ON** (recommended, and the default): after signup the app shows
  "Check your email" and the account is activated by the link.
- **Confirm email OFF**: signup returns a session immediately and the user is
  redirected to `/account`.

SHORTLIST handles both. It does not assume a session exists after signup.

### Email templates

`/auth/callback` accepts two link formats:

- `?code=…` — produced by the default `{{ .ConfirmationURL }}` templates (PKCE).
- `?token_hash=…&type=…` — produced by custom templates.

The `code` flow depends on a PKCE verifier cookie stored in the browser that
started the signup. If a user opens the email on a different device or browser,
that cookie is missing and confirmation fails. The `token_hash` flow has no such
dependency and is more robust.

To use it, edit **Authentication → Email Templates → Confirm signup**:

```html
<h2>Confirm your signup</h2>
<p>Follow this link to confirm your account:</p>
<p>
  <a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&amp;type=email">
    Confirm your email
  </a>
</p>
```

And **Reset password**:

```html
<h2>Reset your password</h2>
<p>Follow this link to choose a new password:</p>
<p>
  <a
    href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&amp;type=recovery&amp;next=/reset-password"
  >
    Reset password
  </a>
</p>
```

Make sure **Site URL** matches the origin users actually visit, because
`{{ .SiteURL }}` is expanded from that setting.

## 6. Test the flows

Start the app:

```bash
npm run dev
```

Then verify each path:

1. **Signup** — `/signup`, submit a real address. You should see the "Check your
   email" screen.
2. **Confirmation** — open the email link. You should land on `/account` with
   "Signed in".
3. **Sign out** — the button on `/account` returns you to `/`.
4. **Login** — `/login` with the same credentials lands on `/account`.
5. **Wrong password** — shows a single generic error, not a provider stack trace.
6. **Forgot password** — `/forgot-password` always reports success (this prevents
   account enumeration), and the email arrives if the account exists.
7. **Reset password** — the link lands on `/reset-password`, the new password is
   accepted, and you are asked to sign in again.
8. **Protected route** — visiting `/account` while signed out redirects to
   `/login`.
9. **Profile row** — in the SQL editor:

   ```sql
   select id, full_name, created_at from public.profiles;
   ```

   A row should exist for the new user with the name entered at signup.

10. **RLS check** — signed in as user A, you must not be able to read user B's
    row. Test from the browser console or with the anon key and two accounts.

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
| ------- | ------------ | --- |
| Auth screens show the "Connect Supabase" notice | Env values missing or invalid | Fill `.env.local`, restart `npm run dev` |
| "Authentication is not configured" after submit | Same as above; the server action re-checks | Same |
| Email link lands on `/` with no session | Redirect URL not allow-listed | Add `<origin>/auth/callback` under Authentication → URL Configuration |
| "link has expired or is invalid" on reset | Link reused, expired, or opened in another browser with the `code` flow | Request a new link; switch templates to `token_hash` |
| `profiles` insert fails on signup | Trigger missing | Re-run the migration |
| User can read another user's profile | RLS or grants missing | Re-run the migration and confirm policies exist |
| Build fails locally but passes in CI | A stray `.env.local` with malformed values | Fix or remove it; CI builds without any env file |

## 8. What this migration does not do

- No seed data, no fake users, no fake jobs.
- No storage buckets. Avatar uploads are not part of Milestone 1.
- No role column. Authorization roles arrive with the dashboards milestone and
  must be server-controlled.
