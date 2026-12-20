# Security and compliance checklist

Engineering checklist, not legal advice.

## Uganda launch
- Obtain local legal review of marketplace/intermediary role and contracts.
- Determine applicable PDPO registration obligations and implement privacy notices, consent, retention and data-subject request workflows.
- Verify tourism licensing where applicable; confirm tax, invoicing, consumer protection and electronic transaction obligations.
- Define provider responsibility, refunds, cancellations, disputes and settlement timing.
- Use authorized payment providers; do not operate a wallet or hold customer funds without required approvals.

## Security release gates
Threat model; MFA for privileged accounts; Argon2id password hashing; secure HttpOnly/SameSite cookies and CSRF protection; resource-level authorization tests; rate limiting; dependency/container/secret scanning; signed replay-safe webhooks; private object storage; encrypted off-host backups and restore tests; incident response; independent penetration test with critical/high findings remediated.

## Payment controls
Hosted/tokenized payment flow, server-side provider verification, unique event IDs, idempotency, daily reconciliation, exception queue, dual control for payout changes and immutable financial audit trail.
