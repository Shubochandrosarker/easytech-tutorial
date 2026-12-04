import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/media/[id] — serves a DB-stored profile image (Vercel Blob is the
// primary storage; this is the zero-setup fallback). 404-shaped JSON on a
// miss; long-lived immutable cache headers since rows are never mutated.
type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params

  const media = await db.media.findUnique({ where: { id }, select: { mime: true, data: true } })
  if (!media) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const bytes = Buffer.from(media.data, 'base64')
  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      'Content-Type': media.mime,
      'Content-Length': String(bytes.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
