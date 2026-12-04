import {
  Brain, Code2, Palette, TrendingUp, Database,
  LayoutGrid, Search, User, Lock, Sparkles, PlayCircle,
  Clock, BookOpen, ChevronRight, CheckCircle2, Circle,
  LogOut, Menu, X, Crown, Shield, Zap, Star, Award,
  type LucideIcon,
} from 'lucide-react'
import { createElement } from 'react'

const ICON_MAP: Record<string, LucideIcon> = {
  Brain, Code2, Palette, TrendingUp, Database,
  LayoutGrid, Search, User, Lock, Sparkles, PlayCircle,
  Clock, BookOpen, ChevronRight, CheckCircle2, Circle,
  LogOut, Menu, X, Crown, Shield, Zap, Star, Award,
}

export function getIcon(name: string | null | undefined): LucideIcon {
  if (!name) return BookOpen
  return ICON_MAP[name] || BookOpen
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function formatTotalDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${seconds}s`
}

export function formatRelativeDate(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`
  return `${Math.floor(diffDays / 365)}y ago`
}

export const TIER_INFO: Record<string, { label: string; icon: LucideIcon; color: string }> = {
  free: { label: 'Free', icon: Circle, color: 'text-muted-foreground' },
  supporter: { label: 'Supporter', icon: Star, color: 'text-amber-400' },
  vip: { label: 'VIP', icon: Crown, color: 'text-amber-300' },
  founder: { label: 'Founder', icon: Award, color: 'text-amber-200' },
}

// Module-level component so we don't create components during render.
export function IconRenderer({
  name,
  className,
  style,
}: {
  name: string | null | undefined
  className?: string
  style?: React.CSSProperties
}) {
  return createElement(getIcon(name), { className, style })
}
