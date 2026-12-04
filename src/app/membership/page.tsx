'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { TierBadge } from '@/components/tier-badge'
import { toast } from 'sonner'
import {
  Crown, CheckCircle2, GraduationCap, MessagesSquare, Gift, Podcast, Zap, Headset, Sparkles,
} from 'lucide-react'

const INCLUDED = [
  { icon: GraduationCap, label: 'Every paid course & season' },
  { icon: MessagesSquare, label: 'Member-only posts & guides' },
  { icon: Gift, label: 'Premium resources library' },
  { icon: Podcast, label: 'Early podcast access & show notes' },
  { icon: Zap, label: 'Priority Q&A replies from the team' },
  { icon: Headset, label: 'Early access to beta plugins & tools' },
]

export default function MembershipPage() {
  const { data: session } = useSession()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-400/25 bg-amber-400/5 p-8 md:p-12 text-center">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 flex items-center justify-center mx-auto">
            <Crown className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Jolley <span className="text-amber-300">Premium</span> Membership
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Premium isn&apos;t a separate fee here — it&apos;s a benefit of the WPISTIC ecosystem.
            Subscribe to <span className="text-foreground font-medium">any</span> of our SaaS products,
            plugins or tools, and the entire community unlocks instantly.
          </p>
          {session ? (
            <div className="flex items-center justify-center gap-2 pt-2">
              <span className="text-sm text-muted-foreground">Your current tier:</span>
              <TierBadge tier={session.user.tier} />
            </div>
          ) : (
            <div className="flex justify-center gap-3 pt-2">
              <Button asChild className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
                <Link href="/register">Create a free account</Link>
              </Button>
              <Button asChild variant="outline" className="border-white/10 bg-white/5">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Launch-phase notice */}
      <section className="rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-6 text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-emerald-300 text-sm font-medium">
          <Sparkles className="w-4 h-4" /> Launch phase notice
        </div>
        <h2 className="text-xl font-semibold">Everything is free right now</h2>
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
          During the launch phase every course, guide and resource is open to all
          members — no upgrade needed. Premium tiers will activate automatically
          when we launch premium categories. What already works today:
          <span className="text-foreground font-medium"> member discounts and early access on every tool</span> —
          check the <Link href="/tools" className="text-emerald-300 underline underline-offset-4">Tools page</Link>.
        </p>
      </section>

      {/* How it works */}
      <section className="grid md:grid-cols-3 gap-4">
        {[
          {
            step: '1',
            title: 'Pick any WPISTIC product',
            desc: 'Choose the SaaS plan, plugin bundle or tools suite that fits your workflow — any active subscription qualifies.',
          },
          {
            step: '2',
            title: 'Your account upgrades automatically',
            desc: 'Our team (or the billing system) links your subscription to your community account. Your tier flips to PREMIUM.',
          },
          {
            step: '3',
            title: 'Everything unlocks',
            desc: 'All courses, member-only posts, premium resources and priority support — instantly, across the whole community.',
          },
        ].map((s) => (
          <div key={s.step} className="glass-card rounded-xl p-5 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-400/15 text-emerald-300 font-bold flex items-center justify-center text-sm">
              {s.step}
            </div>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </section>

      {/* What's included */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-center">What premium unlocks</h2>
        <div className="grid sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
          {INCLUDED.map((item) => (
            <div key={item.label} className="flex items-center gap-3 glass-card rounded-xl p-4">
              <div className="w-9 h-9 rounded-lg bg-amber-400/15 flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4 text-amber-300" />
              </div>
              <span className="text-sm font-medium">{item.label}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-auto shrink-0" />
            </div>
          ))}
        </div>
      </section>

      {/* Free vs premium */}
      <section className="max-w-3xl mx-auto">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-card rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Free</h3>
              <TierBadge tier="FREE" small />
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" /> Community Q&A and discussions</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" /> All free resources & tips</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" /> Free podcast episodes</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" /> Every course & lesson — free during launch</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" /> Member pricing + early access on all tools</li>
            </ul>
            {!session && (
              <Button asChild variant="outline" className="w-full border-white/10 bg-white/5">
                <Link href="/register">Join free</Link>
              </Button>
            )}
          </div>

          <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-6 space-y-3 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
            <div className="relative flex items-center justify-between">
              <h3 className="font-semibold text-amber-300">Premium</h3>
              <TierBadge tier="PREMIUM" small />
            </div>
            <ul className="relative space-y-2 text-sm">
              {INCLUDED.map((item) => (
                <li key={item.label} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{item.label}</span>
                </li>
              ))}
            </ul>
            {session && !session.user.premium && (
              <div className="relative text-xs text-muted-foreground glass-card rounded-lg p-3">
                Have an active subscription to any WPISTIC product? The team links it to your
                account — or contact support with your billing email.
              </div>
            )}
            {session?.user.premium && (
              <div className="relative text-sm text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> You have full premium access!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto space-y-3">
        <h2 className="text-xl font-semibold text-center mb-2">Questions</h2>
        {[
          {
            q: 'Is there a separate community fee?',
            a: 'No. Premium community access is bundled with every WPISTIC product subscription. If you pay for any of our SaaS products, plugins or tools, you are premium here.',
          },
          {
            q: 'What happens if my subscription ends?',
            a: 'Your tier returns to FREE. Your posts, comments and free-course progress stay. Premium lessons lock again, but you can re-subscribe anytime.',
          },
          {
            q: 'I subscribed but I am still FREE — what now?',
            a: 'An admin links subscriptions manually in the early days. Reach out via a community post tagged "Ecosystem" or contact support, and we will flip your tier right away.',
          },
          {
            q: 'Can I contribute content as a free member?',
            a: 'Yes! Ask questions, join discussions and share tips freely. Creators and admins publish courses, guides and premium resources.',
          },
        ].map((f) => (
          <details key={f.q} className="glass-card rounded-xl p-4 group">
            <summary className="text-sm font-medium cursor-pointer list-none flex items-center justify-between">
              {f.q}
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <p className="text-sm text-muted-foreground mt-3">{f.a}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
