'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { EpisodeCard, type EpisodeData } from '@/components/episode-card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MediaEmbed } from '@/components/media-embed'
import { toast } from 'sonner'
import { Podcast, RefreshCw, ExternalLink, Settings2, Music2 } from 'lucide-react'
import { formatDuration } from '@/lib/format'

interface EpisodesResponse {
  episodes: EpisodeData[]
  rssConfigured: boolean
  syncStatus: string
  syncError?: string
  lastSyncedAt: string | null
}

export default function PodcastsPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<EpisodesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [activeEpisode, setActiveEpisode] = useState<EpisodeData | null>(null)
  const isAdmin = session?.user?.role === 'ADMIN'

  const load = useCallback(async (sync = false) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/episodes${sync ? '?sync=true' : ''}`)
      const json: EpisodesResponse = await res.json()
      setData(json)
      if (json.syncStatus === 'error' && json.syncError) {
        toast.error(`RSS sync failed: ${json.syncError}`)
      } else if (sync && json.syncStatus === 'synced') {
        toast.success('Episodes synced from the podcast RSS feed!')
      }
    } catch {
      toast.error('Failed to load episodes.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSync = async () => {
    setSyncing(true)
    await load(true)
    setSyncing(false)
  }

  const playerUrl =
    activeEpisode?.audioUrl ||
    data?.episodes?.[0]?.audioUrl ||
    null

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Podcast className="w-6 h-6 text-emerald-400" />
            Podcast
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Every episode we publish — synced automatically from our Spotify podcast feed.
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <Button
              onClick={handleSync}
              disabled={syncing}
              variant="outline"
              size="sm"
              className="border-white/10 bg-white/5"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync now'}
            </Button>
          )}
        </div>
      </div>

      {/* Sync status */}
      {data?.lastSyncedAt && (
        <p className="text-xs text-muted-foreground">
          Last synced {new Date(data.lastSyncedAt).toLocaleString()} · {data.episodes.length} episodes
          {data.syncStatus === 'error' && <span className="text-red-400"> · sync error</span>}
        </p>
      )}

      {!loading && data && !data.rssConfigured && data.episodes.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-4">
          <Music2 className="w-12 h-12 mx-auto text-muted-foreground/40" />
          <h2 className="text-lg font-semibold">Podcast feed not configured</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Once our show&apos;s RSS feed (the one Spotify publishes from) is connected,
            every new episode will appear here automatically.
          </p>
          {isAdmin && (
            <Button asChild className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
              <a href="/admin">
                <Settings2 className="w-4 h-4 mr-2" /> Configure RSS feed
              </a>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Episode list */}
          <div className="lg:col-span-2 space-y-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
              : data?.episodes.map((ep, i) => (
                  <EpisodeCard
                    key={ep.id}
                    episode={ep}
                    index={i}
                    active={activeEpisode ? activeEpisode.id === ep.id : i === 0}
                    onSelect={() => {
                      setActiveEpisode(ep)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  />
                ))}
            {!loading && data?.episodes.length === 0 && (
              <div className="glass-card rounded-xl p-8 text-center text-sm text-muted-foreground">
                No episodes found in the feed yet.
              </div>
            )}
          </div>

          {/* Player sidebar */}
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Podcast className="w-4 h-4 text-emerald-400" />
                Now playing
              </h3>
              {activeEpisode && (
                <div>
                  <h4 className="text-sm font-medium leading-snug">{activeEpisode.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDuration(activeEpisode.duration)} ·{' '}
                    {new Date(activeEpisode.pubDate).toLocaleDateString()}
                  </p>
                </div>
              )}
              {playerUrl && <MediaEmbed url={playerUrl} />}
              {activeEpisode?.spotifyUrl && (
                <a
                  href={activeEpisode.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300"
                >
                  <ExternalLink className="w-3 h-3" /> Listen on Spotify
                </a>
              )}
            </div>

            <div className="glass-card rounded-xl p-4 text-xs text-muted-foreground space-y-2">
              <p className="font-medium text-foreground text-sm">How this works</p>
              <p>
                Our podcast publishes on Spotify. The show&apos;s RSS feed is connected to this
                dashboard, so every new episode appears here automatically — usually within minutes.
              </p>
              {isAdmin && (
                <p>
                  Admins can change the feed URL under <a href="/admin" className="text-emerald-400 hover:underline">Admin → Settings</a>.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
