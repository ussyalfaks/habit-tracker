# Habit Tracker PWA

A mobile-first Progressive Web App for tracking daily habits and building streaks. Built as the Stage 3 frontend implementation task — implemented strictly against the provided Technical Requirements Document.

## Project overview

Users can:

- sign up with email and password
- log in and log out
- create, edit, and delete habits
- mark a habit complete for today (and unmark it)
- view a visible current streak
- reload the app and retain saved state
- install the app as a PWA
- load the cached app shell offline after the app has been loaded once

The app is intentionally local-only: persistence lives in `localStorage`, and authentication is local and deterministic (no remote DB, no remote auth).

## Tech stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** for styling
- **Vitest** + **React Testing Library** for unit & integration tests
- **Playwright** for end-to-end tests
- A hand-rolled service worker + manifest for PWA support

## Setup

```bash
npm install
# Once, to install Playwright's browser:
npx playwright install --with-deps chromium
```

Requires Node 18.18+ (Node 20+ recommended).

## Run

```bash
npm run dev      # development server on http://localhost:3000
npm run build    # production build
npm run start    # production server (used by Playwright)
```

## Tests

| Command | What it runs |
|---|---|
| `npm run test:unit` | Vitest unit tests in `tests/unit` with coverage report |
| `npm run test:integration` | Vitest integration tests in `tests/integration` |
| `npm run test:e2e` | Playwright tests in `tests/e2e` (boots `npm run start` automatically) |
| `npm test` | Runs all three sequentially |

The unit-test coverage report is written to `coverage/` (HTML at `coverage/index.html`, LCOV at `coverage/lcov.info`).

Coverage threshold: **≥ 80% line coverage for files in `src/lib`** (enforced by Vitest config).

## Local persistence structure

All persistence uses `localStorage` under three namespaced keys (TRD §5):

| Key | Shape |
|---|---|
| `habit-tracker-users` | `User[]` — `{ id, email, password, createdAt }` |
| `habit-tracker-session` | `Session \| null` — `{ userId, email }` |
| `habit-tracker-habits` | `Habit[]` — `{ id, userId, name, description, frequency: 'daily', createdAt, completions: string[] }` |

`completions` are unique ISO calendar dates in `YYYY-MM-DD` format.

The storage adapter (`src/lib/storage.ts`) is the single source of truth for reading/writing these keys; everything else goes through it.

## PWA implementation

- `public/manifest.json` declares `name`, `short_name`, `start_url`, `display`, `background_color`, `theme_color`, and 192/512 icons.
- `public/sw.js` is a small custom service worker that:
  - precaches the app shell on `install`
  - uses a network-first strategy for navigation requests with a cache fallback
  - uses stale-while-revalidate for other same-origin GETs
  - never crashes hard when offline (returns a minimal HTML fallback as a last resort)
- The service worker is registered on the client by `src/components/shared/ServiceWorkerRegistrar.tsx`, mounted from the root layout.
- Icons are 192×192 and 512×512 PNGs in `public/icons/`.

## Project structure

```
src/
  app/
    layout.tsx
    page.tsx                # / — splash, then redirect
    globals.css
    login/page.tsx          # /login
    signup/page.tsx         # /signup
    dashboard/page.tsx      # /dashboard (protected)
  components/
    auth/
      LoginForm.tsx
      SignupForm.tsx
    dashboard/
      DashboardView.tsx
    habits/
      HabitCard.tsx
      HabitForm.tsx
    shared/
      ServiceWorkerRegistrar.tsx
      SplashScreen.tsx
  lib/
    auth.ts                 # signup, login, logout
    date.ts                 # YYYY-MM-DD helpers
    habits.ts               # toggleHabitCompletion, createHabit, editHabit
    slug.ts                 # getHabitSlug
    storage.ts              # localStorage adapter (STORAGE_KEYS)
    streaks.ts              # calculateCurrentStreak
    validators.ts           # validateHabitName, validateEmail, validatePassword
  types/
    auth.ts                 # User, Session
    habit.ts                # Habit
public/
  manifest.json
  sw.js
  icons/icon-192.png
  icons/icon-512.png
tests/
  setup.ts                  # Vitest setup (jest-dom, cleanup, localStorage reset)
  unit/
    slug.test.ts
    validators.test.ts
    streaks.test.ts
    habits.test.ts
  integration/
    auth-flow.test.tsx
    habit-form.test.tsx
  e2e/
    app.spec.ts
```

