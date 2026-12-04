'use client'

import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { TierBadge, RoleBadge } from './tier-badge'
import { formatRelativeDate } from '@/lib/format'
import { MessageSquare, Video, Mic, Image as ImageIcon, Pin, HelpCircle, BookOpen, MessagesSquare, PlayCircle, Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PostData {
  id: string
  title: string
  content: string
  type: string
  category: string
  mediaType: string
  mediaUrl: string | null
  thumbnailUrl: string | null
  isPremium: boolean
  locked?: boolean
  pinned?: boolean
  createdAt: string
  author: { id: string; name: string; image: string | null; role: string }
  authorPremium?: boolean
  _count?: { comments: number }
}

export const TYPE_META: Record<string, { label: string; icon: typeof HelpCircle; cls: string }> = {
  QUESTION: { label: 'Question', icon: HelpCircle, cls: 'bg-sky-400/10 text-sky-300 border-sky-400/30' },
  GUIDE: { label: 'Guide', icon: BookOpen, cls: 'bg-violet-400/10 text-violet-300 border-violet-400/30' },
  DISCUSSION: { label: 'Discussion', icon: MessagesSquare, cls: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30' },
}

export const MEDIA_ICON: Record<string, typeof Video | null> = {
  VIDEO: Video,
  AUDIO: Mic,
  IMAGE: ImageIcon,
}

// Strip markdown syntax for plain-text card previews
export function stripMarkdown(text: string): string {
  return text
    .replace(/[#*_`>~\[\]()!|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function PostCard({ post }: { post: PostData }) {
  const type = TYPE_META[post.type] || TYPE_META.DISCUSSION
  const TypeIcon = type.icon
  const MediaIcon = post.mediaType !== 'NONE' ? MEDIA_ICON[post.mediaType] : null

  return (
    <Link
      href={`/community/${post.id}`}
      className={cn(
        'block glass-card glass-card-hover rounded-xl p-4 space-y-3',
        post.isPremium && 'border-amber-400/25'
      )}
    >
      {/* Top row: type + category + badges */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={cn('inline-flex items-center gap-1 rounded-full border text-[11px] font-medium px-2 py-0.5', type.cls)}>
          <TypeIcon className="w-3 h-3" />
          {type.label}
        </span>
        <span className="text-[11px] text-muted-foreground bg-white/5 rounded-full px-2 py-0.5">
          {post.category}
        </span>
        {post.pinned && (
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
            <Pin className="w-3 h-3" /> Pinned
          </span>
        )}
        {post.isPremium && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-semibold px-2 py-0.5">
            <Crown className="w-3 h-3" /> Members
          </span>
        )}
        {MediaIcon && <MediaIcon className="w-3.5 h-3.5 text-muted-foreground ml-auto" />}
      </div>

      {/* Title */}
      <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-emerald-300">
        {post.title}
      </h3>

      {/* Preview */}
      {post.locked ? (
        <p className="text-sm text-muted-foreground/70 line-clamp-2 italic">
          This post is exclusive to premium members.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground line-clamp-2">{stripMarkdown(post.content)}</p>
      )}

      {/* Author row */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="w-6 h-6 border border-white/10">
            <AvatarImage src={post.author.image || undefined} alt="" />
            <AvatarFallback className="bg-emerald-500/20 text-emerald-300 text-[10px]">
              {(post.author.name || 'U').slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground truncate">{post.author.name}</span>
          {post.authorPremium && <TierBadge tier="PREMIUM" small />}
          {post.author.role !== 'USER' && <RoleBadge role={post.author.role} small />}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground shrink-0">
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            {post._count?.comments ?? 0}
          </span>
          <span>{formatRelativeDate(post.createdAt)}</span>
        </div>
      </div>
    </Link>
  )
}
