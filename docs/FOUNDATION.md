# Foundation architecture

This document explains how the Milestone 1 foundation is put together and why.
It is the reference for anyone extending SHORTLIST in later milestones.

## 1. Scope

Milestone 1 delivers:

- Project scaffolding, tooling, and CI.
- Brand identity and a dark design system.
- A responsive marketing landing page.
- Authentication: sign up, log in, forgot password, reset password, email
  confirmation callback.
- Supabase integration through `@supabase/ssr`.
- The initial database migration (`profiles` + RLS).
- Environment configuration and documentation.

Deliberately out of scope: job listings, candidate/company dashboards,
portfolios, applications, pipelines, AI matching, resume parsing, assessments,
payments, subscriptions, and admin tooling.

## 2. Rendering model

Next.js 16 runs with `cacheComponents: true` and `partialPrefetching: true`.

The practical consequences:

- Any component that reads request data (`cookies()`, `headers()`,
  `searchParams`) must sit inside a `<Suspense>` boundary, a route handler, or a
  Server Action. Otherwise the build fails with a blocking-prerender error.
- Any use of the current time (`new Date()`) must be cached or rendered at
  request time. The footer is a cached component (`"use cache"`) for this
  reason.
- Static routes are prerendered; `/auth/callback` and `/sitemap.xml` are dynamic.

`src/app/account/page.tsx` demonstrates the pattern: the page shell is static and
`<AccountContent />` — which reads cookies through the Supabase server client —
is wrapped in `<Suspense>` with a skeleton fallback.

## 3. Authentication architecture

```
Browser form (client component)
   │  React Hook Form + Zod (client validation)
   ▼
Server Action (src/lib/auth/actions.ts)
   │  "use server", re-validates with the same Zod schema
   ▼
Supabase server client (src/lib/supabase/server.ts)
   │  cookie-bound, publishable key only
   ▼
Supabase Auth
```

Key rules:

- **No secrets in the browser.** Only `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are used. There is no service-role key
  anywhere in this repository.
- **Server Actions are the trust boundary.** Client validation improves UX; the
  server re-parses every payload with Zod before touching Supabase.
- **Session verification uses `getClaims()`.** `getClaims()` validates the JWT
  signature locally against the project's JWKS instead of trusting an
  unverified `getSession()` payload.
- **`redirect()` is never wrapped in `try/catch`.** It throws a control-flow
  signal; catching it would swallow the navigation.
- **Errors are mapped, not leaked.** `src/lib/auth/errors.ts` converts Supabase
  error codes into short user-facing messages. Raw provider messages are not
  shown.

### Auth flows

| Flow             | Action                  | Result                                                       |
| ---------------- | ----------------------- | ------------------------------------------------------------ |
| Sign up          | `signUpAction`          | Creates user with `full_name` metadata; redirects to `/account` if a session exists, otherwise shows "check your email" |
| Log in           | `loginAction`           | `signInWithPassword`, then redirect to `/account`             |
| Forgot password  | `forgotPasswordAction`  | Sends reset email; always reports success to avoid account enumeration |
| Reset password   | `updatePasswordAction`  | Requires a valid session, updates the password, signs out, asks the user to log in again |
| Sign out         | `signOutAction`         | Clears the session and redirects home                         |

### Email confirmation

Signup sets `emailRedirectTo` to `/auth/callback?next=/account`. Password reset
uses `/auth/callback?next=/reset-password`.

`src/app/auth/callback/route.ts` supports both Supabase link styles:

- `?code=…` → `exchangeCodeForSession` (PKCE)
- `?token_hash=…&type=…` → `verifyOtp` (token-based email templates)

The `next` parameter is sanitized twice: `getSafeRedirectPath` rejects anything
that is not a single-slash relative path, and the handler re-checks the resolved
URL origin before redirecting. This blocks open-redirect attempts.

### Session refresh

Next.js 16 renamed `middleware.ts` to `proxy.ts`, and the exported function is
`proxy`. `src/proxy.ts` calls `updateSession` from
`src/lib/supabase/proxy.ts`, which:

1. Creates a response and a cookie-bound Supabase client.
2. Calls `auth.getClaims()` to refresh expired tokens.
3. Copies refreshed cookies and cache headers onto the response.

The matcher skips Next.js internals, static assets, and image files.

The proxy refreshes sessions but does not gate routes. Each protected page makes
its own decision: `/account` calls `getClaims()` and redirects to `/login` when
there is no valid session. Keeping authorization next to the data it protects
avoids a false sense of security from a matcher that can be bypassed by a new
route.

## 4. Design system

The visual language is deliberately narrow: near-black surfaces, hairline
borders, a cool off-white accent, monospace metadata, and generous spacing.

Tokens live in `src/app/globals.css` and are mapped onto shadcn/ui semantic
names so components stay portable:

| Semantic token       | Role                                        |
| -------------------- | ------------------------------------------- |
| `--background`       | Page background (`#08090B`)                 |
| `--surface`          | Raised panels and cards                     |
| `--muted`            | Subtle surface fill                         |
| `--muted-foreground` | Secondary text (`#9298A3`)                  |
| `--border`           | Hairline dividers                           |
| `--primary`          | Primary action / brand accent (`#D8E0FF`)   |
| `--accent`           | Highlight accent                            |
| `--success`          | Confirmation states                         |

