# FANLINK AFRICA automation worker

This isolated Python service uses the maintained official Browser Use package and its ultrafast model. The original Jev Ultrafast experiment is now available as browser-use ultrafast mode; FANLINK does not vendor or run an unmaintained fork.

## Safety model

- The worker accepts only a signed request from the NestJS API.
- It accepts only four fixed task types; callers cannot supply arbitrary prompts, URLs, browser actions or credentials.
- The target origin is configured by FANLINK_APP_URL; navigation is restricted to that hostname and IP-literal destinations are blocked.
- The worker has no Neon/Postgres connection, no FANLINK JWT, and no access to customer account credentials.
- Initial tasks are read-only: business form review, public supporter journey QA, admin-route access-boundary verification, and a generic support-response draft.
- It never submits forms, sends messages, creates bookings, approves businesses, activates subscriptions, changes roles or performs payments.
- Browser Use cloud credentials and the service-to-service HMAC token are secrets and must never be committed or logged.

Domain allowlisting is a navigation guard, not a complete network sandbox. The worker must run as an isolated private service with outbound network restrictions before production enablement.

## Environment

- AUTOMATION_WORKER_TOKEN: shared high-entropy HMAC secret; must match the NestJS API.
- BROWSER_USE_API_KEY: Browser Use Cloud API key. Browser/model usage is billable by Browser Use.
- FANLINK_APP_URL: HTTPS FANLINK frontend origin.
- PORT: HTTP port supplied by the hosting platform.

## Local run

Install with: python -m pip install -r requirements.txt

Start with: uvicorn app:app --host 0.0.0.0 --port 10000

Health check: GET /health. The API-only POST /run endpoint requires a signed request.

## Deployment gate

Do not expose this as a public service. Deploy as a private service, configure secrets in the host secret manager, and keep the API's AUTOMATION_WORKER_URL unset until the private worker has passed its health, signature, allowlist and staging tests. Do not enable production jobs until an administrator has reviewed the results and approved activation.
