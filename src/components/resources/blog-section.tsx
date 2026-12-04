'use client'

import { ArrowUpRight } from 'lucide-react'
import { WORDPRESSISTIC_BLOG_URL, type RssFeedItem } from '@/lib/ecosystem'
import { BlogResourceCard } from './blog-card'
import { useRevealGroup } from './use-reveal'

const LATEST_COUNT = 6

/**
 * Section 02 — "From the WordPressistic blog": the latest RSS items as
 * resource cards with outbound links. Renders an elegant empty state when
 * the feed is unavailable (the fetcher never throws).
 */
export function BlogSection({ items }: { items: RssFeedItem[] }) {
  const containerRef = useRevealGroup<HTMLDivElement>([items])
  const latest = items.slice(0, LATEST_COUNT)

  return (
    <section ref={containerRef} aria-labelledby="resources-blog-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--jc-faint)]">
            02 — From the blog
          </p>
          <h2 id="resources-blog-heading" className="jc-gradient-text mt-1 text-2xl font-bold sm:text-3xl">
            From the WordPressistic blog
          </h2>
        </div>
        <a
          href={WORDPRESSISTIC_BLOG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--jc-muted)] transition-colors duration-200 hover:text-[var(--jc-accent-bright)]"
        >
          Visit the blog
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {latest.length === 0 ? (
        <div className="jc-card p-10 text-center">
          <p className="jc-gradient-text text-lg font-semibold">—</p>
          <p className="mt-1 text-sm text-[var(--jc-muted)]">
            The blog feed is quiet right now. Fresh WordPressistic articles will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((item, index) => (
            <BlogResourceCard
              key={item.link}
              item={item}
              style={{ animationDelay: `${(index % 6) * 70}ms` }}
            />
          ))}
        </div>
      )}
    </section>
  )
}
