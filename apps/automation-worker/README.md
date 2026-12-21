# FANLINK AFRICA automation worker

This isolated Python service uses the maintained official Browser Use package and its ultrafast model. The original Jev Ultrafast experiment is now available as browser-use ultrafast mode; FANLINK does not vendor or run an unmaintained fork.

## Safety model

- The worker accepts only a signed request from the NestJS API; signatures expire after five minutes.
- It accepts only four fixed task types; callers cannot supply arbitrary prompts, URLs, browser actions or credentials.
- The target origin is configured by FANLINK_APP_URL; the worker refuses to run unless AUTOMATION_ENVIRONMENT=staging. Browser navigation is restricted to that hostname and IP-literal destinations are blocked.
- The worker has no Neon/Postgres connection, no FANLINK JWT, and no access to customer account credentials.
- The agent runs in a separate unprivileged subprocess. The HMAC token and API process environment are not passed to that subprocess; only the Browser Use key, target origin and minimal runtime variables are passed.
- Initial tasks are read-only: business form review, public supporter journey QA, admin-route access-boundary verification, and a generic support-response draft.
- It never submits forms, sends messages, creates bookings, approves businesses, activates subscriptions, changes roles or performs payments.
- Agent execution is disabled unless AUTOMATION_AGENT_EXECUTION_ENABLED=true is set after security and staging approval.

Important: Browser Use's agent executes model-written Python in its worker REPL; domain allowlisting is a navigation guard, not a sandbox or complete egress firewall. Use a dedicated restricted Browser Use key with a low monthly spend/concurrency limit, and enforce outbound network policy so the agent subprocess can reach only the Browser Use API. Do not pass other application secrets to the subprocess. Do not enable execution if these isolation controls cannot be enforced.

## Environment

- AUTOMATION_WORKER_TOKEN: shared high-entropy HMAC secret; only the wrapper process uses it.
- BROWSER_USE_API_KEY: dedicated restricted Browser Use Cloud key. Browser/model usage is billable by Browser Use.
- FANLINK_APP_URL: HTTPS staging FANLINK frontend origin.\n- AUTOMATION_ENVIRONMENT: must equal staging; production hosts are not supported by the initial worker.
- AUTOMATION_AGENT_EXECUTION_ENABLED: must remain false/unset until security and staging gates are passed.
- PORT: HTTP port supplied by the hosting platform.

## Local run

Install with: python -m pip install -r requirements.txt

Start with: uvicorn app:app --host 0.0.0.0 --port 10000

Health check: GET /health. The API-only POST /run endpoint requires a signed request.

## Deployment gate

Do not expose this as a public service. Deploy as a private service, configure secrets in the host secret manager, and keep the API's AUTOMATION_WORKER_URL unset until the private worker has passed its health, signature, allowlist and staging tests. The production execution flag remains off by default. Do not enable production jobs until an administrator has reviewed the results and approved activation.


## Critical isolation requirement

Browser Use 1.0 executes model-authored Python in a persistent REPL. The Browser Use documentation warns that this code is not a sandbox and can inspect files and the environment of other processes it can access. In this worker design, the agent process receives `BROWSER_USE_API_KEY`; running its REPL under the same UID may expose that parent process environment through `/proc`. A separate UID alone is not a sufficient security boundary. Do not deploy or enable this worker with a live key until the agent runtime is isolated in a separate container/VM or replaced with the fully hosted Browser Use Agent API, and outbound network policy is enforced. The current Render production environment does not provide those controls in this setup.
