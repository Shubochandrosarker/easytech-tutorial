import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// POST /api/orders/[id]/pay — settle a pending order.
//
// PAYMENT PROVIDER ABSTRACTION
// The built-in "demo" gateway settles instantly so the full checkout flow is
// testable end-to-end. To go live, integrate a real provider here:
//   Stripe  → create a PaymentIntent for `order.amount`, return its
//             client_secret to the front-end, and confirm via webhook
//             (GET /api/orders then reflects status from the webhook).
//   Paddle  → open the Paddle checkout overlay with the order id and let a
//             webhook flip the order to PAID.
// The order amount is always recomputed from the DB — it was fixed at
// creation time in POST /api/orders and can never be modified from here.

const ALLOWED_METHODS = ['demo_card', 'demo_wallet'] as const

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to complete your purchase.' }, { status: 401 })
  }

  let body: { method?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const method = typeof body.method === 'string' && (ALLOWED_METHODS as readonly string[]).includes(body.method)
    ? body.method
    : null
  if (!method) {
    return NextResponse.json({ error: 'Select a valid payment method.' }, { status: 400 })
  }

  const order = await db.order.findUnique({
    where: { id },
    include: {
      tool: { select: { id: true, name: true, earlyAccess: true, earlyAccessNote: true } },
    },
  })

  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
  }
  if (order.status === 'PAID') {
    return NextResponse.json({ error: 'This order is already paid.' }, { status: 400 })
  }
  if (order.status !== 'PENDING') {
    return NextResponse.json({ error: 'This order can no longer be paid.' }, { status: 400 })
  }

  // ── Demo gateway settles instantly ────────────────────────────────────────
  // A real integration would receive a webhook confirmation instead.
  const paid = await db.order.update({
    where: { id: order.id },
    data: {
      status: 'PAID',
      method,
      paidAt: new Date(),
    },
    include: {
      tool: { select: { id: true, name: true, slug: true, icon: true, earlyAccess: true, earlyAccessNote: true } },
    },
  })

  return NextResponse.json({
    ...paid,
    earlyAccessGranted: Boolean(paid.tool.earlyAccess),
  })
}
