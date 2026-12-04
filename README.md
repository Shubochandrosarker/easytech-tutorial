# JOLLEY COMMUNITY

**The private community platform for the WPISTIC ecosystem.**

Premium members (anyone subscribed to any WPISTIC SaaS, plugin, or tool) get full access to paid courses, member-only posts and premium resources. Free members get the community feed, free resources, free-preview lessons and the podcast. Built with Next.js 16, TypeScript, Prisma and PostgreSQL â€” deploy-ready for Vercel.

---

## Features

| Area | What you get |
|---|---|
| **Community** | Questions, guides and discussions â€” with text (markdown), video (YouTube/MP4), audio, or image attachments. Comments, categories and search. |
| **Custom video player** | Videos hosted as **Unlisted** on YouTube play inside our own chrome-less player (no YouTube branding or controls, no download, members-only watermark). Built on the official IFrame API. |
| **Tools marketplace** | Every WPISTIC SaaS/plugin/tool listed in the community. Members always pay the discounted **member price**, get **early access** to unreleased tools, and check out with a secure server-side order flow (demo gateway; Stripe/Paddle-ready). |
| **Member tiers** | FREE / PREMIUM, plus USER / CREATOR / ADMIN roles. Premium is granted by any active ecosystem subscription (Stripe/manual). Admin panel to grant/revoke. **Launch phase: all content is free** â€” flip any row to premium later by setting its `isPremium` flag. |
| **Courses** | Courses & seasons with lessons, markdown notes, free-preview lessons, progress tracking and auto-completion at 80% watched. |
| **Free resources** | Quick tips, guides, articles and videos. Some marked premium-only (gating is ready for when premium launches). |
| **Podcast** | Connect your show's RSS feed (the one Spotify publishes from). Episodes sync automatically into a dashboard with an audio player and Spotify links. |
| **Members directory** | Everyone categorized: Premium vs Free, with roles, plans and activity counts. |
| **Security** | Route protection middleware, JWT httpOnly sessions, bcrypt passwords, login/register rate limiting, post/comment spam limits, CSP + security headers, server-side price calculation, URL allow-listing. |
| **Admin panel** | Publish/unpublish courses & resources, manage member tiers and roles, configure the podcast RSS feed. |

---

## Quick start (local)

Local development uses **SQLite** â€” zero database setup:

```bash
# 1. Install dependencies (generates the Prisma client automatically)
npm install

# 2. Create the local database + tables
npx prisma db push

# 3. Seed demo content (admin, members, courses, posts, episodes)
npm run db:seed

# 4. Add auth secret (only needed once)
echo "NEXTAUTH_SECRET=$(openssl rand -base64 32)" >> .env

# 5. Run
npm run dev
```

Open http://localhost:3000

### Demo accounts (from seed)

| Role | Email | Password | Tier |
|---|---|---|---|
| Admin | `admin@jolley.tv` | `Admin@2026` (or `SEED_ADMIN_PASSWORD`) | PREMIUM |
| Creator | `creator@jolley.tv` | `Creator@2026` | PREMIUM |
| Premium member | `rahul@jolley.tv` | `Member@2026` | PREMIUM |
| Free member | `lena@jolley.tv` | `Member@2026` | FREE |

---

## Deploy to Vercel

The repo is pre-configured: `vercel.json` builds with the **PostgreSQL schema** (`prisma/schema.postgres.prisma`) and runs `prisma db push` so tables are created automatically on first deploy.

### Step 1 â€” Create a PostgreSQL database

Pick any provider and copy the connection string:

- **Vercel Postgres** (easiest): Vercel Dashboard â†’ **Storage** â†’ *Create Database* â†’ **Postgres** â†’ copy `DATABASE_URL`
- **Neon** (free tier): https://neon.tech â†’ create project â†’ copy connection string (add `?sslmode=require`)
- **Supabase**: Project Settings â†’ Database â†’ Connection string (use the *pooler* URL for serverless)

### Step 2 â€” Push this repo to GitHub and import to Vercel

