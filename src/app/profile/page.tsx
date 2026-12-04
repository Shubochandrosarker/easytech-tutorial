import type { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions, isPremiumNow } from '@/lib/auth'
import { db } from '@/lib/db'
import { ProfileEditor } from '@/components/profile/profile-editor'
import { socialsFromJson } from '@/components/profile/profile-shared'

export const metadata: Metadata = {
  title: 'Your Profile — Jolley Community',
  description: 'Edit your Jolley Community member profile.',
}

// Session-guarded server page: the /profile prefix is intentionally NOT in
// the auth proxy list (src/proxy.ts is owned elsewhere), so the redirect to
// /login?callbackUrl=/profile happens here.
export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/profile')
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      coverImage: true,
      headline: true,
      bio: true,
      location: true,
      website: true,
      socials: true,
      role: true,
      subscriptions: { where: { status: 'ACTIVE' }, select: { status: true, currentPeriodEnd: true } },
    },
  })

  // Session exists but the row is gone (e.g. wiped DB) — send to login.
  if (!user) {
    redirect('/login?callbackUrl=/profile')
  }

  const tier = isPremiumNow(user.subscriptions) ? 'PREMIUM' : 'FREE'

  return (
    <ProfileEditor
      profile={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        coverImage: user.coverImage,
        headline: user.headline,
        bio: user.bio,
        location: user.location,
        website: user.website,
        socials: socialsFromJson(user.socials),
      }}
      tier={tier}
      role={user.role}
    />
  )
}
