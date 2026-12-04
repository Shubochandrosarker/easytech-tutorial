# Decisions and open questions

## Decisions

- Preserve all existing dirty work; documentation changes do not authorize source reset, bulk staging, or synchronization.
- Never document or reuse shared demo credentials. Use local disposable accounts and synthetic data.
- Do not run `prisma db push --accept-data-loss` or seed against production.
- Treat Vercel Ready, GitHub main, and a successful public GET as separate evidence.
- Archive only material with verified provenance, no active references, and a recoverable copy.

## Open questions

- Which GitHub revision built the current production deployment and custom-domain alias?
- Are the two failed deployments caused by build, database connectivity/schema, or runtime failures?
- What production backup and restore process exists, and what database is attached?
- Have previously circulated credentials been fully rotated and invalidated?
- Which WPISTIC identity/subscription service will authoritatively grant member access?
