# Northbridge Education — website

A polished website for an education-admissions consulting service: original
brand, copy, layout and imagery, helping students and families explore study
options and book a free consultation. The visual style uses a futuristic
navy/indigo/cyan palette with gradient mesh heroes and Space Grotesk display
type.

> Fee ranges shown on the site are indicative. Always confirm exact tuition,
> scholarships and entry requirements with the institution. The site makes no
> admission or visa guarantee — those decisions rest with institutions and
> government authorities.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (bound to 0.0.0.0, preview-friendly)
npm run server     # auth API server on http://localhost:8787 (see "Accounts & authentication")
npm run build      # type-checks (tsc -b) then builds to dist/
npm run preview    # serves the production build
npm run typecheck  # TypeScript only
npm test           # auth server tests (registration, login, sessions, reset, validation)
```

Requires Node 18+ (tested on Node 22).

## Pages

| Route | Page |
|---|---|
| `/` | Home — hero, "choose your path" tabs, services overview, destinations, how it works, journey carousel, FAQ accordion, contact details, CTA |
| `/about` | Mission, principles, adviser roles, approach timeline |
| `/services` | Six services (deep-linkable `#s1`–`#s6`), explicit "what we will not do" boundaries |
| `/study-options` | Searchable/filterable programme catalogue (country, level, mode, intake, sort) with loading / empty / error (retry) states |
| `/how-it-works` | Five-step student journey, first-call checklist, stage timelines |
| `/success-stories` | Example journeys (carousel + full list) |
| `/resources` | Searchable, area-filterable guidance topics with checklists and an in-page reader (`?guide=…`) |
| `/contact` | Consultation booking form (see below) |
| `/login`, `/signup` | Sign in / create account (see below) |
| `/forgot-password`, `/reset-password` | Password reset request / set a new password |
| `/dashboard` | Account page (**sign-in required**) |
| `/admin/login`, `/admin` | Admin sign-in and dashboard (**admin only**, see below) |
| `/privacy`, `/terms` | Privacy policy and terms of use |
| `*` | 404 page |

## Interactive behaviour

- **Consultation form** (`/contact`): name, email, phone, study interest
  (datalist suggestions), preferred destination, study mode, **date picker**
  (next 12 open days, Sundays closed) and **time slots** (some unavailable per
  day), optional message, consent checkbox. Validation runs on blur and
  submit; errors are inline, announced with `role="alert"`, focus moves to
  the first invalid field. On success the confirmation reads "Thank you —
  your request has been recorded" and shows a booking reference plus a
  summary of the details entered. Recorded requests are listed in the
  sidebar.
- **Study options**: live search + filters + sorting, result count
  (`aria-live`), empty state with "clear filters", error state with retry,
  and `?country=` deep links from the destination cards.
- **Resources**: live search + area filter, empty state, guide reader view with checklist.
- **FAQ accordion**: native buttons with `aria-expanded`/`aria-controls`,
  keyboard-operable, with a topic filter.
- **Journey carousel**: prev/next buttons, dot tabs, arrow-key/Home/End
  navigation, pauses on hover/focus, polite live-region announcements.
- **Path tabs** (home): School pathways / Engineering & tech / Business & management /
  Study abroad panels with images, deep-linking into filtered study options. Arrow-key,
  Home and End navigation with roving tabindex.
- **Images**: every image renders through `SmartImage`, which falls back to a designed
  gradient placeholder on error — broken-image icons never appear. Meaningful images
  have descriptive alt text; decorative images use empty alt.
- **Navigation**: sticky header with active-link state, mobile menu
  (Escape to close, focus returned to the toggle), skip-to-content link,
  breadcrumbs, and hash-aware scrolling (`/services#s3`).

## Accounts & authentication

Real email/password accounts backed by a small Node server in `server/`
(no framework, one dependency — `nodemailer`, used only when SMTP is set):

```bash
npm run server   # API on :8787 — Vite proxies /api to it in dev
npm run dev      # site on :5173, as usual
```

- **Pages**: `/signup`, `/login`, `/forgot-password`, `/reset-password`
  (token from the email link), and `/dashboard` (protected — signed-out
  visitors are redirected to sign-in with a return path; an expired
  session is explained on the login page). The header switches between
  *Sign in / Sign up* and an account menu (Dashboard, Sign out). Password
  fields have show/hide toggles; forms validate on the client and the
  server, block duplicate submissions, and surface loading, error,
  network-failure and success states accessibly.
- **API** (`src/lib/authApi.ts`): `POST /api/auth/register|login|logout|forgot-password|reset-password`,
  `GET /api/auth/me`. The session is an **HttpOnly cookie** — the frontend
  never stores tokens; `AuthContext` just mirrors "who am I". Sign-in
  persists across refreshes and signs out after 7 days or on logout.
- **Security**: passwords are salted and hashed with scrypt on the server
  (never stored or transmitted in plain text, never sent to the frontend);
  session and reset tokens are stored only as SHA-256 hashes; login is
  rate-limited; POSTs require a custom header (CSRF guard); reset tokens
  are single-use and expire after one hour; resetting a password revokes
  all sessions. User records persist as JSON in `server/data/auth-store.json`
  (mode 0600, git-ignored) — swap `server/server.mjs`'s store for a real
  database before heavy production use.
