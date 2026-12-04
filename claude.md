# Jolley Community — Claude / AI agent entry

Read [AGENTS.md](AGENTS.md), [Memory/current-status.md](Memory/current-status.md), [Memory/operations.md](Memory/operations.md), and the newest dated entry under [Memory/work-log](Memory/work-log/) before changing this project.

## Current scope

WPISTIC community product: feed, courses, resources, podcast, members, tools marketplace, and account/admin workflows. Local checkout and production deployment are separate evidence surfaces. The active Vercel production project is `jolleycommunity`; a public custom-domain alias responds, while a deployment-specific URL may require Vercel authentication.

## Non-negotiable handling

- Do not print, copy, commit, or expose `.env`, `.env.local`, database URLs, auth secrets, seed passwords, customer data, or production records.
- Do not run seed, schema push, migrations, checkout, billing, or destructive database commands against production.
- Preserve the existing dirty working tree. Do not reset, clean, stash, move, or overwrite its application changes.
- Do not deploy, change domains/DNS, or modify Vercel configuration without specific authorization.
- Separate local source, GitHub default, CI, Vercel deployment, and public HTTP observations in every status report.

See [Memory/Templates/session-update.md](Memory/Templates/session-update.md) and [Memory/Templates/season-update.md](Memory/Templates/season-update.md).
