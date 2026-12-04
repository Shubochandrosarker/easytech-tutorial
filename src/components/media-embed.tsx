'use client'

import { YouTubePlayer } from '@/components/youtube-player'

// Renders any media URL: YouTube (custom player), Spotify, direct video,
// direct audio, or image.

export type ResolvedMedia =
  | { kind: 'youtube'; videoId: string }
  | { kind: 'spotify'; embedUrl: string }
  | { kind: 'video'; url: string }
  | { kind: 'audio'; url: string }
  | { kind: 'image'; url: string }
  | { kind: 'link'; url: string }
  | { kind: 'none' }

export function resolveMedia(url: string | null | undefined): ResolvedMedia {
  if (!url) return { kind: 'none' }
  const u = url.trim()

  // YouTube — extract the 11-char video id, playback happens in our own
  // chrome-less player (see youtube-player.tsx)
  const yt =
    u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/) ||
    u.match(/^([A-Za-z0-9_-]{11})$/) // raw id
  if (yt) {
    return { kind: 'youtube', videoId: yt[1] }
  }

  // Spotify episode / show
  const sp = u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(episode|show|track)\/([A-Za-z0-9]+)/)
  if (sp) {
    return { kind: 'spotify', embedUrl: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}` }
  }

  // Direct audio
  if (/\.(mp3|m4a|wav|ogg|aac|opus)(\?|$)/i.test(u) || u.includes('/podcast/') || u.includes('/episode/')) {
    // Spotify-style /episode/ URLs already matched above, so this catches audio feeds
    if (!/open\.spotify\.com/.test(u)) return { kind: 'audio', url: u }
  }

  // Direct video
  if (/\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(u)) {
    return { kind: 'video', url: u }
  }

  // Image
  if (/\.(png|jpe?g|gif|webp|avif|svg)(\?|$)/i.test(u)) {
    return { kind: 'image', url: u }
  }

  return { kind: 'link', url: u }
}

export function MediaEmbed({
  url,
  className,
  title,
  onProgress,
  onComplete,
  autoPlay,
}: {
  url: string | null | undefined
  className?: string
  /** Shown on our own player title bar for YouTube videos */
  title?: string
  /** Progress callbacks (only for YouTube videos) */
  onProgress?: (currentSeconds: number, durationSeconds: number) => void
  onComplete?: () => void
  autoPlay?: boolean
}) {
  const media = resolveMedia(url)
  if (media.kind === 'none') return null

  if (media.kind === 'youtube') {
    return (
      <YouTubePlayer
        videoId={media.videoId}
        title={title}
        onProgress={onProgress}
        onComplete={onComplete}
        autoPlay={autoPlay}
        className={className}
      />
    )
  }

  if (media.kind === 'spotify') {
    return (
      <div className={`rounded-xl overflow-hidden ${className || ''}`}>
        <iframe
          src={media.embedUrl}
          className="w-full"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title="Spotify player"
        />
      </div>
    )
  }

  if (media.kind === 'video') {
    return (
      <div className={`rounded-xl overflow-hidden bg-black ${className || ''}`}>
        <video src={media.url} controls className="w-full aspect-video" />
      </div>
    )
  }

  if (media.kind === 'audio') {
    return (
      <div className={`glass-card rounded-xl p-4 flex items-center gap-3 ${className || ''}`}>
        <audio src={media.url} controls className="w-full h-10" />
      </div>
    )
  }

  if (media.kind === 'image') {
    return (
      <div className={`rounded-xl overflow-hidden ${className || ''}`}>
        <img src={media.url} alt="Media attachment" className="w-full object-cover" />
      </div>
    )
  }

  // link fallback
  return (
    <a
      href={media.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 underline underline-offset-4 ${className || ''}`}
    >
      Open linked media
    </a>
  )
}
