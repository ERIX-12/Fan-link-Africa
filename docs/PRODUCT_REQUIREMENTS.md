# Product Requirements — FANLINK AFRICA

## Product definition
A mobile-first marketplace connecting football supporters and visitors with verified accommodation, transport, food, entertainment and tourism providers. Supporter access is free; revenue comes from disclosed provider subscriptions, completed-transaction commissions and sponsorship.

## Personas
Supporter/traveller; provider owner/manager; verification officer; finance officer; support agent; platform administrator; sponsor.

## Functional scope
- Verified email/phone identity, secure sessions, account recovery and scoped RBAC.
- Country/city/category-aware discovery, filtering, provider identity, transparent prices and cancellation terms.
- Atomic expiring inventory holds, idempotent bookings, server-verified payment confirmation, cancellation, expiry and refunds.
- Currency-specific integer minor-unit amounts, immutable double-entry ledger, versioned commissions, settlements and reconciliation.
- Provider applications, document review, staff roles, listing/inventory/booking management.
- Admin moderation, support disputes, financial/access audit trails.
- Licensed football data only; timezone-aware fixtures; no claim of official CAF/AFCON status without written authorization.

## Non-functional targets
99.9% target monthly availability after maturity; P95 read API latency below 500ms; WCAG 2.2 AA; mobile-first low-bandwidth UX; encryption, observability, backups, incident response and data minimization.

## Acceptance criteria
- Concurrent users cannot reserve the same final inventory unit.
- Replayed webhooks do not duplicate payment, booking or ledger records.
- Client redirects cannot confirm payment.
- Every posted ledger transaction balances per currency.
- Settlements reconcile to eligible collections less refunds, fees and commission.
- Unverified providers cannot publish regulated services.
- Privileged actions are attributable and restore drills meet approved RPO/RTO.
