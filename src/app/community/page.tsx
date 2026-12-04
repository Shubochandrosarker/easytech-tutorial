'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { PostCard, TYPE_META, type PostData } from '@/components/post-card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { MessagesSquare, PlusCircle, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

const CATEGORIES = ['All', 'General', 'SaaS', 'Plugins', 'Tools', 'Tutorials', 'Ecosystem']
const TYPES = [
  { value: '', label: 'All posts' },
  { value: 'QUESTION', label: 'Questions' },
  { value: 'GUIDE', label: 'Guides' },
  { value: 'DISCUSSION', label: 'Discussions' },
]

export default function CommunityPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('')
  const [category, setCategory] = useState('All')
  const [q, setQ] = useState('')

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (category !== 'All') params.set('category', category)
    if (q.trim()) params.set('q', q.trim())
    fetch(`/api/posts?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => setPosts(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [type, category, q])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessagesSquare className="w-6 h-6 text-emerald-400" />
            Community
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Ask questions, drop guides, discuss the ecosystem.
          </p>
        </div>
        <Button asChild className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
          <Link href="/community/new">
            <PlusCircle className="w-4 h-4 mr-2" />
            Create post
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9 bg-white/5 border-white/10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition',
                type === t.value
                  ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/40'
                  : 'text-muted-foreground bg-white/5 border border-white/10 hover:text-foreground'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs transition',
                category === c
                  ? 'bg-white/15 text-foreground'
                  : 'text-muted-foreground bg-white/5 hover:text-foreground'
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <MessagesSquare className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-muted-foreground">No posts match your filters yet.</p>
          {session && (
            <Button asChild variant="outline" className="mt-4 border-white/10 bg-white/5">
              <Link href="/community/new">Start the conversation</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}
    </div>
  )
}
