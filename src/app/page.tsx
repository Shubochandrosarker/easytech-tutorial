'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { PostCard, type PostData } from '@/components/post-card'
import { CourseCard, type CourseCardData } from '@/components/course-card'
import { ResourceCard, type ResourceCardData } from '@/components/resource-card'
import { EpisodeCard, type EpisodeData } from '@/components/episode-card'
import { TierBadge } from '@/components/tier-badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  MessagesSquare, GraduationCap, Gift, Podcast, ArrowRight,
  PlusCircle, Sparkles, PlayCircle, Wrench,
} from 'lucide-react'

export default function DashboardPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<PostData[]>([])
  const [courses, setCourses] = useState<CourseCardData[]>([])
  const [resources, setResources] = useState<ResourceCardData[]>([])
  const [episodes, setEpisodes] = useState<EpisodeData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/posts?limit=4').then((r) => r.json()),
      fetch('/api/courses').then((r) => r.json()),
      fetch('/api/resources?limit=4').then((r) => r.json()),
      fetch('/api/episodes?limit=3').then((r) => r.json()),
    ])
      .then(([p, c, r, e]) => {
        setPosts(Array.isArray(p) ? p : [])
        setCourses(Array.isArray(c) ? c : [])
        setResources(Array.isArray(r) ? r : [])
        setEpisodes(Array.isArray(e?.episodes) ? e.episodes : [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const premium = session?.user?.premium

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl glass-card p-6 md:p-10">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-500/8 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          {session ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-muted-foreground">Welcome back,</span>
              <span className="font-medium text-foreground">{session.user.name}</span>
              <TierBadge tier={session.user.tier} small />
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              The private hub of the WPISTIC ecosystem
            </div>
          )}
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
            {premium ? (
              <>Everything unlocked, <span className="text-emerald-400">{session?.user?.name?.split(' ')[0]}</span>.</>
            ) : (
              <>One community for <span className="text-emerald-400">everything</span> WPISTIC.</>
            )}
          </h1>
          <p className="text-muted-foreground md:text-lg">
            Ask questions, share guides, watch every course, grab free resources,
            listen to our podcast and shop our tools with member pricing — the
            single home for members of the ecosystem.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg" className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
              <Link href="/community">
                <MessagesSquare className="w-4 h-4 mr-2" /> Join the discussion
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/10 bg-white/5">
              <Link href="/courses">
                <GraduationCap className="w-4 h-4 mr-2" /> Browse courses
              </Link>
            </Button>
            {!session && (
              <Button asChild size="lg" variant="outline" className="border-white/10 bg-white/5">
                <Link href="/register">Create free account</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/community/new', icon: PlusCircle, label: 'Create a post', desc: 'Questions, guides, discussions' },
          { href: '/courses', icon: GraduationCap, label: 'All courses', desc: 'Free during launch phase' },
          { href: '/tools', icon: Wrench, label: 'Tools & early access', desc: 'Member pricing on everything' },
          { href: '/podcasts', icon: Podcast, label: 'Podcast', desc: 'Synced from our RSS feed' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="glass-card glass-card-hover rounded-xl p-4 space-y-2"
          >
            <item.icon className="w-5 h-5 text-emerald-400" />
            <div className="font-medium text-sm">{item.label}</div>
            <div className="text-xs text-muted-foreground">{item.desc}</div>
          </Link>
        ))}
      </section>

      {/* Community feed preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <MessagesSquare className="w-5 h-5 text-emerald-400" />
            Latest from the community
          </h2>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/community">View all <ArrowRight className="w-3.5 h-3.5 ml-1" /></Link>
          </Button>
        </div>
        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        )}
      </section>

      {/* Courses preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-400" />
            Courses & tutorials
          </h2>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/courses">All courses <ArrowRight className="w-3.5 h-3.5 ml-1" /></Link>
          </Button>
        </div>
        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {courses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Two-column: resources + podcast */}
      <section className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Gift className="w-5 h-5 text-emerald-400" />
              Free resources
            </h2>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/resources">All <ArrowRight className="w-3.5 h-3.5 ml-1" /></Link>
            </Button>
          </div>
          <div className="space-y-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
              : resources.slice(0, 3).map((r) => (
                  <div key={r.id}>
                    <ResourceCard resource={r} />
                  </div>
                ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Podcast className="w-5 h-5 text-emerald-400" />
              Podcast episodes
            </h2>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link href="/podcasts">All <ArrowRight className="w-3.5 h-3.5 ml-1" /></Link>
            </Button>
          </div>
          <div className="space-y-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
              : episodes.slice(0, 3).map((ep, i) => (
                  <EpisodeCard
                    key={ep.id}
                    episode={ep}
                    index={i}
                    onSelect={() => { window.location.href = '/podcasts' }}
                  />
                ))}
            {!loading && episodes.length === 0 && (
              <div className="glass-card rounded-xl p-6 text-center text-sm text-muted-foreground">
                <PlayCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground/40" />
                No episodes yet. Sync your podcast RSS in the admin panel.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Launch-phase banner */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-6 md:p-8">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-emerald-300 text-sm font-medium">
              <Sparkles className="w-4 h-4" /> Launch phase — everything is free
            </div>
            <h3 className="text-xl font-semibold">Every course, guide and resource is open</h3>
            <p className="text-sm text-muted-foreground">
              While the community grows, all content is free for every member.
              What you can already grab today: early access and discounted pricing
              on every WPISTIC tool — listed on the Tools page.
            </p>
          </div>
          <Button asChild size="lg" className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400 shrink-0">
            <Link href="/tools">
              <Wrench className="w-4 h-4 mr-2" /> Browse the toolkit
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
