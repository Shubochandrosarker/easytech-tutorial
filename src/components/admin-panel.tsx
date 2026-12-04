'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { TierBadge, RoleBadge } from './tier-badge'
import { toast } from 'sonner'
import {
  Shield, PlusCircle, Trash2, Crown, RefreshCw, Podcast,
  GraduationCap, Gift, Users, Settings2, Eye, EyeOff, Save,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ---------------- Types ----------------

interface AdminCourse {
  id: string
  title: string
  isPremium: boolean
  isPublished: boolean
  lessonCount: number
}

interface AdminResource {
  id: string
  title: string
  type: string
  isPremium: boolean
}

interface AdminMember {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  premium: boolean
  subscriptions: { id: string; plan: string; status: string; provider: string; currentPeriodEnd: string | null }[]
  _count: { posts: number; courses: number; resources: number }
}

interface LessonDraft {
  title: string
  videoUrl: string
  duration: number
  isFreePreview: boolean
  notes: string
}

// ---------------- Admin Page ----------------

export default function AdminPage() {
  const { data: session, status } = useSession()
  const [tab, setTab] = useState('courses')

  if (status === 'loading') {
    return <div className="mx-auto max-w-6xl px-4 py-20 text-center text-muted-foreground">Loading...</div>
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Shield className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
        <h1 className="text-xl font-semibold mb-2">Sign in required</h1>
        <p className="text-muted-foreground mb-6">The studio is available to admins and creators.</p>
        <Button asChild className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
          <a href="/login">Sign in</a>
        </Button>
      </div>
    )
  }

  if (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Shield className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
        <h1 className="text-xl font-semibold mb-2">Creator access required</h1>
        <p className="text-muted-foreground">
          Only admins and creators can publish courses, resources and manage the community.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings2 className="w-6 h-6 text-emerald-400" />
          {session.user.role === 'ADMIN' ? 'Admin Panel' : 'Creator Studio'}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Publish courses and resources, manage members, and configure the podcast feed.
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-white/5 border border-white/10 flex-wrap h-auto">
          <TabsTrigger value="courses" className="data-[state=active]:bg-emerald-400/10 data-[state=active]:text-emerald-300">
            <GraduationCap className="w-3.5 h-3.5 mr-1.5" /> Courses
          </TabsTrigger>
          <TabsTrigger value="resources" className="data-[state=active]:bg-emerald-400/10 data-[state=active]:text-emerald-300">
            <Gift className="w-3.5 h-3.5 mr-1.5" /> Resources
          </TabsTrigger>
          {session.user.role === 'ADMIN' && (
            <TabsTrigger value="members" className="data-[state=active]:bg-emerald-400/10 data-[state=active]:text-emerald-300">
              <Users className="w-3.5 h-3.5 mr-1.5" /> Members
            </TabsTrigger>
          )}
          {session.user.role === 'ADMIN' && (
            <TabsTrigger value="settings" className="data-[state=active]:bg-emerald-400/10 data-[state=active]:text-emerald-300">
              <Podcast className="w-3.5 h-3.5 mr-1.5" /> Podcast Feed
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="courses"><CoursesTab /></TabsContent>
        <TabsContent value="resources"><ResourcesTab /></TabsContent>
        {session.user.role === 'ADMIN' && <TabsContent value="members"><MembersTab /></TabsContent>}
        {session.user.role === 'ADMIN' && <TabsContent value="settings"><SettingsTab /></TabsContent>}
      </Tabs>
    </div>
  )
}

// ---------------- Courses Tab ----------------

function CoursesTab() {
  const [courses, setCourses] = useState<AdminCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [season, setSeason] = useState('')
  const [level, setLevel] = useState('all')
  const [thumbnail, setThumbnail] = useState('')
  const [isPremium, setIsPremium] = useState(true)
  const [isPublished, setIsPublished] = useState(true)
  const [lessons, setLessons] = useState<LessonDraft[]>([
    { title: '', videoUrl: '', duration: 0, isFreePreview: false, notes: '' },
  ])

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/courses?all=true')
      .then((r) => r.json())
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
     
    load()
  }, [load])

  const addLesson = () =>
    setLessons((ls) => [...ls, { title: '', videoUrl: '', duration: 0, isFreePreview: false, notes: '' }])

  const updateLesson = (idx: number, patch: Partial<LessonDraft>) =>
    setLessons((ls) => ls.map((l, i) => (i === idx ? { ...l, ...patch } : l)))

  const removeLesson = (idx: number) =>
    setLessons((ls) => (ls.length > 1 ? ls.filter((_, i) => i !== idx) : ls))

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required.')
      return
    }
    const clean = lessons.filter((l) => l.title.trim() && l.videoUrl.trim())
    if (clean.length === 0) {
      toast.error('Add at least one lesson with a title and video URL.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, description, season, level, thumbnail: thumbnail || null,
          isPremium, isPublished,
          lessons: clean.map((l) => ({ ...l, duration: Number(l.duration) || 0 })),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to create course.')
        return
      }
      toast.success('Course created!')
      setTitle(''); setDescription(''); setSeason(''); setThumbnail('')
      setLessons([{ title: '', videoUrl: '', duration: 0, isFreePreview: false, notes: '' }])
      setShowForm(false)
      load()
    } finally {
      setSubmitting(false)
    }
  }

  const togglePublish = async (course: AdminCourse) => {
    const res = await fetch(`/api/courses/${course.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !course.isPublished }),
    })
    if (res.ok) {
      toast.success(course.isPublished ? 'Course unpublished.' : 'Course published!')
      load()
    } else {
      toast.error('Failed to update course.')
    }
  }

  const deleteCourse = async (id: string) => {
    if (!confirm('Delete this course and all its lessons?')) return
    const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Course deleted.')
      load()
    } else {
      toast.error('Failed to delete.')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Courses ({courses.length})</h2>
        <Button onClick={() => setShowForm(!showForm)} className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
          <PlusCircle className="w-4 h-4 mr-1.5" /> New course
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-semibold">New course</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Course title" className="bg-white/5 border-white/10" />
            </div>
            <div className="space-y-1.5">
              <Label>Season label (optional)</Label>
              <Input value={season} onChange={(e) => setSeason(e.target.value)} placeholder="Season 1" className="bg-white/5 border-white/10" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will members learn?" className="bg-white/5 border-white/10" />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Level</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="all">All levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Thumbnail URL (optional)</Label>
              <Input value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} placeholder="https://..." className="bg-white/5 border-white/10" />
            </div>
            <div className="flex items-end gap-6 pb-1">
              <div className="flex items-center gap-2">
                <Switch id="c-premium" checked={isPremium} onCheckedChange={setIsPremium} />
                <Label htmlFor="c-premium" className="text-xs">Premium</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="c-published" checked={isPublished} onCheckedChange={setIsPublished} />
                <Label htmlFor="c-published" className="text-xs">Publish now</Label>
              </div>
            </div>
          </div>

          {/* Lessons */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Lessons ({lessons.length})</Label>
              <Button type="button" variant="outline" size="sm" onClick={addLesson} className="border-white/10 bg-white/5">
                <PlusCircle className="w-3.5 h-3.5 mr-1" /> Add lesson
              </Button>
            </div>
            {lessons.map((l, i) => (
              <div key={i} className="glass-card rounded-lg p-3 space-y-2.5">
                <div className="flex items-center gap-2 justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Lesson {i + 1}</span>
                  {lessons.length > 1 && (
                    <button type="button" onClick={() => removeLesson(i)} className="text-red-400 hover:text-red-300">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-2.5">
                  <Input
                    value={l.title}
                    onChange={(e) => updateLesson(i, { title: e.target.value })}
                    placeholder="Lesson title"
                    className="bg-white/5 border-white/10"
                  />
                  <Input
                    value={l.videoUrl}
                    onChange={(e) => updateLesson(i, { videoUrl: e.target.value })}
                    placeholder="YouTube URL (unlisted) or mp4"
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Tip: upload your video to YouTube as <span className="text-foreground font-medium">Unlisted</span> (not
                  Private — unlisted videos can be embedded, private ones cannot) and paste the watch
                  URL here. Members watch it inside our own custom player — no YouTube branding, no download.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Input
                    type="number"
                    value={l.duration || ''}
                    onChange={(e) => updateLesson(i, { duration: parseInt(e.target.value, 10) || 0 })}
                    placeholder="Duration (seconds)"
                    className="bg-white/5 border-white/10 w-44"
                  />
                  <div className="flex items-center gap-2">
                    <Switch
                      id={`l-free-${i}`}
                      checked={l.isFreePreview}
                      onCheckedChange={(v) => updateLesson(i, { isFreePreview: v })}
                    />
                    <Label htmlFor={`l-free-${i}`} className="text-xs">Free preview</Label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button type="submit" disabled={submitting} className="w-full bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
            {submitting ? 'Creating...' : 'Create course'}
          </Button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading courses...</p>
      ) : (
        <div className="space-y-2">
          {courses.map((c) => (
            <div key={c.id} className="glass-card rounded-xl p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm truncate">{c.title}</span>
                  {c.isPremium && <TierBadge tier="PREMIUM" small />}
                  {!c.isPublished && <span className="text-[10px] bg-white/10 rounded-full px-2 py-0.5 text-muted-foreground">Draft</span>}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{c.lessonCount} lessons</div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => togglePublish(c)}
                className="border-white/10 bg-white/5 shrink-0"
              >
                {c.isPublished ? <><EyeOff className="w-3.5 h-3.5 mr-1" /> Unpublish</> : <><Eye className="w-3.5 h-3.5 mr-1" /> Publish</>}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => deleteCourse(c.id)}
                className="border-red-400/30 text-red-400 hover:bg-red-400/10 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
          {courses.length === 0 && <p className="text-sm text-muted-foreground">No courses yet.</p>}
        </div>
      )}
    </div>
  )
}

// ---------------- Resources Tab ----------------

function ResourcesTab() {
  const [resources, setResources] = useState<AdminResource[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState('TIP')
  const [category, setCategory] = useState('General')
  const [videoUrl, setVideoUrl] = useState('')
  const [isPremium, setIsPremium] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/resources?limit=100')
      .then((r) => r.json())
      .then((data) => setResources(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
     
    load()
  }, [load])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required.')
      return
    }
    if (type === 'VIDEO' && !videoUrl.trim()) {
      toast.error('Video URL is required for VIDEO resources.')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, type, category, videoUrl: videoUrl || null, isPremium }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to create resource.')
        return
      }
      toast.success('Resource published!')
      setTitle(''); setContent(''); setVideoUrl(''); setIsPremium(false)
      setShowForm(false)
      load()
    } finally {
      setSubmitting(false)
    }
  }

  const deleteResource = async (id: string) => {
    if (!confirm('Delete this resource?')) return
    const res = await fetch(`/api/resources/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Resource deleted.')
      load()
    } else {
      toast.error('Failed to delete.')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Resources ({resources.length})</h2>
        <Button onClick={() => setShowForm(!showForm)} className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
          <PlusCircle className="w-4 h-4 mr-1.5" /> New resource
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card rounded-xl p-5 space-y-4">
          <h3 className="font-semibold">New resource</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resource title" className="bg-white/5 border-white/10" />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="TIP">Quick Tip</SelectItem>
                  <SelectItem value="GUIDE">Guide</SelectItem>
                  <SelectItem value="ARTICLE">Article</SelectItem>
                  <SelectItem value="VIDEO">Video</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                {['General', 'SaaS', 'Plugins', 'Tools', 'Tutorials', 'Ecosystem'].map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Content (markdown supported)</Label>
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write the tip, guide or article..." className="bg-white/5 border-white/10 min-h-32" />
          </div>
          {type === 'VIDEO' && (
            <div className="space-y-1.5">
              <Label>Video URL</Label>
              <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="YouTube URL or direct video link" className="bg-white/5 border-white/10" />
            </div>
          )}
          <div className="flex items-center gap-2">
            <Switch id="r-premium" checked={isPremium} onCheckedChange={setIsPremium} />
            <Label htmlFor="r-premium" className="text-xs flex items-center gap-1.5 text-amber-300">
              <Crown className="w-3.5 h-3.5" /> Premium members only
            </Label>
          </div>
          <Button type="submit" disabled={submitting} className="w-full bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
            {submitting ? 'Publishing...' : 'Publish resource'}
          </Button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading resources...</p>
      ) : (
        <div className="space-y-2">
          {resources.map((r) => (
            <div key={r.id} className="glass-card rounded-xl p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm truncate">{r.title}</span>
                  <span className="text-[10px] bg-white/10 rounded-full px-2 py-0.5 text-muted-foreground">{r.type}</span>
                  {r.isPremium && <TierBadge tier="PREMIUM" small />}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => deleteResource(r.id)}
                className="border-red-400/30 text-red-400 hover:bg-red-400/10 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
          {resources.length === 0 && <p className="text-sm text-muted-foreground">No resources yet.</p>}
        </div>
      )}
    </div>
  )
}

// ---------------- Members Tab ----------------

function MembersTab() {
  const [members, setMembers] = useState<AdminMember[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/admin/members')
      .then((r) => r.json())
      .then((data) => setMembers(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const updateMember = async (userId: string, action: string, plan?: string) => {
    const res = await fetch('/api/admin/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action, plan }),
    })
    const data = await res.json()
    if (!res.ok) {
      toast.error(data.error || 'Action failed.')
      return
    }
    toast.success(
      action === 'grant_premium' ? 'Premium granted.' :
      action === 'revoke_premium' ? 'Premium revoked.' :
      'Role updated.'
    )
    load()
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading members...</p>
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Member management ({members.length})</h2>
      <div className="space-y-2">
        {members.map((m) => (
          <div key={m.id} className="glass-card rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <Avatar className="w-9 h-9 border border-white/10">
                <AvatarImage src={m.image || undefined} alt="" />
                <AvatarFallback className="bg-emerald-500/20 text-emerald-300 text-xs">
                  {(m.name || 'U').slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium truncate">{m.name}</span>
                  <TierBadge tier={m.premium ? 'PREMIUM' : 'FREE'} small />
                  <RoleBadge role={m.role} small />
                </div>
                <div className="text-xs text-muted-foreground">{m.email}</div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {m.premium ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateMember(m.id, 'revoke_premium')}
                    className="border-amber-400/30 text-amber-300 hover:bg-amber-400/10"
                  >
                    <Crown className="w-3.5 h-3.5 mr-1" /> Revoke premium
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateMember(m.id, 'grant_premium')}
                    className="border-white/10 bg-white/5"
                  >
                    <Crown className="w-3.5 h-3.5 mr-1" /> Grant premium
                  </Button>
                )}
                <Select value={m.role} onValueChange={(role) => updateMember(m.id, 'set_role', role)}>
                  <SelectTrigger className="w-28 h-8 bg-white/5 border-white/10 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="USER">User</SelectItem>
                    <SelectItem value="CREATOR">Creator</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {m.premium && m.subscriptions.filter((s) => s.status === 'ACTIVE').length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {m.subscriptions.filter((s) => s.status === 'ACTIVE').map((s) => (
                  <span key={s.id} className="text-amber-300 bg-amber-400/10 border border-amber-400/20 rounded-full px-2 py-0.5">
                    {s.plan} ({s.provider})
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------- Settings Tab (Podcast RSS) ----------------

function SettingsTab() {
  const [rssUrl, setRssUrl] = useState('')
  const [savedUrl, setSavedUrl] = useState('')
  const [episodeCount, setEpisodeCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) {
          setRssUrl(data.settings.podcast_rss_url || '')
          setSavedUrl(data.settings.podcast_rss_url || '')
          setEpisodeCount(data.episodeCount || 0)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'podcast_rss_url', value: rssUrl }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to save.')
        return
      }
      toast.success('Podcast RSS feed saved!')
      setSavedUrl(rssUrl)
    } finally {
      setSaving(false)
    }
  }

  const handleSyncNow = async () => {
    setSyncing(true)
    try {
      const res = await fetch('/api/episodes?sync=true')
      const data = await res.json()
      if (data.syncStatus === 'error') {
        toast.error(`Sync failed: ${data.syncError}`)
      } else {
        toast.success(`Synced! ${data.episodes.length} episodes in the library.`)
        setEpisodeCount(data.episodes.length)
      }
    } finally {
      setSyncing(false)
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading settings...</p>

  return (
    <div className="space-y-5 max-w-2xl">
      <h2 className="text-lg font-semibold">Podcast RSS feed</h2>
      <div className="glass-card rounded-xl p-5 space-y-4">
        <p className="text-sm text-muted-foreground">
          Connect your podcast&apos;s RSS feed — the same feed Spotify publishes your show from
          (from your podcast host: Spotify for Creators, Buzzsprout, Transistor, RSS.com...).
          Every episode will sync into the community podcast dashboard automatically.
        </p>
        <div className="space-y-1.5">
          <Label>RSS feed URL</Label>
          <Input
            value={rssUrl}
            onChange={(e) => setRssUrl(e.target.value)}
            placeholder="https://feeds.example.com/your-podcast/rss"
            className="bg-white/5 border-white/10"
          />
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={saving} className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
            <Save className="w-4 h-4 mr-1.5" /> {saving ? 'Saving...' : 'Save feed URL'}
          </Button>
          {savedUrl && (
            <Button onClick={handleSyncNow} disabled={syncing} variant="outline" className="border-white/10 bg-white/5">
              <RefreshCw className={`w-4 h-4 mr-1.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync episodes now'}
            </Button>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          Current feed: {savedUrl ? <span className="text-emerald-400 font-mono break-all">{savedUrl}</span> : <span className="italic">not configured</span>}
          {' · '}{episodeCount} episodes in library
        </div>
      </div>

      <div className="glass-card rounded-xl p-5 space-y-2 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Where to find your RSS feed URL</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><span className="text-foreground">Spotify for Creators:</span> Settings → Available feeds (for video podcasts) or check your host&apos;s dashboard</li>
          <li><span className="text-foreground">Buzzsprout / Transistor / RSS.com:</span> Copy the RSS feed link from your dashboard</li>
          <li><span className="text-foreground">Anchor:</span> Podcast dashboard → Distribution → RSS feed</li>
        </ul>
        <p>Tip: you can also test with any public podcast feed to see how sync works.</p>
      </div>
    </div>
  )
}
