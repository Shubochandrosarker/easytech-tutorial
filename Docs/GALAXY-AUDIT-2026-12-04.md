# Jolley Community reconciliation

**Observed:** 2026-12-04 Asia/Dhaka

## Local checkout

- Folder: `jolley_community`; branch `main`; local HEAD `0c96f27`.
- Worktree had 281 modified/untracked paths before this documentation pass. Preserved; no reset, checkout, or synchronization performed.
- Project is Next.js 16 / React 19 / TypeScript / Prisma 6. Source build and tests were not run in this pass.

## GitHub

- Public repository: `Shubochandrosarker/jolley-community`.
- Default branch `main`, current SHA `47b028ba343eb783c17dd8666b46d6b909611cc3`.
- PR #1 merged; no release found; GitHub API deployment list was empty.
- Local HEAD is older and does not match current remote default. Do not overwrite local changes.

## Vercel and public web

- Linked project: `jolleycommunity`.
- Latest inspected production deployment: `dpl_EJ6EGJ2Mds1Yyqrwmed5ozegzbZ7`, state READY. Recent listing also had two Error production attempts; causes not inspected.
- Verified aliases on deployment metadata include `community.wpistic.com`, `jolleycommuniy.vercel.app`, and `jolleycommunity-jolly25.vercel.app`.
- `https://community.wpistic.com/` returned HTTP 200. `https://jolleycommuniy.vercel.app/` returned HTTP 200. A deployment-specific Vercel URL redirected to Vercel sign-in. Another Vercel alias timed out during check; its availability is UNKNOWN.
- Exact source commit for active deployment was not exposed by the inspected metadata fields. A public response does not verify sign-in, member entitlements, checkout, podcast sync, or admin behavior.

## Security and release risks

- README demo login details were removed locally. Do not repeat them from older history.
- `.env` is locally present but no longer shown as tracked in latest commit status; values were not inspected. Never copy it into docs or GitHub.
- Latest local commit states tracked `.env` was removed and credentials were being rotated. Rotation/invalidation is not verified.
- `vercel.json` build command runs `prisma db push` against PostgreSQL. Treat as potentially destructive until reviewed and backed up.
- The root `worklog.md` contains historical test-account details; public-history exposure must be assessed and credentials rotated. This pass did not rewrite the worklog or Git history.

## Required follow-up

1. Reconcile production deployment SHA with GitHub/source and inspect failed deployment causes.
2. Verify credential rotation and remove any remaining reusable credentials from current docs; do not rewrite history without a reviewed plan.
3. Review schema deployment/backup/restore strategy before another production release.
4. Run build/lint and synthetic sign-in, member, course, tools, and admin checks in an approved staging environment.
5. Add this project to the central Galaxy project index and reconciliation registry after ownership/scope review.