- **Tests**: `npm test` runs `server/auth.test.mjs` (Node's built-in runner)
  against a throwaway store and a fake mailer: validation, duplicate
  registration, wrong-password handling, session cookie behaviour,
  logout, single-use reset tokens, and the no-mail 503 path.

### Configuration still needed for production

Password-reset email works only when SMTP is configured; until then the
forgot-password endpoint honestly returns `503 MAIL_NOT_CONFIGURED` and the
UI asks users to contact us instead. The server automatically loads a
project-root `.env` file on startup (`cp .env.example .env` to create one;
real environment variables take precedence, and `.env` is git-ignored).
At startup it logs whether SMTP is enabled, disabled, or incomplete —
naming any missing/invalid variable, never values. Set:

| Variable | Purpose |
|---|---|
| `SMTP_HOST`, `SMTP_PORT` (587), `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Outgoing mail for reset links |
| `APP_URL` | Public base URL used in reset-link emails (default `http://localhost:5173`) |
| `PORT` | API port (default `8787`) |
| `DATA_DIR` | Where `auth-store.json` lives (default `server/data/`) |
| `NODE_ENV=production` | Marks session cookies `Secure` — requires HTTPS in front of the API |

In production, serve the built site and the API behind one origin (or a
reverse proxy), so `/api` reaches `server/server.mjs` without code changes.

### Admin account & dashboard

There is exactly one privileged role (`admin`) on top of regular accounts.
No admin credentials are hardcoded anywhere — the server operator creates
the first admin from environment variables:

```bash
# 1. Add to .env (see .env.example):
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<a long, unique password>
ADMIN_NAME=Your Name            # optional

# 2. Seed (idempotent — safe to re-run; also automatic on server start):
npm run seed:admin

# 3. Start both servers, then open /admin/login in the browser.
```

- **Admin sign-in:** `/admin/login` uses the same session auth as regular
  users; non-admin accounts are signed straight back out with an explanation.
- **Dashboard:** `/admin` (also `/admin/dashboard`) shows total registered
  users, currently active users/sessions, admins, 7-day sign-ups, and a user
  table (name, email, role, joined, last sign-in, active-now). Statuses come
  from the live session store (expired sessions are pruned first).
- **Authorization is server-side:** `GET /api/admin/stats` and
  `GET /api/admin/users` return 401 without a session and 403 for non-admin
  accounts, regardless of what the UI shows. Responses never include password
  hashes or session tokens.
- **Promoting an existing user:** set `ADMIN_EMAIL` to their account email
  and restart/`npm run seed:admin` — the account gains the admin role (its
  password is unchanged). To create a *separate* admin, use a fresh email.
- **Remove admin access:** there is no UI for it yet — edit the store file
  (`server/data/auth-store.json`) while the server is stopped and delete
  `"role": "admin"` from that user (or set it to `"user"`).

## Accessibility

Semantic landmarks and heading order, labelled controls with
`aria-describedby` wiring for hints/errors, visible focus rings, sufficient
colour contrast, `prefers-reduced-motion` support (CSS + JS), and alt text on
meaningful imagery. Reveal-on-scroll animations are brief and disable
automatically for reduced-motion users.

## Project structure

```
src/
  components/   Header, Footer, Logo, Button, Icon, Accordion, Carousel,
                JourneyCarousel, PathTabs, SmartImage, FaqSection, CtaBand, FormField,
                PasswordField (show/hide toggle), ProtectedRoute,
                StatusMessage (loading/empty/error/success), Reveal, Breadcrumbs
  context/      AuthContext — session state backed by the /api/auth/* endpoints
  data/         site.ts (brand, services, FAQs, adviser roles, steps)
                studyOptions.ts, journeys.ts, guides.ts, contactOptions.ts
  lib/          format.ts, validation.ts (incl. the request-recording helper),
                useReducedMotion.ts
  pages/        one component per route
  styles/       tokens.css, global.css, components.css, pages.css
public/images/  22 original images (every programme listing has a distinct image) + designed SVG fallback
```

## Connecting the form to a CRM

Request recording is isolated in `src/lib/validation.ts`:

- `submitConsultationRequest(payload)` records a request and returns
  `{ ok, reference, message }`. Point it at the admissions CRM endpoint
  (for example with `fetch`) when the endpoint is available, keeping the
  same return shape so the confirmation UI needs no changes.
- `loadRecordedRequests()` / `clearRecordedRequests()` back the
  "your recorded requests" sidebar.
- `StudyOptionsPage` loads listings through `fetchOptions()` — swap in the
  catalogue API there; the loading/empty/error UI is already built.
- All copy and data live in `src/data/*`, so content can move to a CMS
  without touching components.

Before adding any outcome content, publish only genuine, consented client
feedback with dates, source every figure to the institution concerned, and
never add admission or visa guarantees.
