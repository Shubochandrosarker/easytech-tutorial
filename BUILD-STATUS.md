# Build and release status

**Observed:** 2026-12-04 Asia/Dhaka
**State:** Local implementation present; production Vercel deployment exists; end-to-end release acceptance incomplete.

## Evidence

- Local project: Next.js 16, React 19, TypeScript, Prisma 6; package scripts provide `build` and `lint`. These commands were not run as part of this documentation pass.
- GitHub: `Shubochandrosarker/jolley-community`, public, default branch `main`, current remote SHA `47b028ba343eb783c17dd8666b46d6b909611cc3`; latest release API returned no release. PR #1 is merged.
- Documentation baseline and credential guidance are proposed in draft PR #2, currently open and mergeable with no checks reported. It has not been merged.
- Local checkout: branch `main`, HEAD `0c96f27`; 281 pre-existing modified/untracked paths were observed before documentation additions. The local tree is not aligned to the current remote SHA. No application files were reset or synchronized.
- Vercel CLI: project `jolleycommunity`; deployment `dpl_EJ6EGJ2Mds1Yyqrwmed5ozegzbZ7` reports Production/READY. The inspect output did not expose a Git source SHA in the fields checked; exact source parity is UNKNOWN.
- Public production: `https://community.wpistic.com/` returned HTTP 200 on 2026-12-04. `https://jolleycommuniy.vercel.app/` also returned 200. A deployment-specific Vercel URL redirected to Vercel sign-in, so that hostname is access-protected from this inspection.
- The 2026-12-04 standing reconciliation checked `community.wpistic.com/`, `/login`, and `/register`; all three returned HTTP 200. This does not verify signed-in workflows.
- Recent Vercel listing included two failed production deployment attempts as well as Ready deployments. Their build logs and root causes have not been reviewed.

## Not verified

- Clean install, lint, production build, automated test suite, database restore, authenticated sign-in, registration, member entitlements, checkout, webhook idempotency, podcast sync, admin actions, and media flows.
- Deployed source SHA, production database backup/restore, database migration safety, and failure causes for recent deployments.

Do not call the product production-ready until the release and workflow checks are completed with safe test data and an approved staging environment.
