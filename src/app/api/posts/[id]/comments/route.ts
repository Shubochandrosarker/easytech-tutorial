import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/posts/[id]/comments
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const comments = await db.comment.findMany({
    where: { postId: id },
    include: { author: { select: { id: true, name: true, image: true, role: true } } },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(comments)
}

// POST /api/posts/[id]/comments
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to comment.' }, { status: 401 })
  }

  // Spam protection: max 20 comments per user per 5 minutes
  if (!rateLimit(`comment:${session.user.id}`, 20, 5 * 60 * 1000)) {
    return NextResponse.json({ error: 'You are commenting too quickly. Please wait a moment.' }, { status: 429 })
  }

  const body = await request.json()
  if (!body?.content?.trim()) {
    return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 })
  }
  if (body.content.trim().length > 5000) {
    return NextResponse.json({ error: 'Comment is too long (max 5,000 characters).' }, { status: 400 })
  }

  const post = await db.post.findUnique({ where: { id }, select: { id: true } })
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  const comment = await db.comment.create({
    data: { content: body.content.trim(), postId: id, authorId: session.user.id },
    include: { author: { select: { id: true, name: true, image: true, role: true } } },
  })

  return NextResponse.json(comment, { status: 201 })
}
