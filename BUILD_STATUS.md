# Build status — 20 December 2026

## Verified implementation

### Frontend routes
- `/` — responsive FANLINK AFRICA landing page.
- `/discover` — catalog search, city/category filters and empty state; reads the public catalog API.
- `/login` and `/register` — account form screens connected to the authentication endpoints.
- `/dashboard` — supporter workspace preview; session-aware booking history is not yet enabled.
- `/business` and `/business/register` — partner information and business-interest submission form.
- `/admin` — clearly marked operations-console preview; it does not expose admin controls or data.
- `/help` — help and marketplace-status information.

### Additional responsive screens
- Added provider workspace routes: `/business/portal`, `/business/listings`, `/business/bookings`, `/business/availability`, `/business/insights`.
- Added operations routes: `/admin/businesses`, `/admin/listings`, `/admin/users`, `/admin/finance`, `/admin/support`; `/admin` is now an operations overview.
- Added `/partners` corporate partnership information page.
- Added shared workspace components and responsive desktop sidebar/mobile horizontal navigation, compact metric cards, empty states and table layouts.
- These are honest UI shells: no fabricated customer, booking, finance or performance data. Provider APIs, document verification, listing CRUD, inventory, admin queue integration and partner campaign APIs remain unimplemented.

### Additional supporter and corporate partner screens
- Added `/dashboard/bookings`, `/dashboard/saved` and `/dashboard/profile` using the shared responsive member workspace.
- Added `/partners/portal`, `/partners/campaigns` and `/partners/reports` for corporate partner operations.
- Updated `/dashboard` to use the supporter workspace navigation and clear setup state.
- All new screens avoid fabricated customer, booking, finance or campaign metrics; they display explicit empty/pending states until their APIs exist.

### Provider onboarding API milestone
- Added authenticated `POST /api/businesses` to create a provider business in `PENDING_VERIFICATION`, validate the city reference, prevent duplicate legal-name/city applications, attach the authenticated user as OWNER and write an audit event in one transaction.
- Added `GET /api/businesses/mine` and `GET /api/businesses/:id` with membership-scoped access; users cannot read another provider's business.
- Added admin `GET /api/admin/businesses` and `PATCH /api/admin/businesses/:id/status` with role protection, audit logging and explicit status-transition validation.
- Existing schema already contained `Business`, `BusinessMember` and `BusinessStatus`, so this milestone does not require a database schema migration.
- The current public business enquiry form is still a lead-capture route; authenticated onboarding requires the secure session-cookie work and city selector integration before the browser UI can safely call these endpoints.

### API and data foundation
- NestJS API with global request validation, Helmet security headers and a global rate limit.
- Prisma/PostgreSQL schema and an initial SQL migration.
- Public category/listing reads, limited to published listings from verified businesses.
- Account registration with scrypt password hashing; new accounts remain pending activation.
- Login for active accounts and HMAC-signed expiring bearer tokens.
- Booking endpoint with authenticated active-account checks and serializable transactional inventory decrement.
- Business-interest submissions persisted in PostgreSQL.
- Role-protected admin API for business-enquiry review, status changes and manual account activation, with audit-log entries.
- Container startup is configured to run `prisma migrate deploy` before starting the API.

### Automated verification
- Prisma schema validation passed.
- API TypeScript type-check passed.
- 15 API unit tests passed in the latest local run (authentication guard, catalog, health and booking service).
- API and Next.js production builds passed locally.
- GitHub Actions runs 47, 48 and 49 passed for their respective commits; the newest admin-workflow changes still require a fresh CI run.
- Playwright captured 18 screenshots: 9 routes at desktop and mobile viewport sizes. The discovery screenshot uses an empty catalog response so it demonstrates the designed empty state, not live inventory.

## Remaining production release gates

- Add email/phone verification, account activation, secure HttpOnly session handling, password recovery and session revocation.
- Add admin account provisioning and broader role/permission policies, business verification/document uploads and provider listing management.
- Add booking state transitions, expiry/release worker, cancellation/refund rules, idempotency keys and concurrency/integration tests against PostgreSQL.
- Implement a licensed payment-provider adapter, signed/replay-safe webhooks, refunds and reconciliation.
- Enforce immutable balanced double-entry ledger posting, commission calculation, provider settlement and payout controls.
- Add subscription billing, sponsorship/ad management, notifications and licensed football-data integrations.
- Add privacy consent/retention/data-subject workflows, legal review and provider licensing checks for Uganda and future markets.
- Add object storage, monitoring, alerting, encrypted off-host backups and a tested restore procedure.
- Configure a real domain and TLS, production secrets, firewall rules and staging/production environments.
- Run Docker image/Compose validation, end-to-end tests, accessibility review, security scanning, penetration testing, load testing and disaster-recovery drills.

## Deployment status

No production deployment has been performed. The available build sandbox does not have Docker or Nginx installed, and no live PostgreSQL instance, domain, production secrets or payment-provider credentials have been configured. The current repository is an active development build, not a production-ready marketplace. Do not accept real bookings or funds until the release gates above are closed and verified.
