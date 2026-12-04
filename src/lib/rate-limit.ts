// Simple in-memory sliding-window rate limiter.
// Suitable for a single-server deployment; swap for Upstash/Redis when the
// community scales to multiple serverless instances.

const buckets = new Map<string, number[]>()

// Periodically prune old entries so the map does not grow forever
let lastPrune = 0

function prune(now: number) {
  if (now - lastPrune < 60_000) return
  lastPrune = now
  for (const [key, timestamps] of buckets) {
    if (timestamps.length === 0 || now - timestamps[timestamps.length - 1] > 3_600_000) {
      buckets.delete(key)
    }
  }
}

/**
 * Returns true when the action is allowed, false when the caller exceeded
 * `limit` events within `windowMs`.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  prune(now)
  const timestamps = (buckets.get(key) || []).filter((t) => now - t < windowMs)
  if (timestamps.length >= limit) {
    buckets.set(key, timestamps)
    return false
  }
  timestamps.push(now)
  buckets.set(key, timestamps)
  return true
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}
