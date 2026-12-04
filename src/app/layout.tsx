import type { Metadata } from 'next'
import { Geist, Geist_Mono, Inter, Fraunces } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Navbar, Footer } from '@/components/navbar'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const jcSans = Inter({
  variable: '--font-jc-sans',
  subsets: ['latin'],
})

const jcSerif = Fraunces({
  variable: '--font-jc-serif',
  subsets: ['latin'],
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  title: 'JOLLEY COMMUNITY — WPISTIC Ecosystem Hub',
  description:
    'The private community for the WPISTIC ecosystem. Courses, guides, community Q&A, podcast and early access to every tool — all in one place.',
  keywords: ['Jolley Community', 'WPISTIC', 'premium members', 'courses', 'podcast', 'SaaS'],
  authors: [{ name: 'WPISTIC' }],
  icons: { icon: '/logo.svg' },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${jcSans.variable} ${jcSerif.variable} antialiased bg-background text-foreground`}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
