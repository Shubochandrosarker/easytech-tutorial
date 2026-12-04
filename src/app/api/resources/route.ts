import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/resources?type=TIP&q=...
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const q = searchParams.get('q')
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100)

  const session = await getServerSession(authOptions)
  const premium = Boolean(session?.user?.premium)
  const isAdmin = session?.user?.role === 'ADMIN'

  const resources = await db.resource.findMany({
    where: type ? { type } : undefined,
    include: { author: { select: { id: true, name: true, image: true, role: true } } },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  let result = resources.map((r) => ({
    ...r,
    locked: r.isPremium && !premium && !isAdmin,
    content: r.isPremium && !premium && !isAdmin ? '' : r.content,
  }))

  if (q) {
    const query = q.toLowerCase()
    result = result.filter(
      (r) =>
        r.title.toLowerCase().includes(query) ||
        r.content.toLowerCase().includes(query)
    )
  }

  return NextResponse.json(result.slice(0, limit))
}

// POST /api/resources — CREATOR/ADMIN
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR')) {
    return NextResponse.json({ error: 'Only creators and admins can publish resources.' }, { status: 403 })
  }

  const body = await request.json()
  const { title, content, type, category, videoUrl, thumbnailUrl, isPremium } = body

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json({ error: 'Title and content are required.' }, { status: 400 })
  }
  if (type === 'VIDEO' && !videoUrl) {
    return NextResponse.json({ error: 'Video URL is required for VIDEO resources.' }, { status: 400 })
  }

  const resource = await db.resource.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      type: ['TIP', 'GUIDE', 'ARTICLE', 'VIDEO'].includes(type) ? type : 'ARTICLE',
      category: category || 'General',
      videoUrl: videoUrl || null,
      thumbnailUrl: thumbnailUrl || null,
      isPremium: Boolean(isPremium),
      authorId: session.user.id,
    },
  })

  return NextResponse.json(resource, { status: 201 })
}
