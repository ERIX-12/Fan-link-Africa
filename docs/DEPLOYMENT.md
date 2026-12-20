# Deployment guide

## Current deployment boundary

The Compose stack builds the web and API containers and keeps PostgreSQL and Redis on the private Compose network. Nginx currently listens on HTTP port 80 only. Do not expose a real customer-facing production service until TLS, domain routing, backups, monitoring, secret rotation and a tested restore procedure are configured.

## Prepare the VPS

1. Install a supported Docker Engine release and the Docker Compose plugin.
2. Clone this repository to a dedicated deployment directory.
3. Copy `.env.example` to `.env` and generate independent random values for `POSTGRES_PASSWORD` and `JWT_SECRET`.
4. Set `PUBLIC_APP_URL` to the final HTTPS origin once TLS is configured.
5. Restrict inbound network access to SSH and the HTTPS reverse proxy. Do not expose PostgreSQL or Redis publicly.

## Build and start

```bash
docker compose config
docker compose build
docker compose up -d postgres redis
docker compose up -d api web nginx
docker compose ps
docker compose logs --tail=100 api web nginx
```

The API requires a Prisma migration deployment step before production traffic. The repository does not yet contain a reviewed initial migration, so do not use `prisma db push` as a production migration substitute.

## Before production

- Add reviewed Prisma migrations and a migration job.
- Configure HTTPS certificates and HTTP-to-HTTPS redirect.
- Configure off-host encrypted PostgreSQL backups and perform restore drills.
- Configure email verification and account recovery.
- Complete authorization policies for business and admin routes.
- Complete inventory expiry/release processing and payment reconciliation.
- Integrate a licensed payment provider with signed webhook verification.
- Add monitoring, error reporting, log retention and alerting.
- Complete privacy notices, data retention rules, legal review and provider verification.
- Run security, load, accessibility and end-to-end tests.
