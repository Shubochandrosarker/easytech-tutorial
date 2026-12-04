import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// POST /api/enrollments — enroll in a course and/or mark a lesson complete
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to track progress.' }, { status: 401 })
  }

  const body = await request.json()
  const { courseId, lessonId, complete } = body
  if (!courseId) {
    return NextResponse.json({ error: 'courseId is required.' }, { status: 400 })
  }

  const existing = await db.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId } },
  })

  let completed: string[] = existing ? JSON.parse(existing.completedLessons) : []
  if (lessonId) {
    if (complete) {
      if (!completed.includes(lessonId)) completed = [...completed, lessonId]
    } else {
      completed = completed.filter((id) => id !== lessonId)
    }
  }

  const enrollment = await db.enrollment.upsert({
    where: { userId_courseId: { userId: session.user.id, courseId } },
    update: { completedLessons: JSON.stringify(completed) },
    create: {
      userId: session.user.id,
      courseId,
      completedLessons: JSON.stringify(completed),
    },
  })

  const totalLessons = await db.lesson.count({ where: { courseId } })

  return NextResponse.json({
    ...enrollment,
    completedLessons: JSON.parse(enrollment.completedLessons),
    totalLessons,
    progressPct: totalLessons > 0 ? Math.round((completed.length / totalLessons) * 100) : 0,
  })
}
