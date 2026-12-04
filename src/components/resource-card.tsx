'use client'

import Link from 'next/link'
import { Crown, Lightbulb, BookOpen, FileText, Video, Lock } from 'lucide-react'
import { formatRelativeDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface ResourceCardData {
  id: string
  title: string
  content: string
  type: string
  category: string
  isPremium: boolean
  locked?: boolean
  thumbnailUrl: string | null
  createdAt: string
  author: { id: string; name: string; image: string | null }
}

export const RESOURCE_TYPE_META: Record<string, { label: string; icon: typeof BookOpen; cls: string }> = {
  TIP: { label: 'Quick Tip', icon: Lightbulb, cls: 'bg-yellow-400/10 text-yellow-300 border-yellow-400/30' },
  GUIDE: { label: 'Guide', icon: BookOpen, cls: 'bg-violet-400/10 text-violet-300 border-violet-400/30' },
  ARTICLE: { label: 'Article', icon: FileText, cls: 'bg-sky-400/10 text-sky-300 border-sky-400/30' },
  VIDEO: { label: 'Video', icon: Video, cls: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30' },
}

export function ResourceCard({ resource }: { resource: ResourceCardData }) {
  const meta = RESOURCE_TYPE_META[resource.type] || RESOURCE_TYPE_META.ARTICLE
  const Icon = meta.icon

  return (
    <Link
      href={`/resources/${resource.id}`}
      className={cn(
        'group block glass-card glass-card-hover rounded-xl overflow-hidden',
        resource.isPremium && 'border-amber-400/25'
      )}
    >
      {resource.thumbnailUrl && (
        <div className="relative aspect-video bg-black/40 overflow-hidden">
          <img
            src={resource.thumbnailUrl}
            alt={resource.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
      )}
      <div className="p-4 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn('inline-flex items-center gap-1 rounded-full border text-[11px] font-medium px-2 py-0.5', meta.cls)}>
            <Icon className="w-3 h-3" />
            {meta.label}
          </span>
          <span className="text-[11px] text-muted-foreground bg-white/5 rounded-full px-2 py-0.5">
            {resource.category}
          </span>
          {resource.isPremium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-semibold px-2 py-0.5">
              <Crown className="w-3 h-3" /> Members
            </span>
          )}
        </div>
        <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors">
          {resource.title}
        </h3>
        {resource.locked ? (
          <p className="text-sm text-muted-foreground/70 line-clamp-2 italic flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0" /> Premium members only.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground line-clamp-2">{resource.content}</p>
        )}
        <div className="text-[11px] text-muted-foreground pt-1">
          {resource.author.name} · {formatRelativeDate(resource.createdAt)}
        </div>
      </div>
    </Link>
  )
}
