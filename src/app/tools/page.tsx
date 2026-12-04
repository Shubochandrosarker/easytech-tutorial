'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Wrench, Sparkles, ShieldCheck, Rocket, BadgePercent, Package,
} from 'lucide-react'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { ToolsCatalog } from '@/components/tools/tools-catalog'

interface OrderData {
  id: string
  reference: string
  quantity: number
  unitPrice: number
  amount: number
  discount: number
  status: string
  method: string | null
  paidAt: string | null
  createdAt: string
  tool: {
    id: string
    name: string
    icon: string | null
    category: string
    earlyAccess: boolean
    earlyAccessNote: string | null
  }
}

function price(value: number): string {
  return `$${value.toFixed(2).replace(/\.00$/, '')}`
}

export default function ToolsPage() {
  const [orders, setOrders] = useState<OrderData[]>([])

  const loadOrders = useCallback(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-10">
      {/* Hero */}
      <section className="jc-aurora relative overflow-hidden rounded-[var(--jc-radius-lg)] border border-[var(--jc-line-strong)] p-8 md:p-10">
        <div
          aria-hidden
          className="jc-grain pointer-events-none absolute inset-0 rounded-[var(--jc-radius-lg)] opacity-[0.22] mix-blend-overlay"
        />
        <style>{`
          @keyframes jcToolsGradientShift {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }
          .jc-tools-gradient-animated {
            background-size: 220% auto;
            animation: jcToolsGradientShift 9s linear infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .jc-tools-gradient-animated { animation: none; }
          }
        `}</style>
        <div className="relative z-10 max-w-2xl space-y-5">
          <span className="jc-chip">
            <Sparkles className="h-3.5 w-3.5" /> Exclusive member pricing
          </span>
          <h1 className="flex flex-wrap items-center gap-3 text-3xl font-bold tracking-tight md:text-5xl">
            <Wrench className="h-8 w-8 text-[var(--jc-accent)]" />
            <span className="jc-gradient-text jc-tools-gradient-animated">
              WPISTIC Tools &amp; Early Access
            </span>
          </h1>
          <p className="md:text-lg text-[var(--jc-muted)]">
            Every SaaS product, plugin and tool we build — listed right here in the
            community. <span className="font-medium text-[var(--jc-ink)]">As a member you pay
            the discounted member price + early access</span> to products before the
            public release.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs text-[var(--jc-muted)]">
            <span className="jc-chip"><BadgePercent className="h-3.5 w-3.5" /> Guaranteed member discount</span>
            <span className="jc-chip"><Rocket className="h-3.5 w-3.5" /> Early access on new releases</span>
            <span className="jc-chip"><ShieldCheck className="h-3.5 w-3.5" /> Secure server-side checkout</span>
          </div>
        </div>
      </section>

      {/* The toolkit — all 30 WPISTIC tools */}
      <ToolsCatalog />

      {/* My orders */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Package className="h-5 w-5 text-[var(--jc-accent)]" /> My orders
        </h2>
        {orders.length === 0 ? (
          <div className="jc-card p-6 text-sm text-[var(--jc-muted)]">
            You have no orders yet. Grab a member deal above — checkout is a two-click flow.
          </div>
        ) : (
          <div className="space-y-2">
            {orders.map((order) => (
              <div key={order.id} className="jc-card flex flex-wrap items-center gap-3 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--jc-line)] bg-[var(--jc-surface)] text-lg">
                  {order.tool.icon || <Wrench className="h-4 w-4 text-[var(--jc-accent)]" />}
                </div>
                <div className="min-w-[160px] flex-1">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    {order.tool.name}
                    {order.status === 'PAID' && order.tool.earlyAccess && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(212,165,116,0.35)] bg-[var(--jc-gold-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jc-gold)]">
                        <Rocket className="h-2.5 w-2.5" /> Early access granted
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--jc-muted)]">
                    Ref {order.reference} · {order.quantity}× · {formatDate(order.createdAt)}
                  </div>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2 py-1 text-[10px] font-semibold',
                    order.status === 'PAID'
                      ? 'bg-[var(--jc-accent-soft)] text-[var(--jc-accent-bright)]'
                      : order.status === 'PENDING'
                        ? 'bg-[var(--jc-gold-soft)] text-[var(--jc-gold)]'
                        : 'bg-[var(--jc-surface)] text-[var(--jc-muted)]'
                  )}
                >
                  {order.status}
                </span>
                <div className="text-sm font-semibold tabular-nums">{price(order.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
