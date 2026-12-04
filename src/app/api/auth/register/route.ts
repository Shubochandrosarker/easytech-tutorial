import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { rateLimit, clientIp } from '@/lib/rate-limit'

const registerSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email().max(160),
  password: z.string().min(8).max(100),
})

export async function POST(request: Request) {
  try {
    // Max 5 registrations per IP per hour
    if (!rateLimit(`register:${clientIp(request)}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input. Name (2+ chars), valid email, and a password of at least 8 characters are required.' },
        { status: 400 }
      )
    }
    const { name, email, password } = parsed.data
    const normalized = email.toLowerCase().trim()

    const existing = await db.user.findUnique({ where: { email: normalized } })
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await db.user.create({
      data: { name: name.trim(), email: normalized, passwordHash, role: 'USER' },
      select: { id: true, name: true, email: true },
    })

    return NextResponse.json({ user }, { status: 201 })
  } catch (e) {
    console.error('Register error', e)
    return NextResponse.json({ error: 'Registration failed. Please try again.' }, { status: 500 })
  }
}
