import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/resources/[id] — premium gated
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const premium = Boolean(session?.user?.premium)
  const isAdmin = session?.user?.role === 'ADMIN'

  const resource = await db.resource.findUnique({
    where: { id },
    include: { author: { select: { id: true, name: true, image: true, role: true, bio: true } } },
  })

  if (!resource) {
    return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
  }

  const locked = resource.isPremium && !premium && !isAdmin
  return NextResponse.json({
    ...resource,
    locked,
    content: locked ? '' : resource.content,
    videoUrl: locked ? null : resource.videoUrl,
  })
}

// DELETE /api/resources/[id] — author/admin
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const resource = await db.resource.findUnique({ where: { id }, select: { authorId: true } })
  if (!resource) return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
  if (session.user.role !== 'ADMIN' && resource.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.resource.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
