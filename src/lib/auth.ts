import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'

export function isPremiumNow(subs: { status: string; currentPeriodEnd: Date | null }[]): boolean {
  const now = new Date()
  return subs.some(
    (s) =>
      s.status === 'ACTIVE' &&
      (!s.currentPeriodEnd || new Date(s.currentPeriodEnd) > now)
  )
}

export async function getUserMembership(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { subscriptions: true },
  })
  if (!user) return null
  const premium = isPremiumNow(user.subscriptions)
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    tier: premium ? 'PREMIUM' : 'FREE',
    premium,
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const email = credentials.email.toLowerCase().trim()

        // Brute-force protection: max 8 attempts per email per 10 minutes
        if (!rateLimit(`login:${email}`, 8, 10 * 60 * 1000)) return null

        const user = await db.user.findUnique({
          where: { email },
          include: { subscriptions: true },
        })
        if (!user?.passwordHash) return null
        const valid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!valid) return null
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          premium: isPremiumNow(user.subscriptions),
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role?: string }).role || 'USER'
        token.premium = Boolean((user as { premium?: boolean }).premium)
      }
      // Refresh membership on session updates (e.g. after admin grants premium)
      if (trigger === 'update' || (!user && token.id)) {
        try {
          const membership = await getUserMembership(token.id as string)
          if (membership) {
            token.role = membership.role
            token.premium = membership.premium
          }
        } catch {
          // DB not reachable during build — keep token values
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = (token.role as string) || 'USER'
        session.user.premium = Boolean(token.premium)
        session.user.tier = session.user.premium ? 'PREMIUM' : 'FREE'
      }
      return session
    },
  },
}
