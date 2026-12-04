import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== 'ADMIN') return null
  return session
}

// GET /api/admin/members — full member management list
export async function GET() {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      subscriptions: {
        select: { id: true, plan: true, status: true, provider: true, currentPeriodEnd: true },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { posts: true, courses: true, resources: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(
    users.map((u) => ({
      ...u,
      premium:
        u.subscriptions.some(
          (s) => s.status === 'ACTIVE' && (!s.currentPeriodEnd || new Date(s.currentPeriodEnd) > new Date())
        ),
    }))
  )
}

// POST /api/admin/members — grant/revoke premium, change role
export async function POST(request: Request) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const body = await request.json()
  const { userId, action, plan } = body
  if (!userId || !action) {
    return NextResponse.json({ error: 'userId and action are required.' }, { status: 400 })
  }

  const user = await db.user.findUnique({ where: { id: userId } })
  if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

  if (action === 'grant_premium') {
    await db.subscription.upsert({
      where: { id: `manual-${userId}` },
      update: { status: 'ACTIVE', currentPeriodEnd: null, plan: plan || 'WPISTIC Membership' },
      create: {
        id: `manual-${userId}`,
        userId,
        plan: plan || 'WPISTIC Membership',
        status: 'ACTIVE',
        provider: 'manual',
        currentPeriodEnd: null, // null = no expiry until revoked
      },
    })
  } else if (action === 'revoke_premium') {
    await db.subscription.updateMany({
      where: { userId, provider: 'manual' },
      data: { status: 'CANCELLED' },
    })
    // Also expire any other active subscriptions (admin override)
    await db.subscription.updateMany({
      where: { userId, status: 'ACTIVE' },
      data: { status: 'CANCELLED' },
    })
  } else if (action === 'set_role') {
    if (!['USER', 'CREATOR', 'ADMIN'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid role.' }, { status: 400 })
    }
    if (userId === session.user.id && plan !== 'ADMIN') {
      return NextResponse.json({ error: 'You cannot demote yourself.' }, { status: 400 })
    }
    await db.user.update({ where: { id: userId }, data: { role: plan } })
  } else {
    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 })
  }

  const updated = await db.user.findUnique({
    where: { id: userId },
    include: { subscriptions: true },
  })

  return NextResponse.json({
    ok: true,
    user: {
      id: updated?.id,
      role: updated?.role,
      premium:
        updated?.subscriptions.some(
          (s) => s.status === 'ACTIVE' && (!s.currentPeriodEnd || new Date(s.currentPeriodEnd) > new Date())
        ) || false,
    },
  })
}
