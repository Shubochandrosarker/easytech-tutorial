'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { MediaEmbed } from '@/components/media-embed'
import { Markdown } from '@/components/markdown'
import { TierBadge, RoleBadge } from '@/components/tier-badge'
import { LockOverlay } from '@/components/lock-overlay'
import { TYPE_META } from '@/components/post-card'
import { toast } from 'sonner'
import { formatRelativeDate } from '@/lib/format'
import { ArrowLeft, MessageSquare, Trash2, Pin, Crown, Send } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Author {
  id: string
  name: string
  image: string | null
  role: string
  bio?: string | null
}

interface CommentData {
  id: string
  content: string
  createdAt: string
  author: Author
}

interface PostDetail extends Author {
  id: string
  title: string
  content: string
  type: string
  category: string
  mediaType: string
  mediaUrl: string | null
  isPremium: boolean
  pinned: boolean
  createdAt: string
  author: Author
  authorPremium: boolean
  locked: boolean
  comments: CommentData[]
}

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { data: session } = useSession()
  const [post, setPost] = useState<PostDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setPost(data)
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    setSubmittingComment(true)
    try {
      const res = await fetch(`/api/posts/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: comment }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to comment.')
        return
      }
      setPost((p) => (p ? { ...p, comments: [...p.comments, data] } : p))
      setComment('')
      toast.success('Comment added!')
    } catch {
      toast.error('Network error.')
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this post? This cannot be undone.')) return
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Post deleted.')
      router.push('/community')
    } else {
      toast.error('Failed to delete post.')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Post not found.</p>
        <Button asChild variant="outline" className="mt-4 border-white/10 bg-white/5">
          <a href="/community">Back to community</a>
        </Button>
      </div>
    )
  }

  const type = TYPE_META[post.type] || TYPE_META.DISCUSSION
  const TypeIcon = type.icon
  const canDelete = session && (session.user.id === post.author.id || session.user.role === 'ADMIN')

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      {/* Back */}
      <button
        onClick={() => router.push('/community')}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to community
      </button>

      {/* Post */}
      <article className="glass-card rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn('inline-flex items-center gap-1 rounded-full border text-xs font-medium px-2.5 py-1', type.cls)}>
            <TypeIcon className="w-3.5 h-3.5" />
            {type.label}
          </span>
          <span className="text-xs text-muted-foreground bg-white/5 rounded-full px-2.5 py-1">{post.category}</span>
          {post.pinned && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
              <Pin className="w-3.5 h-3.5" /> Pinned
            </span>
          )}
          {post.isPremium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-semibold px-2.5 py-1">
              <Crown className="w-3.5 h-3.5" /> Premium members
            </span>
          )}
        </div>

        <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight">{post.title}</h1>

        {/* Author */}
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border border-white/10">
            <AvatarImage src={post.author.image || undefined} alt="" />
            <AvatarFallback className="bg-emerald-500/20 text-emerald-300 text-xs">
              {(post.author.name || 'U').slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">{post.author.name}</span>
              {post.authorPremium && <TierBadge tier="PREMIUM" small />}
              <RoleBadge role={post.author.role} small />
            </div>
            <div className="text-xs text-muted-foreground">{formatRelativeDate(post.createdAt)}</div>
          </div>
        </div>

        {/* Content */}
        {post.locked ? (
          <LockOverlay
            title="This post is for premium members"
            message="The author shared this exclusively with paid members of the Jolley community."
          />
        ) : (
          <Markdown>{post.content}</Markdown>
        )}

        {/* Media */}
        {!post.locked && post.mediaType !== 'NONE' && post.mediaUrl && (
          <MediaEmbed url={post.mediaUrl} />
        )}
      </article>

      {/* Comments */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-400" />
          Comments ({post.comments.length})
        </h2>

        {session ? (
          <form onSubmit={handleComment} className="glass-card rounded-xl p-4 space-y-3">
            <Textarea
              placeholder="Share your thoughts, answer the question, or add context..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="bg-white/5 border-white/10 min-h-20"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={submittingComment || !comment.trim()}
                className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                {submittingComment ? 'Posting...' : 'Comment'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="glass-card rounded-xl p-4 text-sm text-muted-foreground text-center">
            <a href="/login" className="text-emerald-400 hover:underline">Sign in</a> to join the conversation.
          </div>
        )}

        <div className="space-y-3">
          {post.comments.map((c) => (
            <div key={c.id} className="glass-card rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Avatar className="w-7 h-7 border border-white/10">
                  <AvatarImage src={c.author.image || undefined} alt="" />
                  <AvatarFallback className="bg-emerald-500/20 text-emerald-300 text-[10px]">
                    {(c.author.name || 'U').slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium">{c.author.name}</span>
                  <RoleBadge role={c.author.role} small />
                </div>
                <span className="text-xs text-muted-foreground ml-auto">{formatRelativeDate(c.createdAt)}</span>
              </div>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{c.content}</p>
            </div>
          ))}
          {post.comments.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No comments yet — be the first to reply.
            </p>
          )}
        </div>
      </section>

      {canDelete && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={handleDelete} className="border-red-400/30 text-red-400 hover:bg-red-400/10">
            <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete post
          </Button>
        </div>
      )}
    </div>
  )
}
