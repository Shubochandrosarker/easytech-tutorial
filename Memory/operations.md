# Operations

## Local development

1. Keep `.env` and `.env.local` untracked and private. Copy key names from `.env.example`; supply fresh local-only values.
2. Use the documented local SQLite schema for local development.
3. Use disposable synthetic accounts and content.
4. Before any source edit, check branch/status and preserve all existing dirty paths.
5. Run only the checks needed for the change; record commands and outcomes.

## Database and deployment safety

- `db:push` uses `--accept-data-loss`; do not run it on production.
- The Vercel build configuration runs PostgreSQL `db push` before building. Review this behavior and establish backup/recovery before promoting schema changes.
- No production seed, data edits, billing, DNS, domain change, or deploy without explicit authorization and a recovery plan.
- Before release, verify build commit, environment, database, backup, rollback, and a safe staging smoke workflow.
- After release, separately verify Vercel deployment state, custom-domain response, authenticated sign-in, entitlement checks, and key member flows.

## Incident handling

Preserve logs and timestamps, avoid collecting credential values, stop any accidental credential exposure, rotate affected credentials through their owner, then verify invalidation without recording values.
