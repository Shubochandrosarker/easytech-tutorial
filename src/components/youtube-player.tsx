'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  Gauge, RotateCcw, Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Chrome-less YouTube player.
 *
 * Videos are hosted on YouTube (set to Unlisted in YouTube Studio) and played
 * here through the official IFrame Player API with all YouTube chrome removed:
 *   controls=0        → native controls hidden, replaced by ours
 *   modestbranding=1  → minimal YouTube logo
 *   rel=0             → no unrelated video suggestions at the end
 *   iv_load_policy=3  → no in-video annotations
 *   disablekb=1       → native keyboard control off (we implement our own)
 *   youtube-nocookie  → privacy-enhanced host
 *
 * There is no download surface anywhere: right-click is blocked on the
 * container, the iframe never receives pointer events (a transparent
 * click-catcher handles play/pause), and the player exposes no media URL.
 */

// ---------------------------------------------------------------------------
// Global IFrame API loader (loads the script exactly once per page)
// ---------------------------------------------------------------------------

interface YTPlayerInstance {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  setVolume: (v: number) => void
  mute: () => void
  unMute: () => void
  isMuted: () => boolean
  setPlaybackRate: (rate: number) => void
  getAvailablePlaybackRates: () => number[]
  destroy: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        options: Record<string, unknown>
      ) => YTPlayerInstance
      PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number }
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<NonNullable<Window['YT']>> | null = null

function loadYouTubeIframeApi(): Promise<NonNullable<Window['YT']>> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('YouTube API can only load in the browser'))
  }
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      if (window.YT) resolve(window.YT)
    }
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    tag.async = true
    document.head.appendChild(tag)
  })
  return ytApiPromise
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00'
  const s = Math.floor(totalSeconds % 60)
  const m = Math.floor((totalSeconds / 60) % 60)
  const h = Math.floor(totalSeconds / 3600)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export interface YouTubePlayerProps {
  /** 11-character YouTube video id */
  videoId: string
  /** Title shown on our own overlay bar (never YouTube's branding) */
  title?: string
  /** Polls roughly every 500 ms while playing */
  onProgress?: (currentSeconds: number, durationSeconds: number) => void
  /** Fired once when the viewer passes 80% of the video */
  onComplete?: () => void
  autoPlay?: boolean
  className?: string
}

