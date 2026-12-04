import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  PROFILE_LIMITS,
  SOCIAL_KEYS,
  isSafeProfileUrl,
  socialsFromJson,
  type SocialKey,
} from '@/components/profile/profile-shared'

// GET /api/profile — the signed-in member's own profile (editor seed data)
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      coverImage: true,
      headline: true,
      bio: true,
      location: true,
      website: true,
      socials: true,
      createdAt: true,
    },
  })

  if (!user) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  return NextResponse.json({ profile: { ...user, socials: socialsFromJson(user.socials) } })
}

// PATCH /api/profile — update the signed-in member's own profile fields.
// Only the whitelisted fields below are accepted; every field is optional
// (partial update). Empty strings clear a field (stored as null).
export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }
  const input = body as Record<string, unknown>

  const str = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

  const data: {
    image?: string | null
    coverImage?: string | null
    headline?: string | null
    bio?: string | null
    location?: string | null
    website?: string | null
    socials?: Record<string, string>
  } = {}

  // Image URLs must be http(s) (Vercel Blob URLs are https)
  if ('image' in input) {
    const image = str(input.image)
    if (image && (!isSafeProfileUrl(image) || image.length > PROFILE_LIMITS.image)) {
      return NextResponse.json({ error: 'invalid_image' }, { status: 400 })
    }
    data.image = image || null
  }
  if ('coverImage' in input) {
    const coverImage = str(input.coverImage)
    if (coverImage && (!isSafeProfileUrl(coverImage) || coverImage.length > PROFILE_LIMITS.coverImage)) {
      return NextResponse.json({ error: 'invalid_cover_image' }, { status: 400 })
    }
    data.coverImage = coverImage || null
  }
  if ('headline' in input) {
    const headline = str(input.headline)
    if (headline.length > PROFILE_LIMITS.headline) {
      return NextResponse.json({ error: 'headline_too_long', max: PROFILE_LIMITS.headline }, { status: 400 })
    }
    data.headline = headline || null
  }
  if ('bio' in input) {
    const bio = str(input.bio)
    if (bio.length > PROFILE_LIMITS.bio) {
      return NextResponse.json({ error: 'bio_too_long', max: PROFILE_LIMITS.bio }, { status: 400 })
    }
    data.bio = bio || null
  }
  if ('location' in input) {
    const location = str(input.location)
    if (location.length > PROFILE_LIMITS.location) {
      return NextResponse.json({ error: 'location_too_long', max: PROFILE_LIMITS.location }, { status: 400 })
    }
    data.location = location || null
  }
  if ('website' in input) {
    const website = str(input.website)
    if (website && (!isSafeProfileUrl(website) || website.length > PROFILE_LIMITS.website)) {
      return NextResponse.json({ error: 'invalid_website' }, { status: 400 })
    }
    data.website = website || null
  }
  if ('socials' in input) {
    const raw = input.socials
    if (raw !== null && (typeof raw !== 'object' || Array.isArray(raw))) {
      return NextResponse.json({ error: 'invalid_socials' }, { status: 400 })
    }
    const socials: Record<string, string> = {}
    if (raw) {
      const record = raw as Record<string, unknown>
      for (const key of SOCIAL_KEYS as readonly SocialKey[]) {
        const value = str(record[key])
        if (!value) continue // empty = unset
        if (!isSafeProfileUrl(value) || value.length > PROFILE_LIMITS.socialUrl) {
          return NextResponse.json({ error: 'invalid_socials', key }, { status: 400 })
        }
        socials[key] = value
      }
      // Unknown keys are dropped silently — never persisted
    }
    data.socials = socials
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'nothing_to_update' }, { status: 400 })
  }

  try {
    const user = await db.user.update({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        image: true,
        coverImage: true,
        headline: true,
        bio: true,
        location: true,
        website: true,
        socials: true,
      },
      data,
    })
    return NextResponse.json({ profile: { ...user, socials: socialsFromJson(user.socials) } })
  } catch {
    return NextResponse.json({ error: 'update_failed' }, { status: 500 })
  }
}
