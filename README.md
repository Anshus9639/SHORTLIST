# SHORTLIST

A technical hiring marketplace that connects startups with engineers who can
actually do the work. This repository currently contains **Milestone 1 —
Foundation**: the brand, design system, marketing site, authentication
foundation, and database groundwork.

> Status: foundation only. Jobs, profiles, dashboards, applications, pipelines,
> assessments, AI matching, payments, and admin tooling are **not built yet**.
> See [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).

---

## What exists today

- A responsive, dark, premium landing page (hero, eight technical domains,
  candidate/startup flows, philosophy, final CTA, footer).
- Real authentication screens: sign up, log in, forgot password, reset password,
  email-confirmation callback, and a temporary `/account` page that proves the
  session works.
- Supabase Auth wired through `@supabase/ssr` with Next.js 16 `proxy.ts` session
  refresh, server-side `getClaims()` verification, and Zod-validated server
  actions.
- A single `profiles` table with row-level security and a signup trigger.
- CI that lints, typechecks, and builds without any Supabase credentials.

## Stack

| Layer      | Choice                                              |
| ---------- | --------------------------------------------------- |
| Framework  | Next.js 16.4 (App Router, Cache Components, Turbopack) |
| Language   | TypeScript, strict mode                             |
| UI         | React 19, Tailwind CSS v4, Radix primitives, Lucide |
| Auth / DB  | Supabase (Postgres, Auth, `@supabase/ssr`)          |
| Validation | Zod 4 + React Hook Form                             |
| CI         | GitHub Actions                                      |
| Hosting    | Vercel (target)                                     |

## Quick start

Requirements: Node.js 20.9+ and npm 10+.

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev
```

Open <http://localhost:3000>.

Without Supabase credentials the marketing site works normally and the auth
screens render an explicit "Connect Supabase" setup notice instead of pretending
to accept a login. That is intentional.

Full Supabase setup (project, keys, redirect URLs, migration):
[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

## Environment variables

Copy `.env.example` to `.env.local`. Only public values belong here — never a
service-role or secret key.

| Variable                               | Required | Purpose                                |
| -------------------------------------- | -------- | -------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | yes      | Supabase project URL                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes      | Supabase publishable key (`sb_publishable_…`) |
| `NEXT_PUBLIC_APP_URL`                  | yes      | Absolute origin used in auth redirects |

## Scripts

```bash
npm run dev        # local dev server
npm run lint       # ESLint
npm run typegen    # generate Next.js route types
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run start      # serve the production build
```

## Routes

| Route              | Purpose                                      |
| ------------------ | -------------------------------------------- |
| `/`                | Landing page                                 |
| `/signup`          | Create an account                            |
| `/login`           | Sign in                                      |
| `/forgot-password` | Request a reset link                         |
| `/reset-password`  | Set a new password after the email link      |
| `/auth/callback`   | Supabase code/token exchange (route handler) |
| `/account`         | Temporary authenticated landing + sign out   |

## Project structure

```
src/
  app/
    (marketing)/       # public marketing routes and layout
    (auth)/            # login, signup, password flows
    account/           # temporary authenticated page
    auth/callback/     # Supabase redirect handler
  components/
    auth/              # auth forms + setup notice
    layout/            # navbar, footer
    marketing/         # landing sections
    shared/            # container, logo, form field, alerts
    ui/                # button, input, label, card, separator
  config/              # env + site metadata
  lib/
    auth/              # server actions, errors, validation helpers
    supabase/          # browser, server, proxy clients
    validation/        # Zod schemas
  proxy.ts             # Next.js 16 session refresh entry point
supabase/migrations/   # SQL migrations
docs/                  # architecture, setup, status
```

## Documentation

- [docs/FOUNDATION.md](docs/FOUNDATION.md) — architecture and design decisions
- [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) — project, keys, redirects, migration
- [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md) — what is done, what is not

## Scope discipline

Milestone 1 stops at the foundation. Nothing in the UI advertises features that
do not exist: there are no fake job listings, no placeholder dashboards, and no
links to unbuilt pages.
