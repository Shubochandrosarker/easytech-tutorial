# Build and release status

**Observed:** 2026-12-04 12:30 Asia/Dhaka
**State:** Local implementation present; production Vercel deployment exists; end-to-end release acceptance incomplete.

## Evidence

- Local project: Next.js 16, React 19, TypeScript, Prisma 6; package scripts provide `build` and `lint`. These commands were not run as part of this documentation pass.
- GitHub: `Shubochandrosarker/jolley-community`, public, default branch `main`, current remote SHA `484c092d58151be981f7dae6c0691927ce10d3a2`; latest release API returned no release. PR #1 and documentation PR #2 are merged.
- PR #2 merged on 2026-12-04. Its merge commit is `484c092d58151be981f7dae6c0691927ce10d3a2`; no CI checks were reported for that PR.
- Local checkout: branch `main`, HEAD `0c96f27`; 281 pre-existing modified/untracked paths were observed before documentation additions. Latest observation: 290 status entries. Local source has not been fast-forwarded because existing work must be reconciled first.
- Vercel CLI: project `jolleycommunity`; deployment `dpl_EJ6EGJ2Mds1Yyqrwmed5ozegzbZ7` reports Production/READY. The inspect output did not expose a Git source SHA in the fields checked; exact source parity is UNKNOWN.
- Public production: the `community.wpistic.com` homepage, `/login`, and `/register` returned HTTP 200 in the 2026-12-04 refresh. This does not verify signed-in workflows.
- Recent Vercel listing included two failed production deployment attempts as well as Ready deployments. Their build logs and root causes have not been reviewed.

## Not verified

- Clean install, lint, production build, automated test suite, database restore, authenticated sign-in, registration, member entitlements, checkout, webhook idempotency, podcast sync, admin actions, and media flows.
- Deployed source SHA, production database backup/restore, database migration safety, and failure causes for recent deployments.

Do not call the product production-ready until release and workflow checks are completed with safe test data and an approved staging environment.
