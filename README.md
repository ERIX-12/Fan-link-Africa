# FANLINK AFRICA

**Your Match. Your City. Your Experience.**

A multi-country supporter services marketplace, beginning in Uganda and designed for East African expansion.

> Status: foundation scaffold — not production-ready. Payment collection, provider verification, booking concurrency, operational controls and security review must be completed before accepting real customers or funds.

## Product scope
- Supporter PWA: discovery, search, bookings, itinerary and notifications.
- Business portal: provider onboarding, listings, availability and booking management.
- Admin console: verification, moderation, support, finance and audit.
- Commercial platform: subscriptions, commissions, sponsored placements and settlements.
- Football and destination data: integrate only authorized/licensed sources.

## Architecture
- `apps/web`: Next.js supporter/business/admin web application.
- `apps/api`: NestJS modular API.
- `apps/worker`: asynchronous jobs and integrations.
- `packages/contracts`: shared API contracts and validation.
- `packages/config`: shared tooling configuration.
- `infra`: Docker, reverse proxy and deployment assets.
- `docs`: product, architecture, security and operations specifications.

## Prerequisites
- Node.js 22 LTS
- pnpm 10+
- Docker Engine and Docker Compose
- Git

## Local setup
1. Copy `.env.example` to `.env`.
2. Replace all placeholder secrets; never commit `.env`.
3. Run `docker compose up -d postgres redis`.
4. Install dependencies with `pnpm install`.
5. Run `pnpm db:generate` and `pnpm db:migrate`.
6. Run `pnpm dev`.

The repository currently contains a NestJS API foundation, public catalog read endpoints, a responsive Next.js landing page, an initial Prisma model and engineering documentation. Authentication, provider workflows, inventory, booking, payments, finance and operational controls remain in active development. See `BUILD_STATUS.md` for verified progress and release gates.

## Non-negotiable production gates
- Signed and replay-safe payment webhooks.
- Atomic inventory holds and idempotent booking/payment commands.
- Double-entry ledger with reconciliation.
- Provider KYC/business verification and documented settlement contracts.
- PDPO/privacy compliance review and operational policies.
- Automated tests, vulnerability scanning, load tests and restore drills.
- Independent staging and production environments.
