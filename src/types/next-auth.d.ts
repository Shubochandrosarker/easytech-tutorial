import type { DefaultSession } from 'next-auth'

// next-auth module augmentation — the JWT callback in src/lib/auth.ts puts
// id / role / premium / tier on the session; without this declaration every
// consumer reads them off the narrow DefaultSession user type.
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: string
      premium: boolean
      tier: string
    } & DefaultSession['user']
  }

  interface User {
    role?: string
    premium?: boolean
    tier?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    role?: string
    premium?: boolean
    tier?: string
  }
}
