import { NextResponse } from 'next/server'
import { authOptions, isPremiumNow } from '@/lib/auth'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'

// GET /api/members — community member directory grouped by tier
export async function GET() {
  const session = await getServerSession(authOptions)

  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      image: true,
      role: true,
      bio: true,
      headline: true,
      createdAt: true,
      subscriptions: {
        where: { status: 'ACTIVE' },
        select: { plan: true, status: true, currentPeriodEnd: true },
      },
      _count: { select: { posts: true, comments: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  const members = users.map((u) => ({
    id: u.id,
    name: u.name,
    image: u.image,
    role: u.role,
    bio: u.bio,
    headline: u.headline,
    joinedAt: u.createdAt,
    plans: u.subscriptions.map((s) => s.plan),
    premium: isPremiumNow(u.subscriptions),
    postCount: u._count.posts,
    commentCount: u._count.comments,
  }))

  return NextResponse.json({
    members,
    stats: {
      total: members.length,
      premium: members.filter((m) => m.premium).length,
      free: members.filter((m) => !m.premium).length,
      creators: members.filter((m) => m.role === 'CREATOR' || m.role === 'ADMIN').length,
    },
    canManage: session?.user?.role === 'ADMIN',
  })
}
