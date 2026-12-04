'use client'

import type { LucideIcon } from 'lucide-react'
import {
  ArrowUpRight, BadgeCheck, Briefcase, Gauge, QrCode, Search, ShieldCheck, Sparkles, Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useReveal } from './reveal'

export type ToolCategory = 'SEO' | 'AI' | 'Productivity' | 'Business' | 'Performance' | 'Security'

export interface EcosystemTool {
  slug: string
  name: string
  description: string
  category: ToolCategory
  url: string
  hasAI: boolean
  isReport: boolean
}

const CATEGORY_ICON: Record<ToolCategory, LucideIcon> = {
  SEO: Search,
  AI: Sparkles,
  Productivity: QrCode,
  Business: Briefcase,
  Performance: Gauge,
  Security: ShieldCheck,
}

export function ToolCard({ tool, index }: { tool: EcosystemTool; index: number }) {
  const ref = useReveal<HTMLAnchorElement>()
  const Icon = CATEGORY_ICON[tool.category] ?? Search
  // Staggered entrance: cards revealed in the same batch cascade left-to-right.
  const staggerDelay = `${(index % 9) * 60}ms`

  return (
    <a
      ref={ref}
      href={tool.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ animationDelay: staggerDelay }}
      className={cn(
        'jc-card jc-reveal group relative flex h-full flex-col gap-4 p-5',
        'transition-[transform,border-color,box-shadow] duration-300 ease-out',
        'hover:-translate-y-1.5 hover:border-[rgba(16,185,129,0.4)]',
        'hover:shadow-[0_0_42px_-10px_var(--jc-accent-glow),inset_0_0_0_1px_rgba(16,185,129,0.22)]',
        'focus-visible:outline-none focus-visible:border-[rgba(16,185,129,0.55)] focus-visible:shadow-[0_0_42px_-10px_var(--jc-accent-glow)]'
      )}
    >
      {/* Top row: icon tile + arrow circle */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-[var(--jc-radius-sm)] border border-[var(--jc-line)] bg-[var(--jc-surface)]">
          <Icon
            className="h-5 w-5 text-[var(--jc-accent)] transition-transform duration-300 ease-out group-hover:scale-125 group-hover:-rotate-6 group-hover:text-[var(--jc-accent-bright)]"
          />
        </div>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--jc-line)] text-[var(--jc-faint)] transition-all duration-300 ease-out group-hover:rotate-45 group-hover:border-[rgba(16,185,129,0.5)] group-hover:bg-[var(--jc-accent-soft)] group-hover:text-[var(--jc-accent-bright)]">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Name + description */}
      <div className="space-y-1.5">
        <h3 className="text-[15px] font-semibold leading-snug text-[var(--jc-ink)] transition-colors duration-300 group-hover:text-[var(--jc-accent-bright)]">
          {tool.name}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-[var(--jc-muted)]">
          {tool.description}
        </p>
      </div>

      {/* Badges */}
      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(16,185,129,0.3)] bg-[var(--jc-accent-soft)] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--jc-accent-bright)]">
          FREE
        </span>
        {tool.hasAI && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--jc-line)] bg-[var(--jc-surface)] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--jc-ink)]">
            <Sparkles className="h-2.5 w-2.5 text-[var(--jc-accent)]" /> AI
          </span>
        )}
        {tool.isReport && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(212,165,116,0.35)] bg-[var(--jc-gold-soft)] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--jc-gold)]">
            <BadgeCheck className="h-2.5 w-2.5" /> BRANDED REPORT
          </span>
        )}
      </div>

      {/* Footer: category + free-quota microcopy */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--jc-line)] pt-3">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--jc-faint)]">
          {tool.category}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--jc-muted)]">
          <Zap className="h-3 w-3 text-[var(--jc-accent)]" /> 5 runs/day free
        </span>
      </div>
    </a>
  )
}
