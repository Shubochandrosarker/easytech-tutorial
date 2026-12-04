'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { toast } from 'sonner'
import { PlayCircle, LogIn, Loader2, Gift, Wrench, Sparkles } from 'lucide-react'
import { AuthCanvas } from '@/components/login/auth-canvas'
import { WordRise } from '@/components/login/word-rise'
import { JcField } from '@/components/login/jc-field'
import { cn } from '@/lib/utils'

function LoginForm({ onError }: { onError: () => void }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please enter your email and password.')
      return
    }
    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })
      if (result?.error) {
        onError()
        toast.error('Invalid email or password.')
        return
      }
      toast.success('Welcome back!')
      router.push(callbackUrl)
      router.refresh()
    } catch {
      onError()
      toast.error('Sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <JcField
        id="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />
      <JcField
        id="password"
        label="Password"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className={cn(
          'jc-btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold',
          loading && 'cursor-wait opacity-90',
        )}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}

const CHIPS = [
  { icon: Gift, label: 'Free resources', delay: '0.55s' },
  { icon: Wrench, label: 'Member tool pricing', delay: '0.7s' },
  { icon: Sparkles, label: 'Early access', delay: '0.85s' },
] as const

const ECOSYSTEM_LINKS = [
  { label: 'WPISTIC', href: 'https://wpistic.cloud' },
  { label: 'Insightistic', href: 'https://insightistic.com' },
  { label: 'Bridgistic', href: 'https://bridgistic.com' },
  { label: 'Memberistic', href: 'https://memberistic.com' },
] as const

function LoginBackdrop() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="jc-aurora absolute inset-0" />
      <AuthCanvas className="absolute inset-0 h-full w-full opacity-70" />
      <div className="jc-grain absolute inset-0 opacity-[0.05]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--jc-bg)] to-transparent" />
    </div>
  )
}

function LoginBody() {
  // Re-keying the card on each auth error retriggers the shake animation.
  const [shakeKey, setShakeKey] = useState(0)

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Free-during-launch badge */}
        <div className="mb-4 flex justify-center">
          <span
            className="jc-chip jc-float jc-anim-fade-up"
            style={{ animationDelay: '0.1s', color: 'var(--jc-ink)' }}
          >
            <Sparkles className="h-3 w-3" />
            Free during launch
          </span>
        </div>

        {/* Glass auth card — key retriggers jcShake on error */}
        <div
          key={shakeKey}
          className={cn('jc-card jc-anim-modal-in p-8', shakeKey > 0 && 'jc-shake')}
          style={{ animationDelay: '0.15s' }}
        >
          <div className="space-y-6">
            {/* Brand mark */}
            <div className="flex items-center justify-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--jc-line-strong)] bg-[var(--jc-accent-soft)]">
                <PlayCircle className="h-5 w-5 text-[var(--jc-accent-bright)]" />
              </div>
              <div className="leading-tight">
                <div className="jc-gradient-text text-lg font-bold tracking-tight">
                  JOLLEY COMMUNITY
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--jc-muted)' }}>
                  WPISTIC Ecosystem
                </div>
              </div>
            </div>

            <div className="text-center">
              <h1
                className="text-3xl font-semibold"
                style={{ fontFamily: 'var(--jc-font-serif)' }}
              >
                <WordRise text="Welcome back." baseDelay={350} />
              </h1>
              <p
                className="jc-anim-fade-up mt-1 text-sm"
                style={{ color: 'var(--jc-muted)', animationDelay: '0.75s' }}
              >
                Sign in to continue.
              </p>
            </div>

            <LoginForm onError={() => setShakeKey((k) => k + 1)} />

            <p className="text-center text-sm" style={{ color: 'var(--jc-muted)' }}>
              New here?{' '}
              <Link
                href="/register"
                className="font-medium transition-colors"
                style={{ color: 'var(--jc-accent-bright)' }}
              >
                Create a free account
              </Link>
            </p>
          </div>
        </div>

        {/* Demo access (kept from the original page) */}
        <div
          className="jc-glass jc-anim-fade-up mt-4 rounded-xl p-4 text-xs"
          style={{ color: 'var(--jc-muted)', animationDelay: '0.45s' }}
        >
          <p className="mb-1.5 text-sm font-medium" style={{ color: 'var(--jc-ink)' }}>
            Demo accounts
          </p>
          <p>
            Admin: <span className="font-mono" style={{ color: 'var(--jc-accent-bright)' }}>admin@jolley.tv / Admin@2026</span>
          </p>
          <p>
            Creator: <span className="font-mono" style={{ color: 'var(--jc-accent-bright)' }}>creator@jolley.tv / Creator@2026</span>
          </p>
          <p>
            Premium member: <span className="font-mono" style={{ color: 'var(--jc-accent-bright)' }}>rahul@jolley.tv / Member@2026</span>
          </p>
        </div>

        {/* Micro-feature chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {CHIPS.map(({ icon: Icon, label, delay }) => (
            <span
              key={label}
              className="jc-chip jc-anim-fade-up"
              style={{ animationDelay: delay }}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </span>
          ))}
        </div>

        {/* Ecosystem footer strip */}
        <div
          className="jc-anim-fade-up mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.18em]"
          style={{ color: 'var(--jc-faint)', animationDelay: '1s' }}
        >
          {ECOSYSTEM_LINKS.map((item, i) => (
            <span key={item.label} className="flex items-center gap-4">
              {i > 0 && <span aria-hidden="true">·</span>}
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--jc-accent-bright)]"
              >
                {item.label}
              </a>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-[var(--jc-bg)]">
      <LoginBackdrop />
      <Suspense
        fallback={
          <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center">
            <div className="jc-card p-6 text-sm" style={{ color: 'var(--jc-muted)' }}>
              Loading…
            </div>
          </div>
        }
      >
        <LoginBody />
      </Suspense>
    </div>
  )
}
