'use client'

import { Crown, User, Shield, PenLine, Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TierBadge({
  tier,
  small,
}: {
  tier: string | undefined
  small?: boolean
}) {
  const premium = tier === 'PREMIUM'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold',
        small ? 'text-[9px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1',
        premium
          ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
          : 'bg-white/5 text-muted-foreground border border-white/10'
      )}
    >
      {premium ? <Crown className={small ? 'w-2.5 h-2.5' : 'w-3 h-3'} /> : <User className={small ? 'w-2.5 h-2.5' : 'w-3 h-3'} />}
      {premium ? 'PREMIUM' : 'FREE'}
    </span>
  )
}

export function RoleBadge({ role, small }: { role: string; small?: boolean }) {
  if (role === 'USER') return null
  const config = {
    ADMIN: { label: 'ADMIN', icon: Shield, cls: 'bg-red-400/10 text-red-300 border-red-400/30' },
    CREATOR: { label: 'CREATOR', icon: PenLine, cls: 'bg-sky-400/10 text-sky-300 border-sky-400/30' },
  }[role] || { label: role, icon: Star, cls: 'bg-white/5 text-muted-foreground border-white/10' }
  const Icon = config.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold',
        small ? 'text-[9px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1',
        config.cls
      )}
    >
      <Icon className={small ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      {config.label}
    </span>
  )
}
