'use client'

/**
 * NextAuth Session Provider
 * Wraps the app with NextAuth's SessionProvider
 */
import type { ReactNode } from 'react'

import { SessionProvider as NextAuthSessionProvider } from 'next-auth/react'



interface SessionProviderProps {
  children: ReactNode
}

export function SessionProvider({ children }: SessionProviderProps) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>
}

