import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'

// Route protection: every page below requires a signed-in member session.
// The landing page, login and register stay public.
// API routes additionally enforce getServerSession() server-side.

const PROTECTED_PREFIXES = [
  '/community',
  '/courses',
  '/resources',
  '/podcasts',
  '/members',
  '/membership',
  '/admin',
  '/tools',
]

export async function proxy(request: Request) {
  const { pathname } = new URL(request.url)

  const needsAuth = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  )
  if (!needsAuth) return NextResponse.next()

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  if (token) return NextResponse.next()

  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('callbackUrl', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: [
    '/community/:path*',
    '/courses/:path*',
    '/resources/:path*',
    '/podcasts/:path*',
    '/members/:path*',
    '/membership/:path*',
    '/admin/:path*',
    '/tools/:path*',
  ],
}
