// Shared profile field limits + social-link helpers.
// Used by the /api/profile routes (server-side validation) and the profile
// editor / member pages (client-side limits + Json parsing), so both sides
// agree on the same rules in one place.

export const PROFILE_LIMITS = {
  image: 500, // avatar URL (Vercel Blob or https)
  coverImage: 500, // cover URL (Vercel Blob or https)
  headline: 80,
  bio: 500,
  location: 60,
  website: 200,
  socialUrl: 200,
} as const

export const SOCIAL_KEYS = ['twitter', 'github', 'linkedin', 'youtube'] as const
export type SocialKey = (typeof SOCIAL_KEYS)[number]

export type SocialLinks = Partial<Record<SocialKey, string>>

// http(s) only — matches the media-URL rule used by /api/posts
export function isSafeProfileUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

// Parse the Prisma `socials Json?` column into a plain string map.
// Accepts anything (Json cells are untyped at rest); returns only
// http(s) string values under known keys.
export function socialsFromJson(value: unknown): SocialLinks {
  const out: SocialLinks = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out
  const record = value as Record<string, unknown>
  for (const key of SOCIAL_KEYS) {
    const raw = record[key]
    if (typeof raw === 'string' && raw && isSafeProfileUrl(raw)) {
      out[key] = raw
    }
  }
  return out
}
