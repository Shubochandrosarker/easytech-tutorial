import type { CSSProperties } from 'react'
import {
  BarChart3, Bot, Calendar, CalendarClock, ClipboardList, Contact,
  Download, FileText, KeyRound, Mail, MessageSquare, Search,
  ShieldCheck, ShoppingCart, Sparkles, Users, Wrench, ArrowUpRight,
  type LucideIcon,
} from 'lucide-react'
import type { EcosystemPlugin } from '@/lib/ecosystem'
import { cn } from '@/lib/utils'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Memberships: Users,
  Analytics: BarChart3,
  'Booking & Scheduling': Calendar,
  Scheduling: CalendarClock,
  Forms: ClipboardList,
  Publishing: FileText,
  CRM: Contact,
  Licensing: KeyRound,
  AI: Bot,
  Messaging: MessageSquare,
  eCommerce: ShoppingCart,
  Tools: Wrench,
  Email: Mail,
  Security: ShieldCheck,
  SEO: Search,
}

const FALLBACK_ICON = Sparkles

/** Appends a two-digit hex alpha to a 6-digit hex color. */
function withAlpha(hex: string, alpha: string): string {
  const clean = hex.replace('#', '')
  return clean.length === 6 ? `#${clean}${alpha}` : hex
}

/**
 * Secondary micro-badge: the dataset badge with the word "Free" removed
 * ("Free Version" → nothing, "Live checkout" → Live checkout,
 * "Official · Free" → Official), so the emerald FREE pill never duplicates it.
 */
function secondaryBadgeText(badge: string): string {
  return badge
    .replace(/free/gi, '')
    .replace(/^[·\s-]+|[·\s-]+$/g, '')
    .trim()
}

export function PluginCard({
  plugin,
  style,
  className,
}: {
  plugin: EcosystemPlugin
  style?: CSSProperties
  className?: string
}) {
  const Icon = CATEGORY_ICONS[plugin.category] ?? FALLBACK_ICON
  const secondary = secondaryBadgeText(plugin.badge)

  return (
    <div
      style={style}
      className={cn(
        'jc-card jc-reveal group relative flex flex-col p-5 transition-all duration-300',
        'hover:-translate-y-1 hover:shadow-[var(--jc-shadow-glow)]',
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[var(--jc-radius-lg)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          border: `1px solid ${withAlpha(plugin.accentColor, '55')}`,
          boxShadow: `0 0 28px -6px ${withAlpha(plugin.accentColor, '44')}`,
        }}
      />

      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105"
          style={{
            backgroundColor: withAlpha(plugin.accentColor, '1f'),
            borderColor: withAlpha(plugin.accentColor, '44'),
            color: plugin.accentColor,
          }}
        >
          <Icon className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-[var(--jc-ink)] transition-colors duration-200 group-hover:text-[var(--jc-accent-bright)]">
            {plugin.name}
          </h3>
          <p className="mt-0.5 truncate text-[11px] uppercase tracking-[0.14em] text-[var(--jc-faint)]">
            {plugin.category}
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-[color-mix(in_srgb,var(--jc-accent)_35%,transparent)] bg-[var(--jc-accent-soft)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[var(--jc-accent-bright)]">
          FREE
        </span>
      </div>

      <p className="mb-4 mt-3 line-clamp-2 text-sm leading-relaxed text-[var(--jc-muted)]">
        {plugin.tagline}
      </p>

      {secondary && (
        <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[var(--jc-faint)]">
          {secondary}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--jc-line)] pt-3">
        {plugin.downloadUrl ? (
          <a
            href={plugin.downloadUrl}
            download
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--jc-accent)] px-4 py-2 text-xs font-semibold text-[var(--jc-bg)] transition-colors duration-200 hover:bg-[var(--jc-accent-bright)]"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </a>
        ) : (
          <a
            href={plugin.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-surface)] px-4 py-2 text-xs font-semibold text-[var(--jc-ink)] transition-colors duration-200 hover:border-[color-mix(in_srgb,var(--jc-accent)_50%,transparent)] hover:text-[var(--jc-accent-bright)]"
          >
            Get it on WordPressistic
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  )
}
