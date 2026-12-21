# FANLINK AFRICA browser automation integration

**Status:** Architecture proposal; implementation and deployment are not yet complete.  
**Source:** [browser-use/jev-ultrafast](https://github.com/browser-use/jev-ultrafast) (MIT).  
**Target:** FANLINK AFRICA Next.js 15 + NestJS + Prisma + Neon PostgreSQL.

## Upstream assessment

The official repository describes Jev Ultrafast as the original Browser Use × TypeSafe experiment. Its README now points users to Browser Use's maintained ultrafast mode:

- Install `browser-use` and use `Agent(task, mode="ultrafast")`.
- Browser Use Cloud also exposes the `bu-ultrafast` model.
- The standalone Jev demo/library uses Python 3.12+, Browser Harness, a TypeSafe API key, and an OpenAI-compatible text helper key.

Do not copy the standalone demo into the Next.js/NestJS runtime or expose its local inspector publicly. Prefer the maintained Browser Use integration for a production service; retain the Jev repository as the design/reference implementation. Confirm current package/API versions and licensing before pinning dependencies.

## Proposed topology

```text
FANLINK Next.js UI
       |
       | authenticated admin/support action
       v
NestJS API (authorization, validation, audit)
       |
       | private signed job; allowlisted task type only
       v
Isolated Python browser-automation worker
       |
       +-- Browser Use ultrafast agent
       +-- dedicated browser profile/session
       +-- restricted outbound network
       |
       v
Read-only observations and structured result
       |
       v
NestJS verifies result and writes audit/job status
```

The worker must not connect directly to Neon or receive database credentials. NestJS remains the only authority for business state and transactional writes.

## Initial approved use cases

1. **Customer journey QA:** exercise registration, sign-in, password reset UI, discover pages, saved listings and booking flows in a dedicated staging account.
2. **Business onboarding assistance:** inspect the public onboarding journey, identify missing fields and prepare a draft application. A human business owner submits it.
3. **Admin review assistance:** collect a read-only summary of pending business/listing records for an authorized administrator. The agent cannot approve, reject, activate subscriptions or grant permissions.
4. **Booking journey QA:** verify that a test reservation creates the expected pending hold and that cancellation/expiry releases inventory. Never place live paid bookings.
5. **Support assistance:** navigate public help content and draft a response for staff review. Do not send messages or emails autonomously.

## Mandatory security controls

- Only staff with explicit automation permission can enqueue jobs.
- Enforce a server-side allowlist of task types and approved hostnames; never accept arbitrary URLs or arbitrary natural-language tasks from public users.
- Use staging/test accounts and synthetic customer data by default.
- Do not expose passwords, session cookies, API keys, payment data, or personal customer records to the model.
- Keep browser profiles isolated per job; disable downloads and file uploads unless a separately reviewed workflow requires them.
- Block payment, subscription activation, business approval/rejection, account deletion, role changes, and outbound communication from automated execution.
- Require human review for any proposed state change. NestJS performs the authorized mutation in a database transaction after explicit confirmation.
- Persist job metadata, actor, task type, timestamps, result summary, verification evidence, and failure reason in an audit trail. Redact secrets and personal data from logs.
- Apply queue limits, per-user rate limits, timeouts, cancellation, and a kill switch.
- Treat page content as untrusted input; the browser agent must not follow instructions embedded in websites that conflict with this policy.

## Implementation sequence

1. Confirm maintained Browser Use package/API and choose hosted `bu-ultrafast` versus self-hosted worker after cost and data-residency review.
2. Add a private worker service and a NestJS queue/adapter. Keep all credentials in Render secret environment variables, never in Git.
3. Add database-backed automation jobs and immutable audit events using Prisma migrations.
4. Implement only the five read-only/test workflows above; no privileged production mutations.
5. Add unit tests for authorization, task allowlisting, URL allowlisting, secret redaction, cancellation, timeouts and audit records.
6. Run browser tests against staging, verify outcomes independently, then review screenshots/traces with secrets redacted.
7. Deploy the worker privately and verify health, queue processing, failure handling and kill switch before enabling staff access.

## Release gates

- No direct browser-worker database access.
- No public endpoint that accepts arbitrary browser goals or URLs.
- All privileged actions denied by tests.
- Each job is attributable to an authenticated staff actor.
- Independent verification is required; an agent's `DONE` response is not proof of success.
- Staging E2E tests and API/web builds pass.
- Production enablement remains off until an administrator explicitly approves the release.

## Explicit limitations

This document does not claim that the agent has been installed, that credentials have been configured, that any browser task has run, or that Render has deployed a worker. Those are subsequent implementation and verification steps.
