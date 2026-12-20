# Architecture — FANLINK AFRICA

Use a modular monolith for the first production release. Keep domain boundaries explicit; extract services only when scale, independent deployment or team ownership justify the operational cost.

## Runtime
Next.js PWA; NestJS modular API; PostgreSQL system of record; Redis/BullMQ for background work; S3-compatible object storage; Nginx reverse proxy.

## Domains
Identity, businesses, verification, catalog, inventory, booking, payments, ledger, settlement, subscriptions, advertising, football, travel, community, support, notifications and administration.

## Consistency
PostgreSQL transactions own booking, inventory and financial invariants. Redis locks alone are insufficient. Use idempotency keys for retried commands and unique provider event IDs for webhook deduplication. Posted ledger entries are immutable and balanced per currency.

## Integrations
Payment, messaging, maps and football data use provider adapters. Keep provider-specific payloads out of domain services. Browser redirects are never proof of payment.
