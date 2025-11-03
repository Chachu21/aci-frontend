/**
 * NextAuth.js Type Declarations
 * Extends the default session and JWT types to include our custom properties
 */

import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id?: string
      email?: string | null
      name?: string | null
      image?: string | null
    }
    accessToken?: string
    provider?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    accessToken?: string
    provider?: string
    email?: string
    name?: string
  }
}

