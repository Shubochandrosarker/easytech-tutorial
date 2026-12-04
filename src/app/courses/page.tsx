'use client'

import { useEffect, useState } from 'react'
import { CourseCard, type CourseCardData } from '@/components/course-card'
import { Skeleton } from '@/components/ui/skeleton'
import { GraduationCap, Crown } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'free', label: 'Free' },
  { value: 'premium', label: 'Premium' },
]

export default function CoursesPage() {
  const [courses, setCourses] = useState<CourseCardData[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetch('/api/courses')
      .then((r) => r.json())
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [])

  const filtered = courses.filter((c) =>
    filter === 'all' ? true : filter === 'free' ? !c.isPremium : c.isPremium
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-emerald-400" />
            Courses & Tutorials
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Every course, season and tutorial — free for all members during the launch phase.
          </p>
        </div>
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-xs font-medium transition',
                filter === f.value
                  ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/40'
                  : 'text-muted-foreground bg-white/5 border border-white/10 hover:text-foreground'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Premium banner */}
      <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 p-4 flex items-center gap-3 text-sm">
        <Crown className="w-4 h-4 text-amber-300 shrink-0" />
        <p className="text-muted-foreground">
          <span className="text-foreground font-medium">Premium members watch every lesson.</span>{' '}
          Free accounts get free-preview lessons.{' '}
          <Link href="/membership" className="text-amber-300 hover:underline">How to unlock →</Link>
        </p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <GraduationCap className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-muted-foreground">No courses here yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </div>
  )
}
