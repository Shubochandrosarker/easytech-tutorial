'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { MediaEmbed, resolveMedia } from '@/components/media-embed'
import { toast } from 'sonner'
import { PenLine, HelpCircle, MessagesSquare, Video, Mic, Image as ImageIcon, Link2, Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

const POST_TYPES = [
  { value: 'QUESTION', label: 'Question', icon: HelpCircle, desc: 'Get help from the community' },
  { value: 'GUIDE', label: 'Guide', icon: PenLine, desc: 'Share a walkthrough or tutorial' },
  { value: 'DISCUSSION', label: 'Discussion', icon: MessagesSquare, desc: 'Start a conversation' },
]

const CATEGORIES = ['General', 'SaaS', 'Plugins', 'Tools', 'Tutorials', 'Ecosystem']
const MEDIA_TYPES = [
  { value: 'NONE', label: 'No media', icon: null },
  { value: 'VIDEO', label: 'Video', icon: Video },
  { value: 'AUDIO', label: 'Audio', icon: Mic },
  { value: 'IMAGE', label: 'Image', icon: ImageIcon },
]

export default function NewPostPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState('QUESTION')
  const [category, setCategory] = useState('General')
  const [mediaType, setMediaType] = useState('NONE')
  const [mediaUrl, setMediaUrl] = useState('')
  const [isPremium, setIsPremium] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const canSetPremium = session?.user?.role === 'ADMIN' || session?.user?.role === 'CREATOR'
  const media = resolveMedia(mediaType !== 'NONE' ? mediaUrl : null)

  if (!session) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold mb-2">Sign in to post</h1>
        <p className="text-muted-foreground mb-6">Join the community to ask questions and share guides.</p>
        <div className="flex justify-center gap-3">
          <Button asChild className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
            <a href="/login">Sign in</a>
          </Button>
          <Button asChild variant="outline" className="border-white/10 bg-white/5">
            <a href="/register">Create account</a>
          </Button>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required.')
      return
    }
    if (mediaType !== 'NONE' && !mediaUrl.trim()) {
      toast.error('Please add a media URL or set media to "No media".')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          type,
          category,
          mediaType,
          mediaUrl: mediaType !== 'NONE' ? mediaUrl.trim() : null,
          isPremium,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to publish post.')
        return
      }
      toast.success('Post published!')
      router.push(`/community/${data.id}`)
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Create a post</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Type selector */}
        <div className="space-y-2">
          <Label>Post type</Label>
          <div className="grid grid-cols-3 gap-2">
            {POST_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={cn(
                  'glass-card rounded-xl p-3 text-left space-y-1 transition',
                  type === t.value && 'ring-1 ring-emerald-400/50 bg-emerald-400/5'
                )}
              >
                <t.icon className={cn('w-4 h-4', type === t.value ? 'text-emerald-400' : 'text-muted-foreground')} />
                <div className="text-sm font-medium">{t.label}</div>
                <div className="text-[10px] text-muted-foreground leading-tight">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="Give your post a clear, specific title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-white/5 border-white/10"
            maxLength={150}
          />
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="bg-white/5 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-white/10">
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <Label htmlFor="content">
            Content <span className="text-muted-foreground text-xs">(markdown supported)</span>
          </Label>
          <Textarea
            id="content"
            placeholder={'Write your post...\n\n**Bold**, *italic*, `code`, lists, tables — all supported.'}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="bg-white/5 border-white/10 min-h-40"
          />
        </div>

        {/* Media */}
        <div className="space-y-3 glass-card rounded-xl p-4">
          <Label>Attach media (optional)</Label>
          <div className="flex flex-wrap gap-2">
            {MEDIA_TYPES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMediaType(m.value)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5',
                  mediaType === m.value
                    ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/40'
                    : 'text-muted-foreground bg-white/5 border border-white/10'
                )}
              >
                {m.icon && <m.icon className="w-3 h-3" />}
                {m.label}
              </button>
            ))}
          </div>
          {mediaType !== 'NONE' && (
            <div className="space-y-2">
              <div className="relative">
                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={
                    mediaType === 'VIDEO'
                      ? 'YouTube URL or direct video link (.mp4)...'
                      : mediaType === 'AUDIO'
                        ? 'Audio file URL or Spotify episode link...'
                        : 'Image URL...'
                  }
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="pl-9 bg-white/5 border-white/10"
                />
              </div>
              {mediaUrl && media.kind !== 'none' && media.kind !== 'link' && (
                <MediaEmbed url={mediaUrl} />
              )}
            </div>
          )}
        </div>

        {/* Premium toggle (creators/admins only) */}
        {canSetPremium && (
          <div className="flex items-center justify-between glass-card rounded-xl p-4 border-amber-400/20">
            <div className="space-y-0.5">
              <Label htmlFor="premium" className="flex items-center gap-1.5 text-amber-300">
                <Crown className="w-3.5 h-3.5" /> Premium members only
              </Label>
              <p className="text-xs text-muted-foreground">Only paid members can view this post.</p>
            </div>
            <Switch id="premium" checked={isPremium} onCheckedChange={setIsPremium} />
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-500 text-black font-semibold hover:bg-emerald-400"
        >
          {submitting ? 'Publishing...' : 'Publish post'}
        </Button>
      </form>
    </div>
  )
}
