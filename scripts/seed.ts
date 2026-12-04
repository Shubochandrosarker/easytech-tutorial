import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

const thumb = (seed: string, w = 640, h = 360) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`
const avatar = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=1f2937`

// Demo lesson videos. Replace these with your own YouTube links — upload your
// videos to YouTube as **Unlisted** (Private videos cannot be embedded) and
// paste the watch URLs in Admin > Lessons. See README > "Video hosting".
const SAMPLE_YT = [
  'https://www.youtube.com/watch?v=k7o9R6eaSes', // Next.js full tutorial
  'https://www.youtube.com/watch?v=SqcY0GlETPk', // React tutorial for beginners
  'https://www.youtube.com/watch?v=jQ1sfKIl50E', // Figma crash course
  'https://www.youtube.com/watch?v=K5KVEU3aaeQ', // Python full course
  'https://www.youtube.com/watch?v=MJn4PW0pXp4', // Marketing strategies
  'https://www.youtube.com/watch?v=CBUF5V4iNgU', // Digital marketing 101
]

// Google sample clips — used only as podcast demo audio placeholders
const SAMPLE_CLIPS = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
]

async function main() {
  console.log('Seeding JOLLEY COMMUNITY...')
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@2026'

  await db.comment.deleteMany()
  await db.post.deleteMany()
  await db.order.deleteMany()
  await db.tool.deleteMany()
  await db.enrollment.deleteMany()
  await db.lesson.deleteMany()
  await db.course.deleteMany()
  await db.resource.deleteMany()
  await db.episode.deleteMany()
  await db.subscription.deleteMany()
  await db.setting.deleteMany()
  await db.user.deleteMany()

  // ---------- Users ----------
  const adminHash = await bcrypt.hash(adminPassword, 12)
  const creatorHash = await bcrypt.hash('Creator@2026', 12)
  const memberHash = await bcrypt.hash('Member@2026', 12)

  const admin = await db.user.create({
    data: {
      name: 'Jolley Admin',
      email: 'admin@jolley.tv',
      passwordHash: adminHash,
      role: 'ADMIN',
      image: avatar('JolleyAdmin'),
      bio: 'Founder of the WPISTIC ecosystem. Building tools for creators.',
    },
  })

  const creator = await db.user.create({
    data: {
      name: 'Maya Chen',
      email: 'creator@jolley.tv',
      passwordHash: creatorHash,
      role: 'CREATOR',
      image: avatar('MayaChen'),
      bio: 'Course creator & product educator. I make the tutorials you love.',
    },
  })

  const premiumNames = [
    ['Rahul Sharma', 'rahul@jolley.tv'],
    ['Emma Wilson', 'emma@jolley.tv'],
    ['David Okafor', 'david@jolley.tv'],
  ]
  const premiumUsers = []
  for (const [name, email] of premiumNames) {
    const u = await db.user.create({
      data: {
        name: name as string,
        email: email as string,
        passwordHash: memberHash,
        role: 'USER',
        image: avatar(name as string),
        bio: `${name} — premium community member.`,
      },
    })
    premiumUsers.push(u)
  }

  const freeNames = [
    ['Lena Fischer', 'lena@jolley.tv'],
    ['Tom Alvarez', 'tom@jolley.tv'],
    ['Aisha Khan', 'aisha@jolley.tv'],
    ['Marco Rossi', 'marco@jolley.tv'],
  ]
  const freeUsers = []
  for (const [name, email] of freeNames) {
    const u = await db.user.create({
      data: {
        name: name as string,
        email: email as string,
        passwordHash: memberHash,
        role: 'USER',
        image: avatar(name as string),
        bio: `Explorer in the Jolley community.`,
      },
    })
    freeUsers.push(u)
  }

  // ---------- Subscriptions (premium = has any active ecosystem subscription) ----------
  const plans = ['WPISTIC SaaS Pro', 'Plugin Bundle', 'Tools Suite', 'WPISTIC All-Access']
  await db.subscription.create({
    data: {
      userId: admin.id,
      plan: 'WPISTIC All-Access',
      status: 'ACTIVE',
      provider: 'manual',
      currentPeriodEnd: null,
    },
  })
  await db.subscription.create({
    data: {
      userId: creator.id,
      plan: 'WPISTIC All-Access',
      status: 'ACTIVE',
      provider: 'manual',
      currentPeriodEnd: null,
    },
  })
  for (let i = 0; i < premiumUsers.length; i++) {
    await db.subscription.create({
      data: {
        userId: premiumUsers[i].id,
        plan: plans[i % plans.length],
        status: 'ACTIVE',
        provider: 'manual',
        currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30 * (i + 1)),
      },
    })
  }

  // ---------- Posts (community: questions, guides, discussions) ----------
  const postSeeds = [
    {
      authorId: admin.id,
      title: 'Welcome to the Jolley Community!',
      content:
        "Welcome to **Jolley Community** — the private hub for the WPISTIC ecosystem.\n\nHere is what you can do:\n\n- **Ask questions** in the community feed\n- **Drop guides and product walkthroughs** (video, audio or text)\n- **Watch every course** — all content is free during our launch phase\n- **Grab free resources** — tips, guides and articles\n- **Listen to our podcast** — episodes sync automatically from our RSS feed\n- **Shop the toolkit** — member pricing + early access on every tool we ship\n\nAs the community grows we will introduce premium categories, but for now: everything is free. Introduce yourself below!",
      type: 'DISCUSSION',
      category: 'Ecosystem',
      pinned: true,
    },
    {
      authorId: premiumUsers[0].id,
      title: 'How do I connect the WPISTIC plugin to my existing workflow?',
      content:
        'I installed the plugin bundle but the webhook trigger is not firing when my SaaS sends events. Has anyone integrated this with an event-driven pipeline? Any pointer would help.',
      type: 'QUESTION',
      category: 'Plugins',
    },
    {
      authorId: creator.id,
      title: 'Guide: Setting up your first automation in 5 minutes',
      content:
        "This guide walks you through the fastest path from zero to a working automation.\n\n1. Open the dashboard and create a new workspace\n2. Connect your data source under **Integrations**\n3. Pick a template — we ship 20+ starter automations\n4. Toggle it live and watch the run log\n\nPro tip: start with the *Daily Digest* template, it is the most forgiving for beginners.",
      type: 'GUIDE',
      category: 'SaaS',
      mediaType: 'VIDEO',
      mediaUrl: SAMPLE_YT[4],
    },
    {
      authorId: premiumUsers[1].id,
      title: 'Discussion: Which tool in the suite saves you the most time?',
      content:
        'For me it is the batch editor — I process client assets in bulk and it cut my editing time roughly in half. Curious what everyone else relies on daily.',
      type: 'DISCUSSION',
      category: 'Tools',
    },
    {
      authorId: creator.id,
      title: 'Member guide: Getting the most out of the community',
      content:
        'A quick rundown of everything members get right now: every course and lesson unlocked, all guides and resources, priority Q&A replies from the team, and early access with discounted pricing on every WPISTIC tool. Bookmark this one.',
      type: 'GUIDE',
      category: 'Ecosystem',
    },
    {
      authorId: premiumUsers[2].id,
      title: 'Feature request: keyboard shortcuts for the dashboard',
      content:
        'Love the new dashboard. Would be great to have cmd+k style navigation and shortcuts for creating posts. Anyone else want this?',
      type: 'QUESTION',
      category: 'SaaS',
    },
    {
      authorId: freeUsers[0].id,
      title: 'Just joined — hello everyone!',
      content:
        'Hi all, I am a freelancer exploring the ecosystem before subscribing. The free resources here are already gold. Looking forward to learning with you.',
      type: 'DISCUSSION',
      category: 'General',
    },
    {
      authorId: admin.id,
      title: 'Product update: Plugin v2.4 is live',
      content:
        "Plugin v2.4 ships today:\n\n- 2x faster sync engine\n- New triggers: form submitted, tag added\n- Fixed the timezone bug some of you reported\n\nMembers get it first via the Tools page — grab it with your member discount.",
      type: 'DISCUSSION',
      category: 'Plugins',
      pinned: false,
    },
  ]

  const createdPosts = []
  for (const p of postSeeds) {
    const created = await db.post.create({
      data: {
        ...p,
        thumbnailUrl: p.mediaType === 'VIDEO' ? thumb(p.title) : null,
      },
    })
    createdPosts.push(created)
  }

  // ---------- Comments ----------
  const commentSeeds = [
    { postId: createdPosts[0].id, authorId: freeUsers[0].id, content: 'Excited to be here! The community looks amazing already.' },
    { postId: createdPosts[0].id, authorId: premiumUsers[0].id, content: 'Been waiting for this. Great to finally have one home for everything.' },
    { postId: createdPosts[1].id, authorId: creator.id, content: 'Check that your webhook secret matches the one in the plugin settings — that fixed it for me last week.' },
    { postId: createdPosts[2].id, authorId: premiumUsers[1].id, content: 'The Daily Digest template is underrated. Set it up in 3 minutes.' },
    { postId: createdPosts[6].id, authorId: admin.id, content: 'Welcome Lena! Everything is free during launch — and members get early access + discounts on all our tools.' },
  ]
  for (const c of commentSeeds) {
    await db.comment.create({ data: c })
  }

  // ---------- Courses ----------
  const course1 = await db.course.create({
    data: {
      title: 'WPISTIC SaaS Mastery: From Setup to Scale',
      description:
        'The complete course for the WPISTIC SaaS. Learn every feature, every workflow and the automations the pros use. Free for every member during launch.',
      season: 'Season 1',
      level: 'intermediate',
      thumbnail: thumb('saas-mastery'),
      isPremium: false,
      isPublished: true,
      authorId: creator.id,
      lessons: {
        create: [
          {
            title: 'Welcome & Platform Tour',
            description: 'A full walkthrough of the dashboard, workspaces and settings.',
            videoUrl: SAMPLE_YT[0],
            duration: 596,
            order: 1,
            isFreePreview: true,
            notes: '## What you will learn\n- Dashboard layout\n- Workspaces vs projects\n- Where every setting lives',
          },
          {
            title: 'Workspaces & Team Permissions',
            description: 'Structure your teams for speed without chaos.',
            videoUrl: SAMPLE_YT[1],
            duration: 655,
            order: 2,
          },
          {
            title: 'Automations Deep Dive',
            description: 'Triggers, conditions and the template library.',
            videoUrl: SAMPLE_YT[2],
            duration: 15,
            order: 3,
          },
          {
            title: 'Integrations & Webhooks',
            description: 'Connect the SaaS to anything with a URL.',
            videoUrl: SAMPLE_YT[3],
            duration: 15,
            order: 4,
          },
        ],
      },
    },
  })

  const course2 = await db.course.create({
    data: {
      title: 'Plugin Development Bootcamp',
      description:
        'Build your own plugins for the WPISTIC ecosystem. Hands-on bootcamp with real projects. Season 2 covers advanced hooks. Free for every member during launch.',
      season: 'Season 2',
      level: 'advanced',
      thumbnail: thumb('plugin-bootcamp'),
      isPremium: false,
      isPublished: true,
      authorId: admin.id,
      lessons: {
        create: [
          {
            title: 'Plugin Architecture 101',
            description: 'How plugins are loaded, sandboxed and versioned.',
            videoUrl: SAMPLE_YT[1],
            duration: 15,
            order: 1,
            isFreePreview: true,
          },
          {
            title: 'Building Your First Plugin',
            description: 'From manifest to marketplace submission.',
            videoUrl: SAMPLE_YT[2],
            duration: 15,
            order: 2,
          },
        ],
      },
    },
  })

  await db.course.create({
    data: {
      title: 'Community Tools Starter (Free Course)',
      description:
        'A completely free mini-course for every community member: set up your tools, join the workflow, get productive on day one.',
      level: 'beginner',
      thumbnail: thumb('free-starter'),
      isPremium: false,
      isPublished: true,
      authorId: creator.id,
      lessons: {
        create: [
          {
            title: 'Setting Up Your Account',
            description: 'Profiles, notifications and preferences.',
            videoUrl: SAMPLE_YT[0],
            duration: 596,
            order: 1,
          },
          {
            title: 'Joining Your First Project',
            description: 'Collaboration basics inside the tools suite.',
            videoUrl: SAMPLE_YT[2],
            duration: 15,
            order: 2,
          },
        ],
      },
    },
  })

  await db.course.create({
    data: {
      title: 'Advanced Analytics Playbook (Coming Soon)',
      description: 'Draft — will be published with Season 3. Members get notified first.',
      level: 'advanced',
      thumbnail: thumb('analytics-playbook'),
      isPremium: false,
      isPublished: false,
      authorId: creator.id,
      lessons: {
        create: [
          {
            title: 'Draft lesson: Metrics that matter',
            videoUrl: SAMPLE_YT[1],
            duration: 655,
            order: 1,
          },
        ],
      },
    },
  })

  // ---------- Resources (free + premium) ----------
  const resourceSeeds = [
    {
      authorId: creator.id,
      title: 'Tip: The 2-minute dashboard cleanup',
      content:
        'Archive abandoned workspaces weekly. Archived workspaces stop counting against automation limits but keep their history. Two minutes every Friday saves hours of clutter.',
      type: 'TIP',
      category: 'SaaS',
    },
    {
      authorId: admin.id,
      title: 'Guide: Choosing the right subscription for you',
      content:
        "Any subscription to a WPISTIC product unlocks the full community — courses, member posts and priority help.\n\n| If you mainly... | Get |\n|---|---|\n| Automate workflows | WPISTIC SaaS Pro |\n| Extend the platform | Plugin Bundle |\n| Process assets | Tools Suite |\n\nAll of them include premium community access. Upgrade once, unlock everything.",
      type: 'GUIDE',
      category: 'Ecosystem',
    },
    {
      authorId: creator.id,
      title: 'Article: Why community-driven products win',
      content:
        'Products with active communities retain users dramatically better. When questions get answered in hours instead of tickets-in-days, users build workflows they do not want to leave. That is the whole thesis of Jolley Community: make premium mean access to people, not just features.',
      type: 'ARTICLE',
      category: 'General',
    },
    {
      authorId: creator.id,
      title: 'Video tip: Bulk-editing assets like a pro',
      content:
        'In this short video I show the batch editor workflow I use for client work — filters, saved presets and the export queue.',
      type: 'VIDEO',
      category: 'Tools',
      videoUrl: SAMPLE_YT[2],
      thumbnailUrl: thumb('bulk-editing'),
    },
    {
      authorId: admin.id,
      title: 'Guide: The complete automation playbook (28 pages)',
      content:
        'The full playbook we use internally: every automation template, the monitoring setup, failure alerts and the audit checklist. Premium members, Members: this replaces hours of trial and error.',
      type: 'GUIDE',
      category: 'SaaS',
    },
    {
      authorId: creator.id,
      title: 'Tip: Notification settings that keep you sane',
      content:
        'Set mentions and replies to push, everything else to daily digest. Done. You will never miss a real conversation and you will stop checking the dashboard every 10 minutes.',
      type: 'TIP',
      category: 'General',
    },
    {
      authorId: creator.id,
      title: 'Video: Private walkthrough of the beta plugin',
      content: 'First look at the unreleased beta plugin and its roadmap — early-access members saw it here first.',
      type: 'VIDEO',
      category: 'Plugins',
      videoUrl: SAMPLE_YT[1],
      thumbnailUrl: thumb('beta-plugin'),
    },
    {
      authorId: admin.id,
      title: 'Article: How to ask questions that get answered fast',
      content:
        'The fastest way to get help here: 1) one-line summary of the goal, 2) what you tried, 3) the exact error, 4) screenshots if relevant. Questions formatted like this get answers in minutes, not hours.',
      type: 'ARTICLE',
      category: 'General',
    },
  ]
  for (const r of resourceSeeds) {
    await db.resource.create({ data: r })
  }

  // ---------- Tools marketplace (WPISTIC ecosystem products) ----------
  // memberPrice is the guaranteed community discount; earlyAccess tools can be
  // bought before the public release date.
  const toolSeeds = [
    {
      name: 'WPISTIC SaaS Pro',
      slug: 'wpistic-saas-pro',
      tagline: 'The core platform: workspaces, automations and integrations.',
      description:
        'Everything you need to run client work on autopilot — unlimited workspaces, the automation builder with 20+ starter templates, webhooks and the full integration library. Members pay the discounted price forever, not just the first year.',
      category: 'SAAS',
      icon: '⚡',
      regularPrice: 29,
      memberPrice: 19,
      earlyAccess: false,
      status: 'AVAILABLE',
      order: 1,
    },
    {
      name: 'Plugin Bundle',
      slug: 'wpistic-plugin-bundle',
      tagline: 'Every plugin we ship, one license, all future updates.',
      description:
        'The complete plugin collection for the WPISTIC platform: the automation triggers pack, the CRM bridge, the analytics widget and every future plugin we release while your license is active.',
      category: 'PLUGIN',
      icon: '🧩',
      regularPrice: 49,
      memberPrice: 29,
      earlyAccess: false,
      status: 'AVAILABLE',
      order: 2,
    },
    {
      name: 'Batch Editor Pro',
      slug: 'batch-editor-pro',
      tagline: 'Process hundreds of client assets in minutes, not hours.',
      description:
        'Bulk-edit, watermark, resize and export entire asset libraries with saved presets and an export queue. Early-access members get the unreleased v3 build with the new AI masking engine before anyone else.',
      category: 'TOOL',
      icon: '🎛️',
      regularPrice: 39,
      memberPrice: 24,
      earlyAccess: true,
      earlyAccessNote:
        'You bought early access! Reply to your order confirmation email with your WPISTIC account ID and we will enable the v3 beta build on your license within 24 hours.',
      status: 'AVAILABLE',
      order: 3,
    },
    {
      name: 'AI Copy Assistant',
      slug: 'ai-copy-assistant',
      tagline: 'Product copy, emails and posts drafted in your brand voice.',
      description:
        'A writing assistant trained on your product docs and tone of voice. Drafts landing pages, release notes and community posts, then polishes them to match your brand. Community members got this before the public launch.',
      category: 'SAAS',
      icon: '✍️',
      regularPrice: 19,
      memberPrice: 12,
      earlyAccess: true,
      earlyAccessNote:
        'Early-access seats are limited. After payment, the team will email your activation link — usually within a few hours.',
      status: 'AVAILABLE',
      order: 4,
    },
    {
      name: 'Theme Forge',
      slug: 'theme-forge',
      tagline: 'Design tokens to branded themes in one click.',
      description:
        'Generate production-ready themes for WPISTIC products from a single brand palette: dark mode included, accessibility checked, exportable tokens for Tailwind and CSS.',
      category: 'PLUGIN',
      icon: '🎨',
      regularPrice: 29,
      memberPrice: 17,
      earlyAccess: false,
      status: 'AVAILABLE',
      order: 5,
    },
    {
      name: 'Analytics Kit',
      slug: 'analytics-kit',
      tagline: 'The metrics dashboard we use internally, ready to deploy.',
      description:
        'Plug-and-play analytics for the whole ecosystem: funnel tracking, cohort retention and automation-health alerts. Coming soon — members get first access and the founding-member price.',
      category: 'TOOL',
      icon: '📊',
      regularPrice: 59,
      memberPrice: 39,
      earlyAccess: true,
      earlyAccessNote:
        'Early-access buyers join the private beta cohort and get lifetime founding-member pricing.',
      releaseDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
      status: 'COMING_SOON',
      order: 6,
    },
  ]
  for (const t of toolSeeds) {
    await db.tool.create({ data: t })
  }

  // ---------- Podcast episodes (sample; real ones sync from RSS) ----------
  const episodeSeeds = [
    {
      guid: 'sample-ep-001',
      title: 'Ep 12: Building a paid community that people actually pay for',
      audioUrl: SAMPLE_CLIPS[0],
      description:
        'Why access beats features, how we price premium, and what we learned launching the Jolley community.',
      duration: 2840,
    },
    {
      guid: 'sample-ep-002',
      title: 'Ep 11: The plugin economy — building tools people love',
      audioUrl: SAMPLE_CLIPS[1],
      description: 'A conversation about plugin design, versioning and the marketplace roadmap.',
      duration: 3120,
    },
    {
      guid: 'sample-ep-003',
      title: 'Ep 10: From freelancer to product studio',
      audioUrl: SAMPLE_CLIPS[2],
      description: 'Scaling from solo client work to a suite of products without burning out.',
      duration: 2610,
    },
  ]
  for (let i = 0; i < episodeSeeds.length; i++) {
    const ep = episodeSeeds[i]
    await db.episode.create({
      data: {
        ...ep,
        imageUrl: thumb('podcast-ep-' + i, 300, 300),
        pubDate: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000),
      },
    })
  }

  // ---------- Settings: default podcast RSS (replace with your Spotify feed in Admin) ----------
  await db.setting.upsert({
    where: { key: 'podcast_rss_url' },
    update: {},
    create: {
      key: 'podcast_rss_url',
      value: 'https://lexfridman.com/feed/podcast/', // placeholder demo feed — change in Admin > Settings
    },
  })

  // ---------- Enrollment demo ----------
  await db.enrollment.create({
    data: {
      userId: premiumUsers[0].id,
      courseId: course1.id,
      completedLessons: JSON.stringify([]),
    },
  })

  const counts = {
    users: await db.user.count(),
    subscriptions: await db.subscription.count(),
    posts: await db.post.count(),
    comments: await db.comment.count(),
    courses: await db.course.count(),
    lessons: await db.lesson.count(),
    resources: await db.resource.count(),
    episodes: await db.episode.count(),
  }
  console.log('Seed complete:', counts)
  console.log('Admin login: admin@jolley.tv / ' + adminPassword)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
