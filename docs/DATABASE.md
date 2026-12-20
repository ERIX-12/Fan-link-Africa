# Database design principles

- PostgreSQL is the authoritative transactional store.
- Use UUID primary keys and explicit foreign keys.
- Store money as integer minor units with ISO-4217 currency codes.
- Record timestamps in UTC; render using destination timezone.
- Enforce uniqueness and state invariants in the database where possible.
- Keep posted ledger transactions and entries immutable.
- Protect provider webhook payloads and audit events with bounded retention and access controls.
- Inventory holds must be atomic and expire through a reliable worker; transactions and conditional updates enforce capacity.

The initial Prisma schema is a starting point. Before production, review indexes, delete policies, constraints, migration safety, PII classification and query plans.
