import { NextResponse } from 'next/server'
import { XMLParser } from 'fast-xml-parser'
import { db } from '@/lib/db'

const RSS_URL_KEY = 'podcast_rss_url'
const LAST_SYNC_KEY = 'podcast_last_synced'
const SYNC_INTERVAL_MS = 15 * 60 * 1000 // re-sync at most every 15 minutes

interface ParsedEpisode {
  guid: string
  title: string
  audioUrl: string
  spotifyUrl: string | null
  description: string | null
  imageUrl: string | null
  duration: number
  pubDate: Date
}

function parseDuration(raw: unknown): number {
  if (!raw) return 0
  const s = String(raw).trim()
  if (/^\d+$/.test(s)) return parseInt(s, 10)
  // H:MM:SS or MM:SS
  const parts = s.split(':').map((p) => parseInt(p, 10) || 0)
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return 0
}

function findSpotifyLink(enclosureUrl: string, itunesLink: unknown, value: string): string | null {
  // Spotify episode URLs look like https://open.spotify.com/episode/<id>
  const fromValue = value.match(/open\.spotify\.com\/(episode|show)\/[A-Za-z0-9]+/)
  if (fromValue) return fromValue[0]
  const fromLink = typeof itunesLink === 'string' ? itunesLink.match(/open\.spotify\.com\/(episode|show)\/[A-Za-z0-9]+/) : null
  if (fromLink) return fromLink[0]
  const fromEnclosure = enclosureUrl.match(/open\.spotify\.com\/(episode|show)\/[A-Za-z0-9]+/)
  return fromEnclosure ? fromEnclosure[0] : null
}

export async function fetchAndSyncEpisodes(rssUrl: string, maxItems = 50): Promise<number> {
  const res = await fetch(rssUrl, { cache: 'no-store' })
  if (!res.ok) throw new Error(`Failed to fetch RSS feed (HTTP ${res.status})`)
  const xml = await res.text()

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  })
  const doc = parser.parse(xml)
  const channel = doc?.rss?.channel
  if (!channel?.item) throw new Error('Invalid RSS feed: no channel items found')

  const itemsRaw = Array.isArray(channel.item) ? channel.item : [channel.item]
  const items = itemsRaw.slice(0, maxItems)

  const episodes: ParsedEpisode[] = []
  for (const item of items) {
    const guidRaw = item.guid
    const guid = typeof guidRaw === 'object' ? String(guidRaw['#text'] ?? guidRaw['@_isPermaLink'] ?? '') : String(guidRaw ?? '')
    const title = typeof item.title === 'string' ? item.title : ''
    const enclosure = item.enclosure?.['@_url'] || ''
    const itunesSummary = typeof item?.['itunes:summary'] === 'string' ? item['itunes:summary'] : null
    const description = (typeof item.description === 'string' ? item.description : null) || itunesSummary
    const pubDateRaw = item.pubDate || item?.['itunes:pubDate']
    const pubDate = pubDateRaw ? new Date(String(pubDateRaw)) : new Date()
    const imageUrl =
      item?.['itunes:image']?.['@_href'] ||
      channel?.image?.url ||
      channel?.['itunes:image']?.['@_href'] ||
      null

    // Some Spotify-hosted feeds use HTML players in the value/links
    const contentEncoded = typeof item?.['content:encoded'] === 'string' ? item['content:encoded'] : ''
    const spotifyUrl = findSpotifyLink(enclosure, item.link, contentEncoded)

    if (!guid || !title || !enclosure) continue

    episodes.push({
      guid,
      title,
      audioUrl: enclosure,
      spotifyUrl,
      description: description ? description.replace(/<[^>]*>/g, '').slice(0, 500) : null,
      imageUrl: typeof imageUrl === 'string' ? imageUrl : null,
      duration: parseDuration(item?.['itunes:duration']),
      pubDate: isNaN(pubDate.getTime()) ? new Date() : pubDate,
    })
  }

  for (const ep of episodes) {
    await db.episode.upsert({
      where: { guid: ep.guid },
      update: {
        title: ep.title,
        audioUrl: ep.audioUrl,
        spotifyUrl: ep.spotifyUrl,
        description: ep.description,
        imageUrl: ep.imageUrl,
        duration: ep.duration,
        pubDate: ep.pubDate,
      },
      create: ep,
    })
  }

  await db.setting.upsert({
    where: { key: LAST_SYNC_KEY },
    update: { value: new Date().toISOString() },
    create: { key: LAST_SYNC_KEY, value: new Date().toISOString() },
  })

  return episodes.length
}

// GET /api/episodes?sync=true&limit=30
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const forceSync = searchParams.get('sync') === 'true'
  const limit = Math.min(parseInt(searchParams.get('limit') || '30', 10), 100)

  const rssSetting = await db.setting.findUnique({ where: { key: RSS_URL_KEY } })
  const rssUrl = rssSetting?.value || process.env.PODCAST_RSS_URL || ''
  const lastSynced = await db.setting.findUnique({ where: { key: LAST_SYNC_KEY } })

  let syncStatus: 'synced' | 'skipped' | 'no-feed' | 'error' = 'no-feed'
  let syncError: string | null = null

  if (rssUrl) {
    const shouldSync =
      forceSync ||
      !lastSynced?.value ||
      Date.now() - new Date(lastSynced.value).getTime() > SYNC_INTERVAL_MS
    if (shouldSync) {
      try {
        const count = await fetchAndSyncEpisodes(rssUrl)
        syncStatus = 'synced'
        console.log(`[episodes] synced ${count} items from RSS`)
      } catch (e) {
        syncStatus = 'error'
        syncError = e instanceof Error ? e.message : 'Unknown sync error'
        console.error('[episodes] sync failed', e)
      }
    } else {
      syncStatus = 'skipped'
    }
  }

  const episodes = await db.episode.findMany({
    orderBy: { pubDate: 'desc' },
    take: limit,
  })

  return NextResponse.json({
    episodes,
    rssConfigured: Boolean(rssUrl),
    syncStatus,
    ...(syncError ? { syncError } : {}),
    lastSyncedAt: lastSynced?.value || null,
  })
}