```bash
# Add your remote and push (or use the GitHub web UI)
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Then: Vercel Dashboard â†’ **Add New Project** â†’ import the repo.

### Step 3 â€” Set environment variables

In Vercel â†’ Project â†’ **Settings â†’ Environment Variables**:

| Variable | Value |
|---|---|
| `DATABASE_URL` | your PostgreSQL connection string |
| `NEXTAUTH_SECRET` | output of `openssl rand -base64 32` |
| `NEXTAUTH_URL` | *(optional)* your final URL; Vercel usually sets it automatically |
| `PODCAST_RSS_URL` | *(optional)* your podcast RSS feed (can also be set later in Admin â†’ Podcast Feed) |

> `NEXTAUTH_URL` must match the deployed URL exactly (no trailing slash) once you attach a custom domain.

### Step 4 â€” Deploy

Click **Deploy**. The build automatically:

1. Generates the Prisma Client from the PostgreSQL schema
2. Creates all tables via `prisma db push`
3. Builds the Next.js app

### Step 5 â€” Seed production content (optional)

To create the production admin account on your live database, run locally against the production DB:

```bash
# Point at your production database
DATABASE_URL="postgres://..." npx prisma db push --schema prisma/schema.postgres.prisma

# Seed demo content (includes the admin login)
DATABASE_URL="postgres://..." SEED_ADMIN_PASSWORD="YourStrongPassword" npm run db:seed
```

Then sign in at `https://your-app.vercel.app/login` with `admin@<your-domain>` â€” the seed uses `admin@jolley.tv`; change the email in `scripts/seed.ts` before seeding production, or promote your own account: register normally â†’ in DB/panel set role to `ADMIN`.

---

## Architecture

```
â”œâ”€â”€ prisma/
â”‚   â”œâ”€â”€ schema.prisma              # SQLite schema (local dev)
â”‚   â””â”€â”€ schema.postgres.prisma     # PostgreSQL schema (Vercel â€” used by vercel.json)
â”œâ”€â”€ scripts/seed.ts                # Demo content + admin account
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ page.tsx               # Dashboard (feed, courses, resources, episodes)
â”‚   â”‚   â”œâ”€â”€ community/             # Feed, post detail, create post
â”‚   â”‚   â”œâ”€â”€ courses/[id]/          # Catalog + lesson player w/ progress
â”‚   â”‚   â”œâ”€â”€ resources/[id]/        # Free & premium resource library
â”‚   â”‚   â”œâ”€â”€ podcasts/              # RSS-synced episode dashboard
â”‚   â”‚   â”œâ”€â”€ members/               # Directory grouped by tier
â”‚   â”‚   â”œâ”€â”€ tools/                 # Tools marketplace + checkout + orders
â”‚   â”‚   â”œâ”€â”€ membership/            # Plans, how premium works, FAQ
â”‚   â”‚   â”œâ”€â”€ login, register/       # Credentials auth (NextAuth)
â”‚   â”‚   â”œâ”€â”€ admin/                 # Creator studio / admin panel
â”‚   â”‚   â””â”€â”€ api/
â”‚   â”‚       â”œâ”€â”€ auth/[...nextauth] # NextAuth (JWT sessions)
â”‚   â”‚       â”œâ”€â”€ posts, comments    # Community + premium gating
â”‚   â”‚       â”œâ”€â”€ courses, enrollments # Course access + progress
â”‚   â”‚       â”œâ”€â”€ resources          # Free/premium resources
â”‚   â”‚       â”œâ”€â”€ episodes           # RSS fetch â†’ parse â†’ upsert
â”‚   â”‚       â”œâ”€â”€ tools, orders      # Tools list, checkout (server-side pricing), demo payment gateway
â”‚   â”‚       â”œâ”€â”€ members            # Public directory
â”‚   â”‚       â””â”€â”€ admin/             # Members mgmt + settings (ADMIN only)
â”‚   â”œâ”€â”€ components/                # UI components (navbar, cards, embeds, youtube-player, admin)
â”‚   â”œâ”€â”€ proxy.ts                   # Route protection (Next 16 proxy, ex-middleware)
â”‚   â””â”€â”€ lib/                       # auth.ts, db.ts, format.ts, rate-limit.ts
â””â”€â”€ vercel.json                    # Production build command
```

### How premium gating works

