'use client'

import type { EcosystemPlugin } from '@/lib/ecosystem'
import { PluginCard } from './plugin-card'
import { useRevealGroup } from './use-reveal'

/**
 * Section 01 — "Free Plugins — the whole WPistic arsenal": every free
 * WordPressistic product + the official Insightistic plugin as an animated
 * card grid. `downloadUrl` upgrades a card to a one-click download; while
 * it is empty the card links out to the product page instead.
 */
export function PluginArsenal({ plugins }: { plugins: EcosystemPlugin[] }) {
  const containerRef = useRevealGroup<HTMLDivElement>([plugins])

  return (
    <section ref={containerRef} aria-labelledby="resources-plugins-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--jc-faint)]">
            01 — The arsenal
          </p>
          <h2 id="resources-plugins-heading" className="jc-gradient-text mt-1 text-2xl font-bold sm:text-3xl">
            Free Plugins — the whole WPistic arsenal
          </h2>
        </div>
        <span className="jc-chip">
          {plugins.length} free downloads
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plugins.map((plugin, index) => (
          <PluginCard
            key={plugin.id}
            plugin={plugin}
            style={{ animationDelay: `${(index % 9) * 70}ms` }}
          />
        ))}
      </div>
    </section>
  )
}
