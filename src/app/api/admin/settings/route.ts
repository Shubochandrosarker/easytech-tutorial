import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

const RSS_URL_KEY = 'podcast_rss_url'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== 'ADMIN') return null
  return session
}

// GET /api/admin/settings
export async function GET() {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const settings = await db.setting.findMany()
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  const episodeCount = await db.episode.count()

  return NextResponse.json({ settings: map, episodeCount })
}

// POST /api/admin/settings — update settings (currently: podcast RSS URL)
export async function POST(request: Request) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const body = await request.json()
  const { key, value } = body
  if (key !== RSS_URL_KEY) {
    return NextResponse.json({ error: 'Unknown setting key.' }, { status: 400 })
  }

  const url = (value || '').trim()
  if (url && !/^https?:\/\//.test(url)) {
    return NextResponse.json({ error: 'RSS URL must start with http:// or https://' }, { status: 400 })
  }

  if (!url) {
    await db.setting.deleteMany({ where: { key: RSS_URL_KEY } })
  } else {
    await db.setting.upsert({
      where: { key: RSS_URL_KEY },
      update: { value: url },
      create: { key: RSS_URL_KEY, value: url },
    })
  }

  return NextResponse.json({ ok: true, [RSS_URL_KEY]: url })
}