export function YouTubePlayer({
  videoId,
  title,
  onProgress,
  onComplete,
  autoPlay = false,
  className,
}: YouTubePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayerInstance | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const progressRef = useRef(onProgress)
  const completeRef = useRef(onComplete)
  const completedFiredRef = useRef(false)

  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [bufferedPct, setBufferedPct] = useState(0)
  const [volume, setVolumeState] = useState(100)
  const [muted, setMuted] = useState(false)
  const [rate, setRate] = useState(1)
  const [rateMenuOpen, setRateMenuOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [started, setStarted] = useState(false)

  // Keep latest callbacks without re-creating the player
  useEffect(() => {
    progressRef.current = onProgress
    completeRef.current = onComplete
  }, [onProgress, onComplete])

  // --- Progress polling helpers (declared before the player effect) --------
  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const fireProgress = useCallback((cur: number, dur: number) => {
    progressRef.current?.(cur, dur)
  }, [])

  const fireComplete = useCallback((dur: number) => {
    if (completedFiredRef.current || dur <= 0) return
    const cur = playerRef.current?.getCurrentTime() || 0
    if (cur / dur >= 0.8 || cur >= dur) {
      completedFiredRef.current = true
      completeRef.current?.()
    }
  }, [])

  const startPolling = useCallback(() => {
    stopPolling()
    intervalRef.current = setInterval(() => {
      const p = playerRef.current
      if (!p) return
      const cur = p.getCurrentTime() || 0
      const dur = p.getDuration() || 0
      setCurrent(cur)
      if (dur > 0) {
        setDuration(dur)
        const pct = (cur / dur) * 100
        setBufferedPct((prev) => Math.max(prev, Math.min(pct + 8, 100)))
        fireProgress(cur, dur)
        if (cur / dur >= 0.8) fireComplete(dur)
      }
    }, 500)
  }, [stopPolling, fireProgress, fireComplete])

  // --- Controls visibility -------------------------------------------------
  const showControls = useCallback(() => {
    setControlsVisible(true)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
  }, [])

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    hideTimerRef.current = setTimeout(() => {
      const p = playerRef.current
      if (p && p.getPlayerState() === 1) setControlsVisible(false) // 1 = PLAYING
    }, 2600)
  }, [])

  // --- Create the player once per videoId --------------------------------
  useEffect(() => {
    let cancelled = false

    const mount = hostRef.current?.querySelector('[data-yt-mount]')
    if (!mount) return

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !hostRef.current) return
        // Reset player state for the new video (async, after mount resolution)
        completedFiredRef.current = false
        setReady(false)
        setFailed(false)
        setPlaying(false)
        setBuffering(false)
        setCurrent(0)
        setDuration(0)
        setStarted(false)
        setRate(1)
        setBufferedPct(0)

        playerRef.current = new YT.Player(mount, {
          videoId,
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            controls: 0,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            autoplay: autoPlay ? 1 : 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: { target: YTPlayerInstance }) => {
              if (cancelled) return
              setReady(true)
              setDuration(event.target.getDuration() || 0)
              event.target.setVolume(100)
            },
            onStateChange: (event: { data: number; target: YTPlayerInstance }) => {
              if (cancelled) return
              const YTS = window.YT?.PlayerState
              if (!YTS) return
              if (event.data === YTS.PLAYING) {
                setPlaying(true)
                setBuffering(false)
                setStarted(true)
                setDuration(event.target.getDuration() || 0)
                startPolling()
                scheduleHide()
              } else if (event.data === YTS.PAUSED) {
                setPlaying(false)
                setBuffering(false)
                stopPolling()
                showControls()
              } else if (event.data === YTS.BUFFERING) {
                setBuffering(true)
              } else if (event.data === YTS.ENDED) {
                setPlaying(false)
                setBuffering(false)
                stopPolling()
                showControls()
                const dur = event.target.getDuration() || 0
                fireProgress(dur, dur)
                fireComplete(dur)
              }
            },
            onError: () => {
              if (cancelled) return
              setFailed(true)
              setBuffering(false)
            },
          },
        })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
      stopPolling()
      try {
        playerRef.current?.destroy()
      } catch {
        // player already gone
      }
      playerRef.current = null
    }
  }, [videoId, autoPlay, startPolling, stopPolling, showControls, scheduleHide, fireProgress, fireComplete])

  // --- Actions -------------------------------------------------------------
  const togglePlay = useCallback(() => {
    const p = playerRef.current
    if (!p) return
    const state = p.getPlayerState()
    if (state === 1) {
      p.pauseVideo()
    } else {
      p.playVideo()
    }
  }, [])

  const seekTo = useCallback((seconds: number) => {
    const p = playerRef.current
    if (!p) return
    const dur = p.getDuration() || 0
    const clamped = Math.max(0, dur > 0 ? Math.min(seconds, dur - 0.5) : seconds)
    p.seekTo(clamped, true)
    setCurrent(clamped)
  }, [])

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dur = playerRef.current?.getDuration() || 0
    const pct = Number(e.target.value)
    seekTo((pct / 100) * dur)
  }

  const skip = useCallback(
    (delta: number) => {
      const p = playerRef.current
      if (!p) return
      seekTo(p.getCurrentTime() + delta)
    },
    [seekTo]
  )

  const toggleMute = useCallback(() => {
    const p = playerRef.current
    if (!p) return
    if (p.isMuted()) {
      p.unMute()
      p.setVolume(volume || 50)
      setMuted(false)
    } else {
      p.mute()
      setMuted(true)
    }
  }, [volume])

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value)
    const p = playerRef.current
    if (!p) return
    p.setVolume(v)
    setVolumeState(v)
    if (v === 0) {
      p.mute()
      setMuted(true)
    } else {
      p.unMute()
      setMuted(false)
    }
  }

  const changeRate = (r: number) => {
    playerRef.current?.setPlaybackRate(r)
    setRate(r)
    setRateMenuOpen(false)
  }

  const toggleFullscreen = useCallback(() => {
    const el = hostRef.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else {
      el.requestFullscreen().catch(() => {})
    }
  }, [])

  const handleMouseMove = useCallback(() => {
    showControls()
    scheduleHide()
  }, [showControls, scheduleHide])

  // --- Global listeners ------------------------------------------------------
  useEffect(() => {
    const onFsChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    }
  }, [])

  // Keyboard shortcuts (bound to the page only while this player is mounted)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) return
      if (!playerRef.current) return
      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault()
          togglePlay()
          break
        case 'arrowright':
          e.preventDefault()
          skip(5)
          break
        case 'arrowleft':
          e.preventDefault()
          skip(-5)
          break
        case 'l':
          skip(10)
          break
        case 'j':
          skip(-10)
          break
        case 'm':
          toggleMute()
          break
        case 'f':
          toggleFullscreen()
          break
      }
      showControls()
      scheduleHide()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay, toggleMute, toggleFullscreen, skip, showControls, scheduleHide])

  // --- Derived ---------------------------------------------------------------
  const progressPct = duration > 0 ? Math.min((current / duration) * 100, 100) : 0

  return (
    <div
      ref={hostRef}
      className={cn(
        'group relative w-full aspect-video overflow-hidden bg-black select-none rounded-xl',
        className
      )}
      onContextMenu={(e) => e.preventDefault()}
      onMouseMove={handleMouseMove}
      onTouchStart={showControls}
      onMouseLeave={scheduleHide}
    >
      {/* YouTube iframe mount (never receives pointer events).
          NOTE: the IFrame API *replaces* [data-yt-mount] with the iframe,
          so styles target iframes on this persistent wrapper. */}
      <div className="absolute inset-0 pointer-events-none [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:pointer-events-none [&_iframe]:border-0">
        <div data-yt-mount />
      </div>

      {/* Transparent click-catcher: handles play/pause + blocks iframe events */}
      <button
        type="button"
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute inset-0 z-10 cursor-pointer"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
      />

      {/* Loading spinner */}
      {buffering && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <Loader2 className="w-10 h-10 text-amber-300 animate-spin" />
        </div>
      )}

      {/* Big play button before first start */}
      {!started && ready && !failed && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <div className="w-16 h-16 rounded-full bg-amber-400/90 flex items-center justify-center shadow-lg shadow-black/40">
            <Play className="w-7 h-7 text-black fill-black ml-1" />
          </div>
        </div>
      )}

      {/* Error state */}
      {failed && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-black/85 text-center px-6">
          <p className="text-sm font-medium text-red-400">This video is unavailable</p>
          <p className="text-xs text-muted-foreground">
            The video may have been removed, or the embed is restricted. Please contact the admin.
          </p>
        </div>
      )}

      {/* Members-only watermark (our branding, not YouTube's) */}
      <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-amber-300 text-[10px] font-semibold tracking-wide flex items-center gap-1 pointer-events-none">
        JOLLEY · MEMBERS ONLY
      </div>

      {/* Title bar overlay (covers YouTube's own title chrome) */}
      {title && (
        <div
          className={cn(
            'absolute top-0 inset-x-0 z-20 px-4 pt-3 pb-8 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none transition-opacity duration-300',
            controlsVisible || !playing ? 'opacity-100' : 'opacity-0'
          )}
        >
          <p className="text-sm font-medium text-white/90 truncate">{title}</p>
        </div>
      )}

      {/* Bottom gradient + custom control bar */}
      <div
        className={cn(
          'absolute bottom-0 inset-x-0 z-20 transition-all duration-300',
          controlsVisible || !playing ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        )}
        onMouseEnter={showControls}
      >
        <div className="px-4 pb-2 pt-8 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
          {/* Seek bar */}
          <div className="relative h-4 flex items-center group/seek">
            <div className="absolute inset-x-0 h-1 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full bg-white/25" style={{ width: `${bufferedPct}%` }} />
            </div>
            <div
              className="absolute h-1 rounded-full bg-amber-400 pointer-events-none"
              style={{ width: `${progressPct}%` }}
            />
            <input
              type="range"
              min={0}
              max={100}
              step={0.1}
              value={progressPct}
              onChange={handleSeek}
              aria-label="Seek"
              className="absolute inset-x-0 w-full h-4 opacity-0 cursor-pointer"
            />
            <div
              className="absolute w-3 h-3 rounded-full bg-amber-400 shadow pointer-events-none opacity-0 group-hover/seek:opacity-100 transition-opacity"
              style={{ left: `calc(${progressPct}% - 6px)` }}
            />
          </div>

          {/* Buttons row */}
          <div className="flex items-center gap-1.5 mt-1.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
              className="p-2 rounded-md text-white hover:bg-white/10 transition"
            >
              {playing ? <Pause className="w-4.5 h-4.5 fill-white" /> : <Play className="w-4.5 h-4.5 fill-white" />}
            </button>

            <button
              type="button"
              onClick={() => skip(-10)}
              aria-label="Back 10 seconds"
              className="p-2 rounded-md text-white hover:bg-white/10 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1 group/vol">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="p-2 rounded-md text-white hover:bg-white/10 transition"
              >
                {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={handleVolume}
                aria-label="Volume"
                className="w-0 group-hover/vol:w-16 focus:w-16 transition-all duration-200 h-1 accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Time */}
            <span className="text-[11px] text-white/80 font-mono px-1.5 tabular-nums">
              {formatTime(current)} / {formatTime(duration)}
            </span>

            <div className="flex-1" />

            {/* Playback speed */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRateMenuOpen((o) => !o)}
                aria-label="Playback speed"
                className={cn(
                  'flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium text-white hover:bg-white/10 transition',
                  rate !== 1 && 'text-amber-300'
                )}
              >
                <Gauge className="w-3.5 h-3.5" />
                {rate}×
              </button>
              {rateMenuOpen && (
                <div className="absolute bottom-full right-0 mb-2 rounded-lg bg-black/95 border border-white/10 py-1 min-w-[72px] shadow-xl">
                  {PLAYBACK_RATES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => changeRate(r)}
                      className={cn(
                        'w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 transition',
                        r === rate ? 'text-amber-300 font-semibold' : 'text-white/80'
                      )}
                    >
                      {r}×{r === 1 ? ' (normal)' : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="p-2 rounded-md text-white hover:bg-white/10 transition"
            >
              {fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Not ready placeholder */}
      {!ready && !failed && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 pointer-events-none">
          <Loader2 className="w-8 h-8 text-amber-300/70 animate-spin" />
        </div>
      )}
    </div>
  )
}