- `User` â† `Subscription` (any product: SaaS / plugin / tool). An **active** subscription â‡’ `PREMIUM` tier.
- Premium posts, resources and courses return **empty content** to free users via the API (`locked: true`) â€” the UI renders a gold unlock panel.
- Courses support **free-preview lessons** that stay open for everyone.
- Session JWT carries `role` + `premium`; the tier refreshes on session update (e.g. after an admin grants premium, it applies on next session refresh).

### Video hosting â€” private YouTube + custom player

1. Upload your video to YouTube and set visibility to **Unlisted** (link-only, not searchable).
   > Important: *Private* videos **cannot** be embedded anywhere. *Unlisted* videos embed fine while staying out of search and your public channel.
2. Paste the watch URL into the lesson/resource/post video field (Admin panel or post composer).
3. Members watch it in `components/youtube-player.tsx` â€” the official IFrame API with
   `controls=0, modestbranding=1, rel=0, iv_load_policy=3, disablekb=1` on the
   `youtube-nocookie.com` host, wrapped in our own control bar (play/seek/volume/speed/fullscreen),
   a members-only watermark and custom keyboard shortcuts. Right-click is disabled and the iframe
   never receives pointer events, so there is no download path.
4. YouTube's Terms of Service require their small "Watch on YouTube" mark to stay reachable â€”
   everything else is our own chrome.

The player reports progress and auto-marks a lesson complete at 80% watched.

### Tools marketplace & payments

- **Tools** are rows in the `Tool` table (add via seed or Prisma Studio): category (SAAS / PLUGIN / TOOL),
  `regularPrice`, discounted `memberPrice`, `earlyAccess` + `earlyAccessNote`, `status` (AVAILABLE / COMING_SOON).
- **Checkout** (`POST /api/orders`) computes unit price, discount and total **server-side** from the Tool row â€”
  the client never sends monetary values â€” and creates a `PENDING` order with a `JL-XXXXXX` reference.
- **Payment** (`POST /api/orders/[id]/pay`) ships with an instant **demo gateway** (`demo_card` / `demo_wallet`).
  For production, wire Stripe or Paddle at that exact point (see the integration notes in the route file),
  let their webhook flip the order to `PAID`, and keep the same order book.
- Paid early-access orders surface **"Early access granted"** on the Tools page under *My orders*.

### Security

- `src/proxy.ts` (Next.js 16 proxy, formerly middleware) requires a valid NextAuth JWT for every
  community page; unauthenticated visitors are redirected to `/login?callbackUrl=â€¦`.
- All API routes re-check `getServerSession` server-side; admin routes require the ADMIN role.
- bcrypt (cost 12) password hashing; JWT-only httpOnly session cookies.
- Rate limits: 8 login attempts / email / 10 min, 5 registrations / IP / hour,
  10 posts / user / 5 min, 20 comments / user / 5 min, 10 checkouts / user / hour.
- Zod-validated registration; length caps and http(s)-only media URLs on posts and comments.
- CSP, X-Frame-Options, nosniff, Referrer-Policy and Permissions-Policy headers in `next.config.ts`
  (frame-src allow-lists YouTube + Spotify only).

### Podcast RSS integration

`/api/episodes` reads the feed URL from the `Setting` table (set in **Admin â†’ Podcast Feed**; falls back to `PODCAST_RSS_URL` env). It fetches the XML with `fast-xml-parser`, extracts `itunes:` metadata (duration, image, Spotify links), upserts by GUID, and re-syncs at most every 15 minutes (or on-demand via *Sync now*). Works with Spotify for Creators, Buzzsprout, Transistor, RSS.com, Anchor â€” any standard podcast RSS.

---

## Environment variables

See [.env.example](.env.example) for the full list. None are required for local dev except `NEXTAUTH_SECRET`.

## Tech stack

Next.js 16 (App Router) Â· TypeScript Â· Tailwind CSS 4 Â· shadcn/ui Â· Prisma Â· PostgreSQL (prod) / SQLite (dev) Â· NextAuth v4 (credentials + bcrypt) Â· fast-xml-parser Â· sonner

## Roadmap ideas

- Stripe billing â†’ auto-grant premium from real payments (Subscription.provider)
- File uploads via UploadThing/Cloudinary (media is URL-based today â€” works great with YouTube/Spotify links)
- Google/GitHub OAuth providers (NextAuth-ready)
- Email notifications for replies and new episodes
- Course certificates at 100% completion
