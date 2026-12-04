'use client'

import { useMemo, useState } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import ecosystemToolsJson from '@/data/ecosystem-tools.json'
import { ToolCard, type EcosystemTool, type ToolCategory } from './tool-card'
import { useReveal } from './reveal'

const TOOLS = ecosystemToolsJson as EcosystemTool[]

/** Chip order is fixed; counts are derived from the dataset. */
const CATEGORY_ORDER: Array<ToolCategory | 'All' | 'Reports'> = [
  'All', 'SEO', 'AI', 'Productivity', 'Business', 'Performance', 'Security', 'Reports',
]

const FILTERS = CATEGORY_ORDER

export function ToolsCatalog() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<(typeof FILTERS)[number]>('All')
  const headRef = useReveal<HTMLDivElement>()

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    map.set('All', TOOLS.length)
    for (const tool of TOOLS) {
      map.set(tool.category, (map.get(tool.category) ?? 0) + 1)
      if (tool.isReport) map.set('Reports', (map.get('Reports') ?? 0) + 1)
    }
    return map
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOOLS.filter((tool) => {
      if (active === 'Reports' && !tool.isReport) return false
      if (active !== 'All' && active !== 'Reports' && tool.category !== active) return false
      if (!q) return true
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      )
    })
  }, [query, active])

  const reset = () => {
    setQuery('')
    setActive('All')
  }

  return (
    <section className="space-y-6">
      {/* Section head */}
      <div ref={headRef} className="jc-reveal flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--jc-ink)]">The toolkit</h2>
          <p className="text-sm text-[var(--jc-muted)]">
            All {TOOLS.length} tools in the WPISTIC ecosystem — free to run, right now.
          </p>
        </div>

        {/* Search */}
        <label className="relative block w-full max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--jc-faint)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${TOOLS.length} tools…`}
            aria-label="Search tools"
            className="jc-glass w-full rounded-full border border-[var(--jc-line)] py-2.5 pl-11 pr-4 text-sm text-[var(--jc-ink)] outline-none transition-colors duration-300 placeholder:text-[var(--jc-faint)] focus:border-[rgba(16,185,129,0.45)] [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
      </div>

      {/* Category filter chips */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter tools by category">
        {FILTERS.map((filter) => {
          const isActive = active === filter
          const count = counts.get(filter) ?? 0
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(filter)}
              className={cn(
                'cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide',
                'transition-all duration-300 ease-out',
                isActive
                  ? 'scale-[1.04] border-[rgba(16,185,129,0.45)] bg-[var(--jc-accent-soft)] text-[var(--jc-accent-bright)] shadow-[0_0_24px_-8px_var(--jc-accent-glow)]'
                  : 'border-[var(--jc-line)] bg-[var(--jc-surface)] text-[var(--jc-muted)] hover:border-[rgba(16,185,129,0.3)] hover:text-[var(--jc-ink)]'
              )}
            >
              {filter}
              <span className={cn('ml-1.5 text-[10px]', isActive ? 'opacity-80' : 'opacity-50')}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool, index) => (
            <ToolCard key={tool.slug} tool={tool} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState query={query} onReset={reset} />
      )}
    </section>
  )
}

function EmptyState({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="jc-card relative mx-auto max-w-xl p-10 text-center">
      {/* Corner brackets (premium targeting-frame motif) */}
      <span aria-hidden className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-[var(--jc-accent)] opacity-40" />
      <span aria-hidden className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-[var(--jc-accent)] opacity-40" />
      <span aria-hidden className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-[var(--jc-accent)] opacity-40" />
      <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b border-r border-[var(--jc-accent)] opacity-40" />

      <div className="space-y-3">
        <span
          aria-hidden
          className="jc-pulse-soft mx-auto block h-2 w-2 rounded-full bg-[var(--jc-accent)] shadow-[0_0_10px_var(--jc-accent)]"
        />
        <div className="text-4xl font-light text-[var(--jc-faint)]">—</div>
        <p className="text-sm text-[var(--jc-muted)]">
          {query.trim()
            ? <>No tools match <span className="text-[var(--jc-ink)]">&ldquo;{query.trim()}&rdquo;</span>.</>
            : 'No tools in this category.'}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-surface)] px-4 py-1.5 text-xs font-medium text-[var(--jc-ink)] transition-all duration-300 hover:border-[rgba(16,185,129,0.4)] hover:text-[var(--jc-accent-bright)]"
        >
          <RotateCcw className="h-3 w-3" /> Clear filters
        </button>
      </div>
    </div>
  )
}
