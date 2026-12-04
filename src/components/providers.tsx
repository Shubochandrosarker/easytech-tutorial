'use client'

import { SessionProvider } from 'next-auth/react'
import { Toaster } from 'sonner'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: 'oklch(0.17 0.006 170)',
            border: '1px solid oklch(1 0 0 / 0.1)',
            color: 'oklch(0.96 0.005 170)',
          },
        }}
      />
    </SessionProvider>
  )
}
