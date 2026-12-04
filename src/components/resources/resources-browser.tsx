'use client'

import { useEffect, useMemo, useState } from 'react'
import { Gift } from 'lucide-react'
import { ResourceCard, type ResourceCardData } from '@/components/resource-card'
import { Skeleton } from '@/components/ui/skeleton'
import { mapFeedItemToResourceType, type RssFeedItem } from '@/lib/ecosystem'
import { BlogResourceCard } from './blog-card'
import { useRevealGroup } from './use-reveal'
import { cn } from '@/lib/utils'

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'TIP', label: 'Quick Tips' },
  { value: 'GUIDE', label: 'Guides' },
  { value: 'ARTICLE', label: 'Articles' },
  { value: 'VIDEO', label: 'Videos' },
]

/**
 * The Free Resources library: the existing category tabs over the Resource
 * model (TIP/GUIDE/ARTICLE/VIDEO), now enriched with the WordPressistic blog
 * feed — each RSS item is bucketed into its matching tab via the editorial
 * mapping in lib/ecosystem.ts and links out to the original post.
 */
export function ResourcesBrowser({ feedItems }: { feedItems: RssFeedItem[] }) {
  const [resources, setResources] = useState<ResourceCardData[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('')

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    fetch(`/api/resources${type ? `?type=${type}` : ''}`)
      .then((r) => r.json())
      .then((data) => setResources(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [type])

  const mappedFeed = useMemo(
    () => feedItems.map((item) => ({ item, kind: mapFeedItemToResourceType(item) })),
    [feedItems]
  )

  const visibleFeed = useMemo(
    () => (type === '' ? mappedFeed : mappedFeed.filter((entry) => entry.kind === type)),
    [mappedFeed, type]
  )

  const containerRef = useRevealGroup<HTMLDivElement>([loading, resources, type, feedItems])

  return (
    <section ref={containerRef} aria-labelledby="resources-library-heading" className="space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--jc-faint)]">
          03 — The library
        </p>
        <h2 id="resources-library-heading" className="jc-gradient-text mt-1 text-2xl font-bold sm:text-3xl">
          Learn from the library
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setType(f.value)}
            className={cn(
              'px-3.5 py-1.5 rounded-full text-xs font-medium transition',
              type === f.value
                ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/40'
                : 'text-muted-foreground bg-white/5 border border-white/10 hover:text-foreground'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : resources.length === 0 && visibleFeed.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <Gift className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-muted-foreground">No resources in this category yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((r, index) => (
            <div
              key={r.id}
              className="jc-reveal"
              style={{ animationDelay: `${(index % 9) * 70}ms` }}
            >
              <ResourceCard resource={r} />
            </div>
          ))}
          {visibleFeed.map(({ item, kind }, index) => (
            <BlogResourceCard
              key={item.link}
              item={item}
              kind={kind}
              style={{ animationDelay: `${((resources.length + index) % 9) * 70}ms` }}
            />
          ))}
        </div>
      )}
    </section>
  )
}
