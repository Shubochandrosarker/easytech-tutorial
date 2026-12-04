import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/courses — published courses with stats
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const all = searchParams.get('all') === 'true'
  const session = await getServerSession(authOptions)
  const canSeeDrafts = all && (session?.user?.role === 'ADMIN' || session?.user?.role === 'CREATOR')

  const courses = await db.course.findMany({
    where: canSeeDrafts ? {} : { isPublished: true },
    include: {
      author: { select: { id: true, name: true, image: true } },
      lessons: { select: { id: true, duration: true, isFreePreview: true }, orderBy: { order: 'asc' } },
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(
    courses.map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      season: c.season,
      level: c.level,
      thumbnail: c.thumbnail,
      isPremium: c.isPremium,
      isPublished: c.isPublished,
      author: c.author,
      lessonCount: c.lessons.length,
      totalDuration: c.lessons.reduce((s, l) => s + l.duration, 0),
      freePreviewCount: c.lessons.filter((l) => l.isFreePreview).length,
      enrolledCount: c._count.enrollments,
      createdAt: c.createdAt,
    }))
  )
}

// POST /api/courses — CREATOR/ADMIN
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR')) {
    return NextResponse.json({ error: 'Only creators and admins can publish courses.' }, { status: 403 })
  }

  const body = await request.json()
  const { title, description, season, level, thumbnail, isPremium, isPublished, lessons } = body

  if (!title?.trim() || !description?.trim()) {
    return NextResponse.json({ error: 'Title and description are required.' }, { status: 400 })
  }
  if (!Array.isArray(lessons) || lessons.length === 0) {
    return NextResponse.json({ error: 'At least one lesson is required.' }, { status: 400 })
  }
  for (const l of lessons) {
    if (!l.title?.trim() || !l.videoUrl?.trim()) {
      return NextResponse.json({ error: 'Every lesson needs a title and video URL.' }, { status: 400 })
    }
  }

  const course = await db.course.create({
    data: {
      title: title.trim(),
      description: description.trim(),
      season: season?.trim() || null,
      level: ['beginner', 'intermediate', 'advanced', 'all'].includes(level) ? level : 'all',
      thumbnail: thumbnail || null,
      isPremium: isPremium !== false,
      isPublished: Boolean(isPublished),
      authorId: session.user.id,
      lessons: {
        create: lessons.map((l: { title: string; description?: string; videoUrl: string; duration?: number; notes?: string; isFreePreview?: boolean }, i: number) => ({
          title: l.title.trim(),
          description: l.description?.trim() || null,
          videoUrl: l.videoUrl.trim(),
          duration: Number(l.duration) || 0,
          order: i + 1,
          notes: l.notes?.trim() || null,
          isFreePreview: Boolean(l.isFreePreview),
        })),
      },
    },
    include: { lessons: true },
  })

  return NextResponse.json(course, { status: 201 })
}
