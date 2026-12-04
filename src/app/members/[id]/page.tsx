import type { Metadata } from 'next'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { notFound } from 'next/navigation'
import { Calendar, Globe, MapPin, MessageSquare, FileText, Pencil } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { TierBadge, RoleBadge } from '@/components/tier-badge'
import { authOptions, isPremiumNow } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatRelativeDate } from '@/lib/format'
import { CoverHeader } from '@/components/profile/cover-header'
import { socialsFromJson, type SocialKey } from '@/components/profile/profile-shared'

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  const user = await db.user.findUnique({
    where: { id },
    select: { name: true, headline: true },
  })
  if (!user) return { title: 'Member not found — Jolley Community' }
  return {
    title: `${user.name} — Jolley Community`,
    description: user.headline || `Member profile of ${user.name}.`,
  }
}

// Public member profile. Reachable for signed-in members (the /members prefix
// is auth-protected by src/proxy.ts, owned elsewhere).
export default async function MemberProfilePage({ params }: Params) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      image: true,
      coverImage: true,
      headline: true,
      bio: true,
      location: true,
      website: true,
      socials: true,
      role: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
      subscriptions: { where: { status: 'ACTIVE' }, select: { status: true, currentPeriodEnd: true } },
    },
  })

  if (!user) notFound()

  const tier = isPremiumNow(user.subscriptions) ? 'PREMIUM' : 'FREE'
  const isOwn = session?.user?.id === user.id
  const socials = socialsFromJson(user.socials)

  // Recent public posts by this member (premium posts stay out of the public card)
  const posts = await db.post.findMany({
    where: { authorId: user.id, isPremium: false },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      title: true,
      type: true,
      category: true,
      createdAt: true,
      _count: { select: { comments: true } },
    },
  })

  const socialIcons: Record<SocialKey, string> = {
    twitter: 'X / Twitter',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    youtube: 'YouTube',
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Header: cover + avatar + identity */}
      <div className="jc-card jc-anim-fade-up overflow-hidden">
        <CoverHeader coverUrl={user.coverImage} alt={`${user.name}'s cover`} className="h-44 md:h-56" />
        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-12">
            <Avatar className="w-24 h-24 border-4 border-[var(--jc-bg)] shadow-xl">
              <AvatarImage src={user.image || undefined} alt={user.name} />
              <AvatarFallback className="bg-[var(--jc-accent-soft)] text-[var(--jc-accent-bright)] text-xl">
                {(user.name || 'U').slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="pb-1 min-w-0 flex-1">
              <h1 className="text-xl md:text-2xl font-bold truncate">{user.name}</h1>
              {user.headline && (
                <p className="text-sm text-[var(--jc-muted)] mt-0.5 line-clamp-2">{user.headline}</p>
              )}
            </div>
            <div className="pb-1 flex gap-2 shrink-0">
              <TierBadge tier={tier} />
              <RoleBadge role={user.role} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <span className="jc-chip">
              <Calendar className="w-3 h-3" />
              Joined {formatRelativeDate(user.createdAt)}
            </span>
            {user.location && (
              <span className="jc-chip">
                <MapPin className="w-3 h-3" />
                {user.location}
              </span>
            )}
            {user.website && (
              <a
                href={user.website}
                target="_blank"
                rel="noopener noreferrer"
                className="jc-chip hover:text-[var(--jc-ink)]"
              >
                <Globe className="w-3 h-3" />
                {(() => {
                  try {
                    return new URL(user.website).hostname
                  } catch {
                    return 'Website'
                  }
                })()}
              </a>
            )}
            {(Object.keys(socials) as SocialKey[]).map((key) => (
              <a
                key={key}
                href={socials[key]}
                target="_blank"
                rel="noopener noreferrer"
                className="jc-chip hover:text-[var(--jc-ink)]"
              >
                {socialIcons[key]}
              </a>
            ))}
          </div>

          {isOwn && (
            <div className="mt-4">
              <Link
                href="/profile"
                className="jc-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit profile
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bio */}
      {user.bio && (
        <div className="jc-card jc-anim-fade-up p-6" style={{ animationDelay: '80ms' }}>
          <h2 className="jc-field-label">About</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line">{user.bio}</p>
        </div>
      )}

      {/* Activity stats + recent public posts */}
      <div className="jc-card jc-anim-fade-up p-6 space-y-4" style={{ animationDelay: '160ms' }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--jc-accent)]" />
            Recent public posts
          </h2>
          <span className="jc-chip">
            {user._count.posts} posts · {user._count.comments} comments
          </span>
        </div>

        {posts.length === 0 ? (
          <p className="text-sm text-[var(--jc-muted)]">
            No public posts yet{isOwn ? ' — start a discussion in the community feed.' : '.'}
          </p>
        ) : (
          <ul className="space-y-2">
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/community/${post.id}`}
                  className="jc-glass rounded-xl px-4 py-3 flex items-center gap-3 transition-transform duration-300 hover:-translate-y-0.5 hover:border-[var(--jc-line-strong)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{post.title}</div>
                    <div className="text-[11px] text-[var(--jc-muted)] mt-0.5">
                      {post.type} · {post.category} · {formatRelativeDate(post.createdAt)}
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--jc-muted)] flex items-center gap-1 shrink-0">
                    <MessageSquare className="w-3 h-3" />
                    {post._count.comments}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
