# Build and release status

**Observed:** 2026-12-04 Asia/Dhaka
**State:** Local implementation present; production Vercel deployment exists; end-to-end release acceptance incomplete.

## Evidence

- Local project: Next.js 16, React 19, TypeScript, Prisma 6; package scripts provide `build` and `lint`. These commands were not run as part of this documentation pass.
- GitHub: `Shubochandrosarker/jolley-community`, public, default branch `main`, current remote SHA `c44f66d8dd389a270530b00bd32dec356728727f`; latest release API returned no release. PR #1 and docs PRs #2, #3, and #4 are merged.
- Documentation baseline and credential guidance merged through PR #2 on 2026-12-04. Merge commit: `484c092d58151be981f7dae6c0691927ce10d3a2`. No CI checks were reported for the documentation PR.
- Local checkout: branch `main`, HEAD `0c96f27`; 281 pre-existing modified/untracked paths were observed before documentation additions. Latest observation: 290 status entries after documentation work. GitHub `main` is `c44f66d8`; local tree is not aligned, and was not fast-forwarded to preserve local work. No application files were reset or synchronized.
- Vercel CLI: project `jolleycommunity`; deployment `dpl_EJ6EGJ2Mds1Yyqrwmed5ozegzbZ7` reports Production/READY. The inspect output did not expose a Git source SHA in the fields checked; exact source parity is UNKNOWN.
- Public production: `https://community.wpistic.com/` returned HTTP 200 on 2026-12-04. `https://jolleycommuniy.vercel.app/` also returned 200. A deployment-specific Vercel URL redirected to Vercel sign-in, so that hostname is access-protected from this inspection.
- The 2026-12-04 standing reconciliation checked `community.wpistic.com/`, `/login`, and `/register`; all three returned HTTP 200. This does not verify signed-in workflows.
- Recent Vercel listing included two failed production deployment attempts as well as Ready deployments. Their build logs and root causes have not been reviewed.

## Not verified

- Clean install, lint, production build, automated test suite, database restore, authenticated sign-in, registration, member entitlements, checkout, webhook idempotency, podcast sync, admin actions, and media flows.
- Deployed source SHA, production database backup/restore, database migration safety, and failure causes for recent deployments.

Do not call the product production-ready until the release and workflow checks are completed with safe test data and an approved staging environment.

## 4 December 2026 · Public early-access review

The isolated early-access branch adds public tools, checklists, and separate requests for beta and offer updates. Local production compile, changed-route types, and public browser verification passed. Production remains on its prior Vercel deployment.
