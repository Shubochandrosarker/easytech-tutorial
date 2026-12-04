'use client'

import { formatDate } from '@/lib/format'
import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface EpisodeData {
  id: string
  guid: string
  title: string
  audioUrl: string
  spotifyUrl: string | null
  description: string | null
  imageUrl: string | null
  duration: number
  pubDate: string
}

export function EpisodeCard({
  episode,
  active,
  onSelect,
  index,
}: {
  episode: EpisodeData
  active?: boolean
  onSelect?: () => void
  index?: number
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full flex items-center gap-4 p-3 rounded-xl glass-card glass-card-hover text-left',
        active && 'ring-1 ring-emerald-400/40 bg-emerald-400/5'
      )}
    >
      {/* Cover */}
      <div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-black/40">
        {episode.imageUrl ? (
          <img src={episode.imageUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-emerald-400 text-xl font-bold">
            {typeof index === 'number' ? index + 1 : '•'}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className={cn('text-sm font-medium line-clamp-1', active && 'text-emerald-300')}>
          {episode.title}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDate(episode.pubDate)}
          {episode.duration > 0 &&
            ` · ${Math.floor(episode.duration / 60)} min`}
        </p>
        {episode.description && (
          <p className="text-xs text-muted-foreground/70 line-clamp-1 mt-0.5">{episode.description}</p>
        )}
      </div>

      {/* Spotify link */}
      {episode.spotifyUrl && (
        <a
          href={episode.spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 px-2 py-1.5 rounded-lg hover:bg-emerald-400/10"
          title="Open in Spotify"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Spotify
        </a>
      )}
    </button>
  )
}
