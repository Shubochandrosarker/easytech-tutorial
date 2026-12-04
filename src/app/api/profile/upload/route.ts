import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { put } from '@vercel/blob'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

/*
 * Upload approach: server-side `put()` from this route handler.
 * The alternative (@vercel/blob/client `upload()` + `handleUpload()` token
 * flow) signs short-lived client upload URLs, but here the session guard,
 * the mime/size validation and the storage prefix all live in one place and
 * no token-URL can be replayed — simpler and more robust for profile
 * images. The ≤4 MB limit is enforced below; Vercel's serverless request
 * body limit (~4.5 MB) still leaves room for the multipart overhead.
 */

const MAX_BYTES = 4 * 1024 * 1024 // 4 MB
const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}
const KINDS = ['avatar', 'cover'] as const

// POST /api/profile/upload — multipart/form-data: file=<image>, kind=avatar|cover
// Returns { url } on success. Never crashes when storage is not configured:
// returns 503 { error: 'storage_not_configured' } instead.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const userId = session.user.id

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN
  // Vercel Blob when a token exists; otherwise fall back to DB-backed storage
  // (Media table + /api/media/[id]) so uploads work with zero extra setup.

  // Abuse guard: 20 uploads per member per 10 minutes
  if (!rateLimit(`upload:${userId}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: 'invalid_form' }, { status: 400 })
  }

  const file = form.get('file')
  const kind = form.get('kind')

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'invalid_file', message: 'No file provided.' }, { status: 400 })
  }
  if (typeof kind !== 'string' || !(KINDS as readonly string[]).includes(kind)) {
    return NextResponse.json(
      { error: 'invalid_kind', message: 'kind must be "avatar" or "cover".' },
      { status: 400 }
    )
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json(
      { error: 'invalid_type', message: 'Only image files are allowed.' },
      { status: 400 }
    )
  }
  if (!(file.type in EXT_BY_MIME)) {
    return NextResponse.json(
      { error: 'invalid_type', message: 'Use JPG, PNG, WebP, GIF or AVIF.' },
      { status: 400 }
    )
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'file_too_large', message: 'Maximum size is 4 MB.' },
      { status: 400 }
    )
  }

  const bytes = Buffer.from(await file.arrayBuffer())

  if (blobToken) {
    // Storage layout: profiles/<userId>/<kind>-<timestamp>.<ext>
    const ext = EXT_BY_MIME[file.type]
    const pathname = `profiles/${userId}/${kind}-${Date.now()}.${ext}`
    try {
      const blob = await put(pathname, bytes, {
        access: 'public',
        addRandomSuffix: false,
        contentType: file.type,
        token: blobToken,
      })
      return NextResponse.json({ url: blob.url, pathname: blob.pathname, storage: 'blob' })
    } catch {
      return NextResponse.json({ error: 'upload_failed' }, { status: 500 })
    }
  }

  // DB fallback: store base64 in the Media table, serve via /api/media/[id].
  try {
    const media = await db.media.create({
      data: {
        userId,
        kind,
        mime: file.type,
        size: bytes.byteLength,
        data: bytes.toString('base64'),
      },
    })
    return NextResponse.json({ url: `/api/media/${media.id}`, pathname: `media/${media.id}`, storage: 'db' })
  } catch {
    return NextResponse.json({ error: 'upload_failed' }, { status: 500 })
  }
}
