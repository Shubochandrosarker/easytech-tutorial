# Public early access operations

This release adds a public early-access entry with three free tools and two checklists. Existing member pages are reached through their normal account flow. The public entry links to the current AppSumo offer.

## Beta and offers

- The beta request opens an email draft to hello@insightistic.com with a product and workflow prompt. Sort requests by product and workflow. Track requested, invited, tested, and closed in the existing work tracker. Invite members when a suitable test is ready and record actionable feedback.
- The offer updates request has its own explicit marketing opt-in wording. Maintain the consent record, review suppression, and add only confirmed marketing subscribers to the designated audience.
- Approve each promotion's release channel, eligibility, pricing, dates, and redemption route before publishing it. Publish the existing public price link when no promotion has been approved.

## Verification and deployment

The production build and both changed routes passed the scoped type check. The existing full-repo typecheck reports missing Socket.IO example dependencies and baseline issues in the seed, course API, YouTube player, and auth proxy. Changed-file lint reports one existing homepage warning outside this change. The local built site returned 200 for the home and early-access pages. The public links and canonical were verified in a browser. Existing tools and resources continue to redirect anonymous visitors to login.

The current Vercel build command includes Prisma push. Confirm the configured preview database and production recovery point before deploying this branch. Vercel source parity for the current production deployment is unknown.
