// Ecosystem data layer for the Free Resources page.
//
// Source of truth: Project-Docs/community-v2-build/02-ecosystem-data.json
// (read-only survey of wordpressistic.com, verified 2026-12-04).
//
// Download flow fact from that survey: every anonymous download link on
// wordpressistic.com resolves to the /register/ flow (account is mandatory),
// and nonce URLs rotate per page render. So `downloadUrl` in the dataset
// stays an empty string until the zips are mirrored for the community app;
// while it is empty the UI links to the product page instead. A later step
// fills `downloadUrl` with stable mirrored-zip URLs and the cards upgrade to
// one-click downloads automatically — no component change needed.

import rawPlugins from '@/data/ecosystem-plugins.json'

export type ResourceKind = 'TIP' | 'GUIDE' | 'ARTICLE' | 'VIDEO'

export interface EcosystemPlugin {
  id: string
  name: string
  tagline: string
  category: string
  productUrl: string
  /** '' = zip not mirrored yet → UI falls back to the product page link. */
  downloadUrl: string
  badge: string
  accentColor: string
}

export interface RssFeedItem {
  title: string
  link: string
  /** ISO date string, or null when the feed date is missing/unparseable. */
  publishedAt: string | null
  excerpt: string
  categories: string[]
}

export interface EcosystemFeed {
  items: RssFeedItem[]
  /** False when the feed could not be fetched or parsed (empty state shown). */
  ok: boolean
}

export const WORDPRESSISTIC_FEED_URL = 'https://www.wordpressistic.com/feed/'
export const WORDPRESSISTIC_BLOG_URL = 'https://www.wordpressistic.com/blog/'

const FEED_REVALIDATE_SECONDS = 60 * 60 // 1 hour
const MAX_FEED_ITEMS = 12

/**
 * The 17 free WordPressistic products plus the official Insightistic
 * WordPress plugin entry, mirrored into the app as static data.
 */
export function getEcosystemPlugins(): EcosystemPlugin[] {
  return rawPlugins.filter(
    (plugin) =>
      typeof plugin?.id === 'string' && plugin.id.length > 0 &&
      typeof plugin?.name === 'string' && plugin.name.length > 0 &&
      typeof plugin?.productUrl === 'string' && plugin.productUrl.length > 0
  )
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function unwrapCdata(input: string): string {
  return input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  return match ? decodeXmlEntities(unwrapCdata(match[1])).trim() : ''
}

function toExcerpt(html: string): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= 180) return text
  return `${text.slice(0, 177).trimEnd()}…`
}

/**
 * Minimal RSS 2.0 parser (no XML dependency): regex over <item> blocks,
 * CDATA + entity handling, HTML stripped from the description excerpt.
 */
export function parseRssItems(xml: string, limit: number = MAX_FEED_ITEMS): RssFeedItem[] {
  const items: RssFeedItem[] = []
  const itemRe = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g
  let match: RegExpExecArray | null

  while ((match = itemRe.exec(xml)) !== null && items.length < limit) {
    const block = match[1]
    const title = extractTag(block, 'title')
    const link = extractTag(block, 'link')
    if (!title || !link) continue

    const description = extractTag(block, 'description') || extractTag(block, 'content:encoded')
    const pubDateRaw = extractTag(block, 'pubDate')
    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null

    const categories: string[] = []
    const categoryRe = /<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/g
    let categoryMatch: RegExpExecArray | null
    while ((categoryMatch = categoryRe.exec(block)) !== null) {
      const category = decodeXmlEntities(unwrapCdata(categoryMatch[1])).trim()
      if (category && !categories.includes(category)) categories.push(category)
    }

    items.push({
      title,
      link,
      publishedAt:
        parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null,
      excerpt: toExcerpt(description),
      categories,
    })
  }

  return items
}

/**
 * Fetches the WordPressistic blog feed server-side with a 1h revalidate
 * window. Never throws: on any failure it returns an empty item list so the
 * page renders its elegant empty state instead of erroring.
 */
export async function getWordPressisticFeed(): Promise<EcosystemFeed> {
  try {
    const res = await fetch(WORDPRESSISTIC_FEED_URL, {
      headers: {
        Accept: 'application/rss+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.7',
      },
      next: { revalidate: FEED_REVALIDATE_SECONDS },
    })
    if (!res.ok) return { items: [], ok: false }
    const xml = await res.text()
    return { items: parseRssItems(xml), ok: true }
  } catch {
    return { items: [], ok: false }
  }
}

/**
 * Editorial mapping from a blog item to the community resource buckets.
 * The site feed categories do not map 1:1 (see 02-ecosystem-data-sources.md),
 * so this is a conservative keyword rule over categories + title: explicit
 * video/guide words bucket accordingly, everything else lands in Articles.
 */
export function mapFeedItemToResourceType(item: RssFeedItem): ResourceKind {
  const haystack = `${item.categories.join(' ')} ${item.title}`.toLowerCase()
  if (/\bvideo\b/.test(haystack)) return 'VIDEO'
  if (/\bguide\b|\bhow[- ]to\b|\bplaybook\b/.test(haystack)) return 'GUIDE'
  if (/\bquick tips?\b|\btips\b/.test(haystack)) return 'TIP'
  return 'ARTICLE'
}
