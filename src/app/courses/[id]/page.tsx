'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MediaEmbed } from '@/components/media-embed'
import { Markdown } from '@/components/markdown'
import { LockOverlay } from '@/components/lock-overlay'
import { formatDuration, formatTotalDuration } from '@/lib/format'
import { toast } from 'sonner'
import {
  ArrowLeft, PlayCircle, Clock, CheckCircle2, Circle,
  ChevronLeft, ChevronRight, Crown, FileText,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface LessonData {
  id: string
  title: string
  description: string | null
  videoUrl: string | null
  duration: number
  order: number
  notes: string | null
  isFreePreview: boolean
  unlocked: boolean
  completed: boolean
}

interface CourseDetail {
  id: string
  title: string
  description: string
  season: string | null
  level: string
  thumbnail: string | null
  isPremium: boolean
  isPublished: boolean
  author: { id: string; name: string; image: string | null }
  hasAccess: boolean
  enrolled: boolean
  completedLessons: string[]
  lessons: LessonData[]
}

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: session, update } = useSession()
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/courses/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) {
          setCourse(data)
          const first = data.lessons.find((l: LessonData) => l.unlocked)
          if (first) setActiveLessonId(first.id)
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  const activeLesson = course?.lessons.find((l) => l.id === activeLessonId) || null
  const activeIndex = course?.lessons.findIndex((l) => l.id === activeLessonId) ?? -1

  const markComplete = async (lessonId: string, complete: boolean, silent = false) => {
    if (!session) {
      if (!silent) toast.error('Sign in to track your progress.')
      return
    }
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: id, lessonId, complete }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (!silent) toast.error(data.error || 'Failed to update progress.')
        return
      }
      setCourse((c) =>
        c
          ? {
              ...c,
              enrolled: true,
              completedLessons: data.completedLessons,
              lessons: c.lessons.map((l) => (l.id === lessonId ? { ...l, completed: complete } : l)),
            }
          : c
      )
      if (!silent) toast.success(complete ? 'Lesson completed!' : 'Marked as unwatched.')
    } catch {
      if (!silent) toast.error('Network error.')
    }
  }

  // Fires when the custom player passes 80% of the lesson video
  const handlePlayerComplete = (lessonId: string, alreadyCompleted: boolean) => {
    if (session && !alreadyCompleted) {
      markComplete(lessonId, true, true)
      toast.success('Lesson completed!')
    }
  }

  const goLesson = (dir: 1 | -1) => {
    if (!course) return
    const nextIdx = activeIndex + dir
    const next = course.lessons[nextIdx]
    if (next && next.unlocked) {
      setActiveLessonId(next.id)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="aspect-video rounded-2xl" />
        <div className="grid lg:grid-cols-3 gap-4">
          <Skeleton className="h-72 rounded-xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Course not found.</p>
        <Button asChild variant="outline" className="mt-4 border-white/10 bg-white/5">
          <a href="/courses">Back to courses</a>
        </Button>
      </div>
    )
  }

  const completedCount = course.lessons.filter((l) => l.completed).length
  const progressPct = course.lessons.length > 0 ? (completedCount / course.lessons.length) * 100 : 0
  const totalDuration = course.lessons.reduce((s, l) => s + l.duration, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <button
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Course header */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {course.season && (
            <span className="text-xs font-medium text-emerald-300 bg-emerald-400/10 rounded-full px-2.5 py-1">
              {course.season}
            </span>
          )}
          {course.isPremium ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-semibold px-2.5 py-1">
              <Crown className="w-3 h-3" /> Premium course
            </span>
          ) : (
            <span className="text-xs font-semibold bg-emerald-400/90 text-black rounded-full px-2.5 py-1">Free course</span>
          )}
          <span className="text-xs text-muted-foreground bg-white/5 rounded-full px-2.5 py-1 capitalize">{course.level}</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{course.title}</h1>
        <p className="text-muted-foreground">{course.description}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><PlayCircle className="w-4 h-4" /> {course.lessons.length} lessons</span>
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formatTotalDuration(totalDuration)}</span>
          <span>by {course.author.name}</span>
        </div>
        {session && course.hasAccess && (
          <div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5 max-w-md">
              <span>Your progress</span>
              <span>{Math.round(progressPct)}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden max-w-md">
              <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Player column */}
        <div className="lg:col-span-2 space-y-4">
          {activeLesson && activeLesson.unlocked && activeLesson.videoUrl ? (
            <>
              <div className="glass-card rounded-2xl p-2">
                <MediaEmbed
                  key={activeLesson.id}
                  url={activeLesson.videoUrl}
                  title={activeLesson.title}
                  onComplete={() => handlePlayerComplete(activeLesson.id, activeLesson.completed)}
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">
                      Lesson {activeIndex + 1} of {course.lessons.length} · {formatDuration(activeLesson.duration)}
                    </div>
                    <h2 className="text-xl font-bold">{activeLesson.title}</h2>
                  </div>
                  <Button
                    size="sm"
                    variant={activeLesson.completed ? 'default' : 'outline'}
                    onClick={() => markComplete(activeLesson.id, !activeLesson.completed)}
                    className={cn(
                      activeLesson.completed
                        ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                        : 'border-white/10 bg-white/5'
                    )}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    {activeLesson.completed ? 'Completed' : 'Mark complete'}
                  </Button>
                </div>
                {activeLesson.description && (
                  <p className="text-sm text-muted-foreground">{activeLesson.description}</p>
                )}
                {activeLesson.notes && (
                  <div className="glass-card rounded-xl p-5">
                    <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3">
                      <FileText className="w-4 h-4 text-emerald-400" /> Lesson notes
                    </h3>
                    <Markdown>{activeLesson.notes}</Markdown>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={activeIndex <= 0 || !course.lessons[activeIndex - 1]?.unlocked}
                    onClick={() => goLesson(-1)}
                    className="border-white/10 bg-white/5"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                  </Button>
                  <Button
                    size="sm"
                    disabled={activeIndex >= course.lessons.length - 1 || !course.lessons[activeIndex + 1]?.unlocked}
                    onClick={() => goLesson(1)}
                    className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400"
                  >
                    Next lesson <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          ) : activeLesson ? (
            <LockOverlay
              title="Premium lesson"
              message={
                activeLesson.isFreePreview
                  ? 'This free preview is temporarily unavailable for guests. Sign in to watch.'
                  : 'This course is exclusive to premium members. Any WPISTIC subscription unlocks all lessons instantly.'
              }
            />
          ) : null}
        </div>

        {/* Lesson list */}
        <div className="glass-card rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-1">Course content</h3>
          <p className="text-xs text-muted-foreground mb-3">
            {course.lessons.length} lessons · {formatTotalDuration(totalDuration)}
          </p>
          <div className="space-y-1 max-h-[70vh] overflow-y-auto scrollbar-thin -mx-1 px-1">
            {course.lessons.map((l, i) => (
              <button
                key={l.id}
                onClick={() => l.unlocked && setActiveLessonId(l.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-2 rounded-lg text-left transition',
                  l.id === activeLessonId ? 'bg-emerald-400/10 ring-1 ring-emerald-400/30' : 'hover:bg-white/5',
                  !l.unlocked && 'opacity-60'
                )}
              >
                <div className="shrink-0 w-7 h-7 rounded-md flex items-center justify-center bg-white/5">
                  {l.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : l.unlocked ? (
                    <span className="text-xs font-mono text-muted-foreground">{i + 1}</span>
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-muted-foreground/40" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={cn('text-xs font-medium line-clamp-2', l.id === activeLessonId && 'text-emerald-300')}>
                    {l.title}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-2.5 h-2.5" />
                    {formatDuration(l.duration)}
                    {l.isFreePreview && <span className="text-emerald-400">· Free preview</span>}
                    {l.completed && <span className="text-emerald-400">· Done</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
