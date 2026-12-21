# FANLINK AFRICA

**Your Match. Your City. Your Experience.**

FANLINK AFRICA is an independent supporter-services marketplace for accommodation, transport, food, tourism and local experiences across East Africa. It is not affiliated with CAF or tournament organisers.

## Application architecture

- `apps/web` — responsive Next.js 15 Progressive Web App (PWA).
- `apps/api` — NestJS API, Prisma data layer and transactional booking workflows.
- Database — Neon PostgreSQL.
- Hosting — Render web services (Frankfurt region); frontend and API are separate services.

## Install on phones and desktops

FANLINK AFRICA is distributed as an installable PWA. After the production site is deployed over HTTPS:

- **Android / Chrome:** open the site, select **Install app** in the app prompt or browser menu, and confirm.
- **iPhone / iPad:** open the site in Safari, tap **Share**, then **Add to Home Screen**.
- **Desktop Chrome / Edge:** open the site and select the install icon in the address bar or **Install app** from the browser menu.

The web build generates 192px and 512px PNG app icons, serves a web app manifest and registers a service worker. It caches the app shell and a limited set of public catalogue GET responses (listings, cities and destinations) for read-only offline fallback. Cached catalogue data can be stale and must not be used as confirmation of availability, prices or reservations. Authentication, profiles, bookings, admin and business-owner endpoints are never cached; those actions require a live API and database.

## Application routes

| Area | Routes |
|---|---|
| Public marketplace | `/`, `/discover`, `/discover/[id]`, `/help` |
| Supporter account | `/login`, `/register`, `/dashboard`, `/dashboard/bookings`, `/dashboard/saved`, `/dashboard/profile` |
| Business workspace | `/business`, `/business/register`, `/business/portal`, `/business/listings`, `/business/bookings`, `/business/availability`, `/business/insights` |
| Corporate partners | `/partners`, `/partners/portal`, `/partners/campaigns`, `/partners/reports` |
| Administration | `/admin`, `/admin/businesses`, `/admin/listings`, `/admin/users`, `/admin/finance`, `/admin/support`, `/admin/audit`, `/admin/partner-campaigns` |

## Core workflows

- Supporters can create accounts, sign in, update profile details and passwords, save published listings, create inventory-backed reservation holds, review booking history and cancel unpaid holds.
- Businesses can apply for verification, create draft listings, submit listings for moderation, update available inventory and review reservations tied to their business.
- Administrators can review businesses and listings, activate accounts, review partner campaign proposals, manage support tickets, inspect ledger records and review audit activity.
- Corporate partners can create campaign proposals, submit them for review and view live proposal status and planned budget reports.

## Booking and payment boundary

A reservation currently creates a **15-minute inventory hold**. Expired and cancelled pending holds release inventory transactionally. Payment collection, refunds and paid booking confirmation are intentionally not enabled; a pending reservation is not a paid or confirmed booking. Do not collect or send funds through this preview.

## First administrator bootstrap

The database seed can create the first active administrator when both environment variables are present:

- `FANLINK_ADMIN_EMAIL`
- `FANLINK_ADMIN_PASSWORD` (16–128 characters)
- Optional display name: `FANLINK_ADMIN_NAME`

Run the seed only after migrations have been applied to the intended database. It creates the account only when the email does not already exist and refuses to elevate an existing non-admin account. Never commit these values to source control.

## Local development

Prerequisites: Node.js 22, pnpm 10+, PostgreSQL and the environment variables documented in `.env.example`.

1. Copy `.env.example` to `.env` and set non-placeholder secrets.
2. Install dependencies: `pnpm install`.
3. Generate Prisma Client: `pnpm db:generate`.
4. Apply local migrations: `pnpm --filter @fanlink/api prisma:migrate`.
5. Seed locations, categories and (optionally) the first administrator: `pnpm --filter @fanlink/api exec prisma db seed`.
6. Start the workspace: `pnpm dev`.

## Validation and release gates

- `pnpm --filter @fanlink/api exec prisma validate`
- `pnpm lint`
- `pnpm test`
- `pnpm build`
- `pnpm --filter @fanlink/web screenshots` — capture all routes at desktop and mobile viewports while the web server is running.

Production release requires passing CI, reviewing and applying all pending Neon migrations to the production branch, validating API/database workflows, browser-based responsive screenshots and installation checks on real devices. Do not claim release readiness until those checks are complete.


## Resilience and fallback boundaries

- Public destination pages fall back to the built-in curated destination guide when the live destination endpoint is unavailable. External links and provider information must be independently confirmed before travel.
- Discover and business onboarding can use previously fetched public listings/city options from local browser storage when the live API is unavailable. These are labelled as potentially stale and are not booking confirmations.
- The service worker uses network-first caching for public catalogue GET endpoints only. It deliberately excludes account, authentication, reservation, business management and administration data.
- API readiness checks PostgreSQL and returns HTTP 503 when the database is unavailable. This is detection, not database failover.
- Reservation creation uses database transactions and idempotency keys. Clients must retry with the same key after an ambiguous network failure; never create a fresh key for a retry of the same user action.
- Resend remains the configured email provider. Delivery failure is surfaced; there is no second provider or durable delivery queue configured.
- Render free web services and the configured Neon database do not constitute multi-region high availability. Configure and test database point-in-time recovery/backups, a second API instance or failover target, external uptime alerting and a durable email outbox before claiming disaster recovery.
