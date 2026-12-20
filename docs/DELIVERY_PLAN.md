# Delivery plan

0. Foundation: monorepo, standards, CI, environments, ADRs and schema. **In progress; initial CI and API foundation verified.**
1. Identity/provider onboarding: registration, verification, RBAC, documents and admin review. **Initial supporter auth and business enquiry API exist; full verification and lifecycle remain open.**
2. Marketplace: catalog, listing lifecycle, location search, media and moderation. **Public catalog read exists; provider listing CRUD and moderation remain open.**
3. Booking: inventory, temporary holds, booking lifecycle, cancellations and notifications. **Initial transactional inventory decrement exists; expiry, idempotency and full lifecycle remain open.**
4. Finance: payment adapters, webhook verification, ledger, commissions, refunds, settlements and reconciliation. **Not implemented.**
5. Commercial: plans, subscriptions, advertising, promotions and analytics. **Partner and workspace UI shells added; backend features not implemented.**
6. Travel/football: authorized data adapters, venues, destinations, itinerary and maps. **Not implemented.**
7. Production readiness: security/load tests, observability, backups, legal review and launch rehearsal. **Not complete.**

Definition of done: acceptance criteria, authorization, validation, audit behavior, tests, telemetry, failure handling and documentation are complete.

## Screen map

### Supporter
- `/`, `/discover`, `/login`, `/register`, `/dashboard`, `/help`.
- `/dashboard/bookings`, `/dashboard/saved`, `/dashboard/profile` — responsive shells are present; secure sessions, saved-item APIs and booking APIs remain required.

### Provider
- `/business`, `/business/register`, `/business/portal`, `/business/listings`, `/business/bookings`, `/business/availability`, `/business/insights`.
- Responsive screen shells are in place. Provider APIs, role authorization and verification remain required.

### Platform operations
- `/admin`, `/admin/businesses`, `/admin/listings`, `/admin/users`, `/admin/finance`, `/admin/support`.
- Responsive screen shells are in place. Existing admin APIs only cover business-lead review and manual account activation; do not infer live data integration.

### Corporate partners
- `/partners`, `/partners/portal`, `/partners/campaigns`, `/partners/reports` — responsive shells are present. Campaign inventory, contracts, sponsorship reporting and partner access remain future backend work.
