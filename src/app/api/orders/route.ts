import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'

// GET /api/orders — the signed-in member's tool orders
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to view your orders.' }, { status: 401 })
  }

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    include: {
      tool: {
        select: {
          id: true,
          name: true,
          slug: true,
          icon: true,
          category: true,
          earlyAccess: true,
          earlyAccessNote: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return NextResponse.json(orders)
}

function generateReference(): string {
  // e.g. JL-7KQ2M8 — 6 chars from an unambiguous alphabet
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let ref = 'JL-'
  for (let i = 0; i < 6; i++) {
    ref += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return ref
}

// POST /api/orders — create a pending order for a tool.
// Prices and discounts are computed SERVER-SIDE from the Tool record; the
// client never sends monetary values.
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to purchase tools.' }, { status: 401 })
  }

  // Checkout abuse protection: max 10 orders per user per hour
  if (!rateLimit(`order:${session.user.id}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many checkout attempts. Please try again later.' }, { status: 429 })
  }

  let body: { toolId?: unknown; quantity?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const toolId = typeof body.toolId === 'string' ? body.toolId : null
  const quantity = Math.min(Math.max(Number(body.quantity) || 1, 1), 5)
  if (!toolId) {
    return NextResponse.json({ error: 'toolId is required.' }, { status: 400 })
  }

  const tool = await db.tool.findUnique({ where: { id: toolId } })
  if (!tool || !tool.isPublished) {
    return NextResponse.json({ error: 'Tool not found.' }, { status: 404 })
  }
  if (tool.status !== 'AVAILABLE') {
    return NextResponse.json({ error: 'This tool is not available for purchase yet.' }, { status: 400 })
  }

  // Member pricing — always the server-side Tool record, never client input
  const unitPrice = tool.memberPrice
  const amount = Math.round(unitPrice * quantity * 100) / 100
  const discount =
    Math.round((tool.regularPrice - tool.memberPrice) * quantity * 100) / 100

  // Generate a unique reference
  let reference = generateReference()
  for (let i = 0; i < 5; i++) {
    const exists = await db.order.findUnique({ where: { reference } })
    if (!exists) break
    reference = generateReference()
  }

  const order = await db.order.create({
    data: {
      reference,
      userId: session.user.id,
      toolId: tool.id,
      quantity,
      unitPrice,
      amount,
      discount,
      status: 'PENDING',
    },
    include: {
      tool: {
        select: {
          id: true,
          name: true,
          slug: true,
          icon: true,
          earlyAccess: true,
          earlyAccessNote: true,
        },
      },
    },
  })

  return NextResponse.json(order, { status: 201 })
}
