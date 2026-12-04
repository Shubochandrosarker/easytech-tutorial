import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { mapFeedItemToResourceType, type RssFeedItem, type ResourceKind } from '@/lib/ecosystem'
import { RESOURCE_TYPE_META } from '@/components/resource-card'
import { formatRelativeDate } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * A WordPressistic blog RSS item rendered as a resource card. Always links
 * out to the original post on wordpressistic.com (new tab).
 */
export function BlogResourceCard({
  item,
  kind,
  style,
  className,
}: {
  item: RssFeedItem
  kind?: ResourceKind
  style?: CSSProperties
  className?: string
}) {
  const meta = RESOURCE_TYPE_META[kind ?? mapFeedItemToResourceType(item)] ?? RESOURCE_TYPE_META.ARTICLE
  const Icon = meta.icon
  const dateLabel = item.publishedAt ? formatRelativeDate(item.publishedAt) : null
  const metaLine = [dateLabel, item.categories[0]].filter(Boolean).join(' · ') || 'wordpressistic.com'

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      style={style}
      className={cn(
        'jc-card jc-reveal group flex flex-col p-5 transition-all duration-300',
        'hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--jc-accent)_45%,transparent)]',
        'hover:shadow-[var(--jc-shadow-glow)]',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
            meta.cls
          )}
        >
          <Icon className="h-3 w-3" />
          {meta.label}
        </span>
        <span className="rounded-full border border-[var(--jc-line)] bg-[var(--jc-surface)] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--jc-muted)]">
          WordPressistic Blog
        </span>
      </div>

      <h3 className="mt-3 line-clamp-2 font-semibold leading-snug text-[var(--jc-ink)] transition-colors duration-200 group-hover:text-[var(--jc-accent-bright)]">
        {item.title}
      </h3>

      {item.excerpt && (
        <p className="mt-2 line-clamp-2 text-sm text-[var(--jc-muted)]">{item.excerpt}</p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[11px] text-[var(--jc-faint)]">
        <span className="truncate">{metaLine}</span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--jc-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </a>
  )
}
