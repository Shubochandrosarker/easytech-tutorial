'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MediaEmbed } from '@/components/media-embed'
import { Markdown } from '@/components/markdown'
import { LockOverlay } from '@/components/lock-overlay'
import { RESOURCE_TYPE_META } from '@/components/resource-card'
import { formatRelativeDate } from '@/lib/format'
import { ArrowLeft, Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ResourceDetail {
  id: string
  title: string
  content: string
  type: string
  category: string
  videoUrl: string | null
  thumbnailUrl: string | null
  isPremium: boolean
  locked: boolean
  createdAt: string
  author: { id: string; name: string; image: string | null; role: string; bio?: string | null }
}

export default function ResourceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [resource, setResource] = useState<ResourceDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/resources/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setResource(data)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }

  if (!resource) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Resource not found.</p>
        <Button asChild variant="outline" className="mt-4 border-white/10 bg-white/5">
          <a href="/resources">Back to resources</a>
        </Button>
      </div>
    )
  }

  const meta = RESOURCE_TYPE_META[resource.type] || RESOURCE_TYPE_META.ARTICLE
  const Icon = meta.icon

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <button
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <article className="glass-card rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn('inline-flex items-center gap-1 rounded-full border text-xs font-medium px-2.5 py-1', meta.cls)}>
            <Icon className="w-3.5 h-3.5" />
            {meta.label}
          </span>
          <span className="text-xs text-muted-foreground bg-white/5 rounded-full px-2.5 py-1">{resource.category}</span>
          {resource.isPremium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-semibold px-2.5 py-1">
              <Crown className="w-3.5 h-3.5" /> Premium members
            </span>
          )}
        </div>

        <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight">{resource.title}</h1>

        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            By <span className="text-foreground font-medium">{resource.author.name}</span> ·{' '}
            {formatRelativeDate(resource.createdAt)}
          </span>
        </div>

        {resource.locked ? (
          <LockOverlay title="Premium resource" message="This resource is exclusive to premium members of the Jolley community." />
        ) : (
          <>
            {resource.type === 'VIDEO' && resource.videoUrl && <MediaEmbed url={resource.videoUrl} />}
            <Markdown>{resource.content}</Markdown>
            {resource.type !== 'VIDEO' && resource.videoUrl && (
              <div className="pt-2">
                <p className="text-xs text-muted-foreground mb-2">Attached media:</p>
                <MediaEmbed url={resource.videoUrl} />
              </div>
            )}
          </>
        )}
      </article>
    </div>
  )
}
