import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, isPremiumNow } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/posts/[id]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const premium = Boolean(session?.user?.premium)
  const isAdmin = session?.user?.role === 'ADMIN'

  const post = await db.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, image: true, role: true, bio: true, createdAt: true } },
      comments: {
        include: { author: { select: { id: true, name: true, image: true, role: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  const subs = await db.subscription.findMany({
    where: { userId: post.authorId },
    select: { status: true, currentPeriodEnd: true },
  })

  const locked = post.isPremium && !premium && !isAdmin
  return NextResponse.json({
    ...post,
    authorPremium: isPremiumNow(subs),
    locked,
    content: locked ? '' : post.content,
  })
}

// DELETE /api/posts/[id] — author or admin only
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const post = await db.post.findUnique({ where: { id }, select: { authorId: true } })
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }
  if (post.authorId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.post.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
