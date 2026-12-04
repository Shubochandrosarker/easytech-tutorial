'use client'

import Link from 'next/link'
import { Crown, Lock, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LockOverlay({
  title,
  message,
  compact,
}: {
  title?: string
  message?: string
  compact?: boolean
}) {
  return (
    <div
      className={`relative rounded-xl border border-amber-400/20 bg-amber-400/5 ${
        compact ? 'p-4' : 'p-6 md:p-10'
      }`}
    >
      {!compact && (
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none select-none flex items-center justify-center">
          <Lock className="w-40 h-40 text-amber-400" />
        </div>
      )}
      <div className="relative z-10 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-amber-400/15 flex items-center justify-center mx-auto">
          <Crown className="w-5 h-5 text-amber-300" />
        </div>
        <h3 className="font-semibold">{title || 'Premium members only'}</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {message ||
            'This content is exclusive to JOLLEY premium members. Any subscription to a WPISTIC product unlocks it instantly.'}
        </p>
        <Button asChild size={compact ? 'sm' : 'default'} className="bg-amber-400 text-black font-semibold hover:bg-amber-300">
          <Link href="/membership">
            Unlock with premium <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </Button>
      </div>
    </div>
  )
}
