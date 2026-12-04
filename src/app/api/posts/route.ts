import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isPremiumNow } from '@/lib/auth'
import { db } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'

// Media URLs must be http(s) links (YouTube, Spotify, audio, image hosts)
function isSafeMediaUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

// GET /api/posts?type=QUESTION&category=SaaS&q=react&limit=10
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const category = searchParams.get('category')
  const q = searchParams.get('q')
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100)

  const session = await getServerSession(authOptions)
  const premium = Boolean(session?.user?.premium)
  const isAdmin = session?.user?.role === 'ADMIN'

  const posts = await db.post.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(category ? { category } : {}),
    },
    include: {
      author: { select: { id: true, name: true, image: true, role: true } },
      _count: { select: { comments: true } },
    },
    orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  })

  // Compute which authors are premium members (for the author badge)
  const authorIds = [...new Set(posts.map((p) => p.authorId))]
  const authors = await db.user.findMany({
    where: { id: { in: authorIds } },
    select: { id: true, subscriptions: { select: { status: true, currentPeriodEnd: true } } },
  })
  const authorPremium = new Map(
    authors.map((a) => [a.id, isPremiumNow(a.subscriptions)])
  )

  let result = posts.map((p) => ({
    ...p,
    authorPremium: authorPremium.get(p.authorId) || false,
    locked: p.isPremium && !premium && !isAdmin,
    content: p.isPremium && !premium && !isAdmin ? '' : p.content,
  }))

  if (q) {
    const query = q.toLowerCase()
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.content.toLowerCase().includes(query)
    )
  }

  return NextResponse.json(result.slice(0, limit))
}

// POST /api/posts
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in to post.' }, { status: 401 })
  }

  // Spam protection: max 10 posts per user per 5 minutes
  if (!rateLimit(`post:${session.user.id}`, 10, 5 * 60 * 1000)) {
    return NextResponse.json({ error: 'You are posting too quickly. Please wait a moment.' }, { status: 429 })
  }

  const body = await request.json()
  const { title, content, type, category, mediaType, mediaUrl, thumbnailUrl, isPremium } = body

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json({ error: 'Title and content are required.' }, { status: 400 })
  }
  if (title.trim().length > 160) {
    return NextResponse.json({ error: 'Title is too long (max 160 characters).' }, { status: 400 })
  }
  if (content.trim().length > 20000) {
    return NextResponse.json({ error: 'Post content is too long (max 20,000 characters).' }, { status: 400 })
  }
  if (mediaType && mediaType !== 'NONE' && !mediaUrl) {
    return NextResponse.json(
      { error: 'Media URL is required when a media type is selected.' },
      { status: 400 }
    )
  }
  if (mediaUrl && !isSafeMediaUrl(mediaUrl)) {
    return NextResponse.json({ error: 'Media URL must be a valid http(s) link.' }, { status: 400 })
  }

  const canSetPremium = session.user.role === 'ADMIN' || session.user.role === 'CREATOR'

  const post = await db.post.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      type: ['QUESTION', 'GUIDE', 'DISCUSSION'].includes(type) ? type : 'DISCUSSION',
      category: category || 'General',
      mediaType: ['NONE', 'VIDEO', 'AUDIO', 'IMAGE'].includes(mediaType) ? mediaType : 'NONE',
      mediaUrl: mediaType && mediaType !== 'NONE' ? mediaUrl : null,
      thumbnailUrl: thumbnailUrl || null,
      isPremium: canSetPremium ? Boolean(isPremium) : false,
      authorId: session.user.id,
    },
    include: {
      author: { select: { id: true, name: true, image: true, role: true } },
      _count: { select: { comments: true } },
    },
  })

  return NextResponse.json(post, { status: 201 })
}
