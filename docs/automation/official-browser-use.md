# Official Browser Use integration for FANLINK AFRICA

## Selected scope

The selected scope is all four staff-assisted workflows:

1. Business onboarding review — inspect the public business registration form and draft a checklist; never submit it.
2. Customer journey QA — inspect supporter login, registration and password-reset navigation; never use credentials or create bookings.
3. Admin review assistance — verify the admin route's authentication boundary; do not access personal records or perform approvals, subscription activation or role changes.
4. Customer support drafting — use public FANLINK information to draft a generic answer; never send it.

## Official implementation

Use the maintained browser-use Python package with Agent(llm="bu-ultrafast", mode="ultrafast"). The original Jev Ultrafast repository is the historical experiment; the official Browser Use documentation now describes ultrafast mode as part of the maintained package. Pin the dependency exactly and upgrade deliberately.

References:
- https://github.com/browser-use/jev-ultrafast
- https://docs.browser-use.com/open-source/ultrafast
- https://docs.browser-use.com/open-source/agent

## FANLINK architecture

- Next.js admin UI calls the authenticated NestJS admin automation API.
- NestJS enforces ADMIN role, creates a persistent AutomationJob and audit records, and signs a bounded worker request with HMAC.
- A private Python worker accepts only the four enumerated task types. No arbitrary URLs or prompts are accepted.
- The Browser Use runner is a separate unprivileged process. It receives no database URL, FANLINK JWT, or HMAC worker token.
- Results are stored against the job and surfaced to staff; a result is not authorization to change business state.

## Release limitations and gates

- The current implementation branch contains the API and worker foundation only; no admin UI, private Render worker, Browser Use credentials or production execution is enabled yet.
- Browser Use's agent executes model-written Python in its REPL. Domain allowlisting is not a sandbox. Production execution requires a dedicated restricted Browser Use key with spend/concurrency limits and enforced worker egress policy. If that isolation cannot be enforced, keep execution disabled.
- Do not configure or deploy a worker as a public service. The worker must be private, signed, and limited to the FANLINK origin.
- The agent cannot submit onboarding, send support messages, create or modify bookings, approve/reject businesses, activate subscriptions, change user roles or process payments.
- Admin review assistance is initially an access-boundary check, not an automated reader of private customer records.
- Browser Use Cloud model/browser usage is billable. Do not enable execution until the account key and cost controls have been explicitly configured.
- Production enablement remains off until security review, staging browser tests, and human approval.


## Critical isolation requirement

Browser Use 1.0 executes model-authored Python in a persistent REPL. The Browser Use documentation warns that this code is not a sandbox and can inspect files and the environment of other processes it can access. In this worker design, the agent process receives `BROWSER_USE_API_KEY`; running its REPL under the same UID may expose that parent process environment through `/proc`. A separate UID alone is not a sufficient security boundary. Do not deploy or enable this worker with a live key until the agent runtime is isolated in a separate container/VM or replaced with the fully hosted Browser Use Agent API, and outbound network policy is enforced. The current Render production environment does not provide those controls in this setup.
