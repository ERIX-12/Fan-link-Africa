# FANLINK AFRICA

**Your Match. Your City. Your Experience.**

A supporter-services marketplace starting in Uganda and designed for East African expansion. FANLINK AFRICA is an independent product and is not affiliated with CAF or tournament organisers.

> **Status:** active development. The frontend and initial API foundation build successfully, but provider verification, complete account lifecycle, payment processing, finance controls and production operations are not finished. Do not accept real bookings or funds yet.

## Current application

- `apps/web` — Next.js 15 supporter, business and informational screens.
- `apps/api` — NestJS API, Prisma/PostgreSQL data layer and initial feature modules.
- `infra` — Nginx configuration and container deployment files.
- `docs` — product, architecture, database, security, delivery and operational specifications.

### Implemented routes

| Route | Purpose | Current status |
|---|---|---|
| `/` | Marketplace landing page | Built |
| `/discover` | Search published catalog listings | Built; empty state until verified listings exist |
| `/login`, `/register` | Supporter account forms | Connected to initial API; activation workflow pending |
| `/dashboard` | Supporter workspace | Responsive account overview; session and booking data pending |
| `/business` | Business partner overview | Built; links to provider workspace |
| `/business/register` | Business interest submission | Connected to persisted API endpoint |
| `/admin` | Operations overview | Responsive workspace shell; live queue data pending |
| `/help` | Help centre | Built |
| `/business/portal`, `/business/listings`, `/business/bookings`, `/business/availability`, `/business/insights` | Provider workspace | Responsive screens; provider APIs pending |
| `/admin/businesses`, `/admin/listings`, `/admin/users`, `/admin/finance`, `/admin/support` | Operations work queues | Responsive screens; live admin data pending |
| `/partners` | Corporate partner information | Built; campaign management pending |
| `/dashboard/bookings`, `/dashboard/saved`, `/dashboard/profile` | Supporter account sections | Responsive screens; account APIs pending |
| `/partners/portal`, `/partners/campaigns`, `/partners/reports` | Corporate partner workspace | Responsive screens; partner APIs pending |

## API endpoints currently implemented

- `GET /api/health` — API/database health check.
- `GET /api/catalog/categories` — categories with published verified listings.
- `GET /api/catalog/listings` — paginated public listing search.
- `POST /api/auth/register` — create a pending supporter account.
- `POST /api/auth/login` — sign in active accounts.
- `POST /api/business-leads` — persist a business-interest enquiry.
- `GET /api/admin/business-leads` — admin-only business enquiry queue.
- `PATCH /api/admin/business-leads/:id/status` — admin-only enquiry status update with audit logging.
- `PATCH /api/admin/users/:id/activate` — admin-only manual account activation with audit logging.
- `POST /api/bookings` — authenticated transactional inventory reservation.

The booking endpoint requires an active account and published listing with available inventory. Booking expiry processing and payment confirmation are not implemented yet, so it must not be used to take real customer bookings.

## Local development

Prerequisites: Node.js 22, pnpm 10+, Docker Engine and Docker Compose.

1. Copy `.env.example` to `.env` and replace placeholder secrets.
2. Start PostgreSQL and Redis: `docker compose up -d postgres redis`.
3. Install dependencies: `pnpm install`.
4. Generate Prisma Client: `pnpm db:generate`.
5. Apply local development migrations: `pnpm db:migrate`.
6. Start the workspace: `pnpm dev`.

## Validation

- `pnpm --filter @fanlink/api exec prisma validate`
- `pnpm --filter @fanlink/api lint`
- `pnpm test`
- `pnpm build`
- `pnpm --filter @fanlink/web screenshots` — capture all implemented routes at desktop and mobile sizes while the web server is running.

See `BUILD_STATUS.md` for verified results, limitations and the remaining production release gates.
