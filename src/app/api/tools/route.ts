import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/tools — published tools in the WPISTIC ecosystem.
// Members see their discounted price; regular price is shown for comparison.
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to browse tools.' }, { status: 401 })
  }

  const tools = await db.tool.findMany({
    where: { isPublished: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  })

  return NextResponse.json(
    tools.map((t) => {
      const discountPct =
        t.regularPrice > 0
          ? Math.round(((t.regularPrice - t.memberPrice) / t.regularPrice) * 100)
          : 0
      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        tagline: t.tagline,
        description: t.description,
        category: t.category,
        icon: t.icon,
        imageUrl: t.imageUrl,
        regularPrice: t.regularPrice,
        memberPrice: t.memberPrice,
        discountPct,
        earlyAccess: t.earlyAccess,
        earlyAccessNote: t.earlyAccessNote,
        releaseDate: t.releaseDate,
        status: t.status,
      }
    })
  )
}
