# Architecture

## Verified from repository configuration and README

- Next.js 16 application using React 19 and TypeScript.
- Prisma 6 with a SQLite schema for local development and a PostgreSQL schema for Vercel configuration.
- NextAuth credentials/JWT flow, bcrypt password hashing, API routes, and server-side persistence are described by project records and source structure.
- Vercel project is named `jolleycommunity`; `vercel.json` configures a PostgreSQL schema generation and `prisma db push` before `next build`.
- Product areas documented in the README include community, courses, resources, podcast, members, tools marketplace, and admin.

## Boundaries and unknowns

- Production database provider, retention, backup schedule, and restore evidence: UNKNOWN.
- Production Git commit associated with the active custom domain: UNKNOWN.
- Tenant/subscription entitlement integration with WPistic products: not verified in this audit.
- Vercel's configured build command invokes `db push`; its production safety and migration behavior need review before further releases.
