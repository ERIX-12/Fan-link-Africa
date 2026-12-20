# Operations runbook outline

## Environments
Development, staging and production use separate credentials, databases, storage buckets and payment-provider accounts.

## Backup and recovery
Encrypted off-host PostgreSQL backups; point-in-time recovery where supported; daily backup verification; monthly restore drill; documented RPO/RTO and incident owner.

## Monitoring
API availability/latency, database saturation, queue depth, failed jobs, payment callback lag, booking conversion, reconciliation variance, payout failures and suspicious authentication activity.

## Incident severity
SEV-1: payment integrity, data exposure, platform-wide outage or unsafe settlement. Stop affected flows, preserve evidence and activate incident command. SEV-2: major feature outage. SEV-3: degraded non-critical functionality. SEV-4: routine defects.

## Launch controls
On-call engineering/finance coverage, provider contacts, gateway escalation, status page, feature flags, reconciliation and refund runbooks.