Utility classes `bg-dot` (dot grid) and `bg-grid` (technical grid) provide the
background texture used across the marketing and auth surfaces.

Typography uses Geist Sans for prose and Geist Mono for labels, metadata, and
numeric annotations. Section eyebrows use uppercase monospace with wide
tracking.

### Components

- `src/components/ui/*` — shadcn-style primitives built on Radix (`button`,
  `input`, `label`, `card`, `separator`). Written by hand rather than generated
  so the dependency surface stays small and predictable.
- `src/components/shared/*` — cross-cutting pieces (`Container`,
  `SectionHeading`, `ShortlistLogo`, `AuthCard`, `FormField`, `PasswordInput`,
  `AuthAlert`).
- `src/components/marketing/*` — landing sections.
- `src/components/layout/*` — `Navbar` and `Footer`.

The navbar is intentionally static (not session-aware). Reading cookies in a
global header would force every marketing page into dynamic rendering for little
benefit in Milestone 1.

## 5. Database

One table, one trigger pair:

```sql
public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
)
```

Security model:

- RLS is enabled.
- `anon` has no table privileges at all.
- `authenticated` may `select` and `update`, but only rows where
  `auth.uid() = id` (both `USING` and `WITH CHECK`).
- There is no `insert` or `delete` grant: rows are created by the signup trigger
  and removed by the `auth.users` cascade.
- `handle_new_user()` is `SECURITY DEFINER` with `search_path = ''` and fully
  qualified object names, so it cannot be hijacked through schema shadowing.
- `set_updated_at()` is `SECURITY INVOKER` and only assigned to the update
  trigger.

There is no role or privilege column in Milestone 1. Any future role column must
be writable only by trusted server-side code, never directly by the client.

## 6. Configuration

`src/config/env.ts` centralizes environment handling:

- `getSupabaseConfig()` returns `null` when either value is missing or the URL is
  not absolute.
- `isSupabaseConfigured()` drives the auth setup notice and the callback guard.
- `requireSupabaseConfig()` throws a descriptive error for client factories.

Because these are `NEXT_PUBLIC_*` values they are inlined at build time, which is
why `.env.local` changes require a dev-server restart.

`src/config/site.ts` holds the canonical site name, description, and URL used by
metadata, Open Graph, `robots.ts`, and `sitemap.ts`.

## 7. CI

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests:

1. `npm ci`
2. `npm run lint`
3. `npm run typegen`
4. `npm run typecheck`
5. `npm run build`

No Supabase secrets are required. The build succeeds with no environment file
because every Supabase entry point is guarded by `isSupabaseConfigured()`.

## 8. Accessibility and UX conventions

- Every form field has a label, `aria-invalid` when invalid, and an
  `aria-describedby` pointing at its error or hint text.
- Password inputs have a labelled visibility toggle.
- Async submits disable the button and set `aria-busy`.
- Alerts use `role="alert"` for screen-reader announcement.
- The mobile navigation is a labelled disclosure with `aria-expanded` and
  `aria-controls`, and closes on `Escape`.
- Focus states use a visible ring on every interactive element.
- Layouts were checked at 320, 375, 768, and 1440 px with no horizontal
  overflow.

## 9. Extension points for later milestones

- Add new tables in `supabase/migrations/` with RLS enabled and explicit grants;
  never rely on default privileges.
- Add authenticated route groups (for example `(candidate)` and `(company)`)
  that call `getClaims()` inside a Suspense boundary or in their layout's
  server-side guard.
- Keep all Supabase writes behind Server Actions or route handlers so the
  publishable key remains the only client-side credential.
- When a session-aware navbar is needed, isolate the cookie read in a Suspense
  child rather than making the whole layout dynamic.
