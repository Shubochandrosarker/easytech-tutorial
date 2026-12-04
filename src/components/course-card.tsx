'use client'

import Link from 'next/link'
import { Crown, Clock, PlayCircle, Users, Lock } from 'lucide-react'
import { formatTotalDuration } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface CourseCardData {
  id: string
  title: string
  description: string | null
  season: string | null
  level: string
  thumbnail: string | null
  isPremium: boolean
  isPublished?: boolean
  lessonCount: number
  totalDuration: number
  freePreviewCount?: number
  enrolledCount?: number
}

export function CourseCard({ course, href }: { course: CourseCardData; href?: string }) {
  return (
    <Link
      href={href || `/courses/${course.id}`}
      className="group block glass-card glass-card-hover rounded-xl overflow-hidden"
    >
      <div className="relative aspect-video bg-black/40 overflow-hidden">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <PlayCircle className="w-10 h-10 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="absolute top-2 left-2 flex gap-1.5">
          {course.isPremium ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-400/90 text-black text-[10px] font-semibold flex items-center gap-1">
              <Crown className="w-2.5 h-2.5" /> Premium
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-emerald-400/90 text-black text-[10px] font-semibold">
              Free
            </span>
          )}
          {course.isPublished === false && (
            <span className="px-2 py-0.5 rounded-full bg-white/80 text-black text-[10px] font-semibold">
              Draft
            </span>
          )}
        </div>

        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
          <span className="px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-medium flex items-center gap-1">
            <PlayCircle className="w-3 h-3" />
            {course.lessonCount} lessons
          </span>
          <span className="px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatTotalDuration(course.totalDuration)}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          {course.season && (
            <span className="text-[10px] font-medium text-emerald-300 bg-emerald-400/10 rounded-full px-2 py-0.5">
              {course.season}
            </span>
          )}
          {course.level !== 'all' && (
            <span className="text-[10px] text-muted-foreground bg-white/5 rounded-full px-2 py-0.5 capitalize">
              {course.level}
            </span>
          )}
        </div>
        <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors">
          {course.title}
        </h3>
        {course.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{course.description}</p>
        )}
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1">
          {course.enrolledCount !== undefined && (
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" /> {course.enrolledCount} enrolled
            </span>
          )}
          {course.isPremium && course.freePreviewCount ? (
            <span className="flex items-center gap-1 text-emerald-400">
              <PlayCircle className="w-3 h-3" /> {course.freePreviewCount} free preview
              {course.freePreviewCount > 1 ? 's' : ''}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