## How tests map to the TRD

Each required test file targets a specific contract from the TRD:

| Test file | Verifies (per TRD) |
|---|---|
| `tests/unit/slug.test.ts` (`describe('getHabitSlug', …)`) | §9 Slug rules — lowercasing, trimming/collapsing whitespace, removing non-alphanumeric chars except hyphens. |
| `tests/unit/validators.test.ts` (`describe('validateHabitName', …)`) | §9 Validator rules — empty/over-60-char rejection messages, trimmed valid value. |
| `tests/unit/streaks.test.ts` (`describe('calculateCurrentStreak', …)`) | §9 Streak rules — empty input, today-not-completed, consecutive days, dedupe, broken streak on missing day. |
| `tests/unit/habits.test.ts` (`describe('toggleHabitCompletion', …)`) | §9 Habit toggle rules — add/remove date, no mutation, no duplicates. |
| `tests/integration/auth-flow.test.tsx` (`describe('auth flow', …)`) | §11 Auth rules + §10 form test ids — signup creates session, duplicate signup error, login stores session, invalid login error. |
| `tests/integration/habit-form.test.tsx` (`describe('habit form', …)`) | §10 + §12 — empty-name validation, create renders in list, edit preserves immutable fields (`id`, `userId`, `createdAt`, `completions`), delete requires `confirm-delete-button`, completion toggle updates streak. |
| `tests/e2e/app.spec.ts` (`test.describe('Habit Tracker app', …)`) | §4 routing, §5 persistence, §11 auth, §12 habit behavior, §13 PWA — splash + redirect, route protection, signup/login/logout, create habit, toggle completion, persistence on reload, offline app shell. |

Test titles match the TRD §16 requirements exactly. Console output for unit + integration runs will show combinations like:

```
getHabitSlug > returns lowercase hyphenated slug for a basic habit name
auth flow > submits the signup form and creates a session
Habit Tracker app > persists session and habits after page reload
```

## Trade-offs and limitations

- **Local auth is deliberately insecure.** Passwords are stored in plaintext in `localStorage`, per the TRD’s scope. This is acceptable for the stage but obviously not for production — replacing this with a real auth provider would be the first thing to change.
- **Splash duration is hard-coded** to 900ms (within the TRD’s 800–2000ms target). It could be adapted to wait on a real boot signal in a richer app.
- **Frequency is `'daily'` only.** The TRD only requires daily, so the frequency `<select>` is locked to that value; the UI is structured so a future weekly/custom option is a small change.
- **Streak math is timezone-aware** by using local `YYYY-MM-DD` for "today" and UTC arithmetic for day stepping — this is deterministic but might disagree with users near midnight UTC. A user-facing app would let the user pick a timezone.
- **Offline strategy is intentionally simple.** The service worker covers the app shell and same-origin GETs but does not attempt sync of habit changes — `localStorage` is purely local, so there’s nothing to sync.
- **Edit form preserves immutable fields by construction.** `editHabit` in `src/lib/habits.ts` always overwrites `id`, `userId`, `createdAt`, `completions`, and `frequency` with the originals, so no UI accident can change them.

## Required test ids (quick reference)

`splash-screen`, `auth-login-email`, `auth-login-password`, `auth-login-submit`, `auth-signup-email`, `auth-signup-password`, `auth-signup-submit`, `dashboard-page`, `empty-state`, `create-habit-button`, `habit-form`, `habit-name-input`, `habit-description-input`, `habit-frequency-select`, `habit-save-button`, `habit-card-{slug}`, `habit-streak-{slug}`, `habit-complete-{slug}`, `habit-edit-{slug}`, `habit-delete-{slug}`, `confirm-delete-button`, `auth-logout-button`.

## Deployment

The app is a standard Next.js 14 App Router project with no server-side data dependencies. It deploys on Vercel out of the box — no env vars are required. A typical workflow:

```bash
vercel --prod
```

…or push to a GitHub repo connected to Vercel. After deployment, paste the live URL into the submission.
