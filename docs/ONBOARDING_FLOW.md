# Onboarding Flow

SHORTLIST onboarding supports two independent user contexts: candidate and
employer. A user can have one, both, or neither, and can add either at any time.

## Entry Points

| Route | Condition | Behavior |
|-------|-----------|----------|
| `/` | Any | Marketing landing page |
| `/onboarding` | Authenticated, no contexts | Choose candidate or employer |
| `/onboarding` | Authenticated, has contexts | Redirects to workspace |
| `/candidate/onboarding` | Authenticated | Create candidate profile |
| `/employer/onboarding` | Authenticated | Create company profile |

## Journey A: Candidate

1. User signs up or logs in
2. If no contexts exist, user is redirected to `/onboarding`
3. User selects "I'm looking for technical opportunities"
4. User is routed to `/candidate/onboarding`
5. Multi-section form:
   - Personal introduction (headline, summary, location, country)
   - Technical background (experience level, availability)
   - Technical skills (name, proficiency, years, primary)
   - Education (institution, degree, field, dates)
   - Experience (company, title, dates, current)
   - Projects (title, description, technologies, URLs)
6. Form submits via Server Action; data is saved to Supabase
7. User is redirected to `/candidate/profile`

### Re-onboarding

A candidate-only user who later wants to create an employer context can
navigate to `/onboarding` and select the employer option. Their candidate
profile is preserved.

## Journey B: Startup Owner

1. User signs up or logs in
2. If no contexts exist, user is redirected to `/onboarding`
3. User selects "I'm hiring technical talent"
4. User is routed to `/employer/onboarding`
5. Form collects:
   - Company name (required)
   - Company slug (required, unique, lowercase)
   - Website, description, industry, company size, headquarters, logo URL
6. Form submits via Server Action which calls the `create_organization` RPC
7. Organization and owner membership are created atomically
8. User is redirected to `/employer/company`

### Re-onboarding

An employer-only user who later wants to create a candidate profile can
navigate to `/onboarding` and select the candidate option. Their organization
memberships are preserved.

## Journey C: One User, Both Contexts

1. User already has a candidate profile
2. User navigates to `/onboarding`
3. User selects "I'm hiring technical talent"
4. User creates a company via `/employer/onboarding`
5. Candidate profile data remains unchanged
6. Both contexts appear in `/workspace`
7. User can switch between `/candidate/profile` and `/employer/company`

## Workspace Selection

`/workspace` lists all available contexts and lets the user select their
working context:

- Candidate profile card → `/candidate/profile`
- Employer workspace card → `/employer/company`

If only one context exists, `/workspace` redirects directly to it.

## State Tracking

Onboarding completion is tracked through real database records:

- Candidate context exists if `candidate_profiles` has a row for the user
- Employer context exists if `organization_members` has an active row for the user

No localStorage is used for onboarding state.

## Rate Limiting

Supabase applies rate limits to authentication-related requests. Automated
browser testing should avoid repeated signup, login, or password reset requests.
