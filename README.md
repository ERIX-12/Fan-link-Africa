# FANLINK AFRICA

**Your Match. Your City. Your Experience.**

FANLINK AFRICA is an independent supporter-services marketplace for accommodation, transport, food, tourism and local experiences across East Africa. It is not affiliated with CAF or tournament organisers.

## Application architecture

- `apps/web` — responsive Next.js 15 Progressive Web App (PWA).
- `apps/api` — NestJS API, Prisma data layer and transactional booking workflows.
- Database — Neon PostgreSQL.
- Hosting — Vercel frontend and API projects.

## Install on phones and desktops

FANLINK AFRICA is distributed as an installable PWA. After the production site is deployed over HTTPS:

- **Android / Chrome:** open the site, select **Install app** in the app prompt or browser menu, and confirm.
- **iPhone / iPad:** open the site in Safari, tap **Share**, then **Add to Home Screen**.
- **Desktop Chrome / Edge:** open the site and select the install icon in the address bar or **Install app** from the browser menu.

The web build generates 192px and 512px PNG app icons, serves a web app manifest and registers a service worker for an offline shell fallback. Marketplace data and account actions still require an internet connection.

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
