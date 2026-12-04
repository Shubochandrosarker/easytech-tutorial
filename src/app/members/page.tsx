'use client'

import { useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { TierBadge, RoleBadge } from '@/components/tier-badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatRelativeDate } from '@/lib/format'
import Link from 'next/link'
import { Users, Crown, User, Shield } from 'lucide-react'

interface MemberData {
  id: string
  name: string
  image: string | null
  role: string
  bio: string | null
  headline: string | null
  joinedAt: string
  plans: string[]
  premium: boolean
  postCount: number
  commentCount: number
}

interface MembersResponse {
  members: MemberData[]
  stats: { total: number; premium: number; free: number; creators: number }
}

export default function MembersPage() {
  const [data, setData] = useState<MembersResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/members')
      .then((r) => r.json())
      .then((d: MembersResponse) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
        <Skeleton className="h-24 rounded-2xl" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
        </div>
      </div>
    )
  }

  const premiumMembers = data.members.filter((m) => m.premium)
  const freeMembers = data.members.filter((m) => !m.premium)

  const MemberCard = ({ m }: { m: MemberData }) => (
    <Link
      href={`/members/${m.id}`}
      className="glass-card glass-card-hover rounded-xl p-4 space-y-3 block transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="flex items-start gap-3">
        <Avatar className="w-11 h-11 border border-white/10">
          <AvatarImage src={m.image || undefined} alt={m.name} />
          <AvatarFallback className="bg-emerald-500/20 text-emerald-300 text-sm">
            {(m.name || 'U').slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-medium truncate">{m.name}</span>
            <RoleBadge role={m.role} small />
          </div>
          {m.headline && (
            <div className="text-xs text-[var(--jc-muted)] truncate mt-0.5">{m.headline}</div>
          )}
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Joined {formatRelativeDate(m.joinedAt)}
          </div>
        </div>
        <TierBadge tier={m.premium ? 'PREMIUM' : 'FREE'} small />
      </div>
      {m.bio && <p className="text-xs text-muted-foreground line-clamp-2">{m.bio}</p>}
      {m.premium && m.plans.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {m.plans.slice(0, 3).map((p) => (
            <span key={p} className="text-[10px] text-amber-300 bg-amber-400/10 border border-amber-400/20 rounded-full px-2 py-0.5">
              {p}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1 border-t border-white/5">
        <span>{m.postCount} posts</span>
        <span>{m.commentCount} comments</span>
      </div>
    </Link>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Header + stats */}
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6 text-emerald-400" />
          Community Members
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everyone in the Jolley community, categorized by membership tier.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {[
            { icon: Users, label: 'Total members', value: data.stats.total },
            { icon: Crown, label: 'Premium members', value: data.stats.premium },
            { icon: User, label: 'Free members', value: data.stats.free },
            { icon: Shield, label: 'Creators & admins', value: data.stats.creators },
          ].map((s) => (
            <div key={s.label} className="glass-card rounded-xl p-3 flex items-center gap-3">
              <s.icon className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-lg font-bold leading-none">{s.value}</div>
                <div className="text-[11px] text-muted-foreground mt-1">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Premium section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Crown className="w-5 h-5 text-amber-300" />
          Premium Members
          <span className="text-sm font-normal text-muted-foreground">({premiumMembers.length})</span>
        </h2>
        {premiumMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No premium members yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {premiumMembers.map((m) => <MemberCard key={m.id} m={m} />)}
          </div>
        )}
      </section>

      {/* Free section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <User className="w-5 h-5 text-muted-foreground" />
          Free Members
          <span className="text-sm font-normal text-muted-foreground">({freeMembers.length})</span>
        </h2>
        {freeMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No free members yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {freeMembers.map((m) => <MemberCard key={m.id} m={m} />)}
          </div>
        )}
      </section>
    </div>
  )
}
