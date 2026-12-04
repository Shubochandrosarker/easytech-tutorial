'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { TierBadge, RoleBadge } from './tier-badge'
import { toast } from 'sonner'
import {
  PlayCircle, MessagesSquare, GraduationCap, Gift, Podcast, Users, Crown, LayoutDashboard,
  Menu, X, LogOut, Settings2, Shield, Sparkles, Wallet, Wrench,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/community', label: 'Community', icon: MessagesSquare },
  { href: '/courses', label: 'Courses', icon: GraduationCap },
  { href: '/resources', label: 'Free Resources', icon: Gift },
  { href: '/tools', label: 'Tools', icon: Wrench },
  { href: '/podcasts', label: 'Podcasts', icon: Podcast },
  { href: '/members', label: 'Members', icon: Users },
  { href: '/membership', label: 'Membership', icon: Crown },
]

export function Navbar() {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAdmin = session?.user?.role === 'ADMIN'

  return (
    <header className="jc-nav-glass sticky top-0 z-50 border-b border-white/5 bg-card/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center gap-4">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-muted-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <PlayCircle className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="leading-tight hidden sm:block">
              <span className="font-bold tracking-tight">JOLLEY</span>
              <span className="text-emerald-400 font-bold"> COMMUNITY</span>
              <div className="text-[9px] uppercase tracking-widest text-muted-foreground">WPISTIC Ecosystem</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {NAV_LINKS.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'jc-nav-pill flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition',
                    active && 'jc-nav-pill-active',
                    active
                      ? 'text-emerald-300'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex-1" />

          {/* Right side */}
          {status === 'loading' ? (
            <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
          ) : session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 p-1 pr-2.5 rounded-full glass-card hover:bg-white/8 transition">
                  <Avatar className="w-7 h-7 border border-white/10">
                    <AvatarImage src={session.user.image || undefined} alt={session.user.name || ''} />
                    <AvatarFallback className="bg-emerald-500/20 text-emerald-300 text-xs">
                      {(session.user.name || 'U').slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left leading-tight">
                    <div className="text-xs font-medium">{session.user.name}</div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <TierBadge tier={session.user.tier} small />
                      {session.user.role !== 'USER' && <RoleBadge role={session.user.role} small />}
                    </div>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card border-white/10">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {session.user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/membership"><Crown className="w-4 h-4 mr-2" />Membership & Plans</Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/admin"><Shield className="w-4 h-4 mr-2" />Admin Panel</Link>
                  </DropdownMenuItem>
                )}
                {session.user.role !== 'USER' && !isAdmin && (
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/admin"><Settings2 className="w-4 h-4 mr-2" />Creator Studio</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="cursor-pointer text-red-400 focus:text-red-300"
                >
                  <LogOut className="w-4 h-4 mr-2" />Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="bg-emerald-500 text-black font-semibold hover:bg-emerald-400">
                <Link href="/register">Join Free</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="jc-nav-glass relative lg:hidden border-t border-white/5 bg-card px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm',
                  active ? 'bg-emerald-400/10 text-emerald-300' : 'text-muted-foreground hover:bg-white/5'
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  return (
    <footer className="jc-footer border-t border-white/5 mt-auto">
      <div className="mx-auto max-w-7xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>JOLLEY COMMUNITY — the private hub of the WPISTIC ecosystem</span>
        </div>
        <span>© 2026 WPISTIC. Premium members get more.</span>
      </div>
    </footer>
  )
}

export function SparklesHint() {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400/70">
      <Sparkles className="w-2.5 h-2.5" />
      <Wallet className="w-2.5 h-2.5 hidden" />
    </span>
  )
}
