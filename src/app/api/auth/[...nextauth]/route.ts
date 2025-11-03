/**
 * NextAuth.js API Route Handler
 * Handles all authentication requests (sign in, sign out, callbacks, etc.)
 */

import { handlers } from '@/lib/auth'

// Increase timeout for OAuth token exchanges
export const maxDuration = 60 // 60 seconds

export const { GET, POST } = handlers
