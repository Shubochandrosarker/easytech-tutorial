import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/courses/[id] — premium gated lesson content
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id
  const premium = Boolean(session?.user?.premium)
  const isAdmin = session?.user?.role === 'ADMIN'
  const isCreator = session?.user?.role === 'CREATOR'

  const course = await db.course.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, image: true } },
      lessons: { orderBy: { order: 'asc' } },
    },
  })

  if (!course) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  }
  if (!course.isPublished && !(isAdmin || (isCreator && course.authorId === userId))) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  }

  const hasAccess = !course.isPremium || premium || isAdmin || (isCreator && course.authorId === userId)

  let enrollment = null
  if (userId) {
    enrollment = await db.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: id } },
    })
  }

  const lessons = course.lessons.map((l) => {
    const unlocked = hasAccess || l.isFreePreview
    return {
      id: l.id,
      title: l.title,
      description: unlocked ? l.description : null,
      videoUrl: unlocked ? l.videoUrl : null,
      duration: l.duration,
      order: l.order,
      notes: unlocked ? l.notes : null,
      isFreePreview: l.isFreePreview,
      unlocked,
      completed: enrollment ? JSON.parse(enrollment.completedLessons).includes(l.id) : false,
    }
  })

  return NextResponse.json({
    id: course.id,
    title: course.title,
    description: course.description,
    season: course.season,
    level: course.level,
    thumbnail: course.thumbnail,
    isPremium: course.isPremium,
    isPublished: course.isPublished,
    author: course.author,
    hasAccess,
    enrolled: Boolean(enrollment),
    completedLessons: enrollment ? JSON.parse(enrollment.completedLessons) : [],
    lessons,
  })
}

// PATCH /api/courses/[id] — creator/admin (publish toggle, edits)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const course = await db.course.findUnique({ where: { id }, select: { authorId: true } })
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  if (session.user.role !== 'ADMIN' && course.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json()
  const data: Record<string, unknown> = {}
  if (body.isPublished !== undefined) data.isPublished = Boolean(body.isPublished)
  if (body.isPremium !== undefined) data.isPremium = Boolean(body.isPremium)
  if (body.title) data.title = body.title.trim()
  if (body.description) data.description = body.description.trim()
  if (body.season !== undefined) data.season = body.season?.trim() || null
  if (body.level) data.level = body.level
  if (body.thumbnail !== undefined) data.thumbnail = body.thumbnail

  const updated = await db.course.update({ where: { id }, data })
  return NextResponse.json(updated)
}

// DELETE /api/courses/[id] — creator/admin
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const course = await db.course.findUnique({ where: { id }, select: { authorId: true } })
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  if (session.user.role !== 'ADMIN' && course.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.course.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
