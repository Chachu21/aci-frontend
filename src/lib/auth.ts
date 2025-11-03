/**
 * NextAuth.js v5 Configuration
 * Using Auth.js with Google and Microsoft providers
 */

import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import AzureAD from 'next-auth/providers/azure-ad'

// Build providers array conditionally based on available credentials
const providers = []

// Add Google provider if credentials are available
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  // Remove quotes if present (handles .env files with quotes)
  const clientId = process.env.GOOGLE_CLIENT_ID.replace(/^["']|["']$/g, '')
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET.replace(/^["']|["']$/g, '')

  providers.push(
    Google({
      clientId,
      clientSecret,

      // Explicitly set well-known endpoint to avoid fetch failures
      wellKnown: 'https://accounts.google.com/.well-known/openid-configuration'
    })
  )
}

// Add Microsoft/Azure AD provider if credentials are available
const microsoftClientId = process.env.MICROSOFT_CLIENT_ID || process.env.AZURE_AD_CLIENT_ID
const microsoftClientSecret = process.env.MICROSOFT_CLIENT_SECRET || process.env.AZURE_AD_CLIENT_SECRET

if (microsoftClientId && microsoftClientSecret) {
  // Remove quotes if present
  const msClientId = microsoftClientId.replace(/^["']|["']$/g, '')
  const msClientSecret = microsoftClientSecret.replace(/^["']|["']$/g, '')

  const azureConfig: any = {
    clientId: msClientId,
    clientSecret: msClientSecret,

    // Disable profile fetch if ID token contains all needed info
    // This prevents timeout errors since we use ID token data (oid, email) directly
    authorization: {
      params: {
        scope: 'openid profile email User.Read'
      }
    },

    // Use ID token claims directly instead of fetching profile
    // This avoids timeout errors with Microsoft Graph API
    profile(profile: any) {
      return {
        id: profile.oid || profile.sub,
        name: profile.name || profile.displayName,
        email: profile.email || profile.preferred_username || profile.userPrincipalName,
        image: null
      }
    }
  }

  // Add tenantId if provided (optional for Azure AD)
  const tenantId = process.env.MICROSOFT_TENANT_ID || process.env.AZURE_AD_TENANT_ID

  if (tenantId) {
    azureConfig.tenantId = tenantId.replace(/^["']|["']$/g, '')
  }

  providers.push(AzureAD(azureConfig))
}

// Warn if no providers are configured
if (providers.length === 0) {
  console.warn(
    '[NextAuth] No OAuth providers configured. Please add GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET or MICROSOFT_CLIENT_ID/MICROSOFT_CLIENT_SECRET to your environment variables.'
  )
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: providers.length > 0 ? providers : [],
  trustHost: true, // Required for NextAuth v5 in development
  debug: process.env.NODE_ENV === 'development', // Enable debug in development
  // Explicitly set base URL if provided - helps with OAuth callback URL generation
  ...(process.env.NEXTAUTH_URL ? { baseURL: process.env.NEXTAUTH_URL } : {}),
  callbacks: {
    async signIn() {
      // Allow sign in - we'll handle the backend integration server-side
      return true
    },

    // Note: Removed redirect callback - using client-side immediate redirect instead
    // This prevents NextAuth fetch errors and ensures smoother flow
    async jwt({ token, account, profile, user }) {
      // Persist the OAuth access_token and provider user ID to the token right after signin
      if (account) {
        token.accessToken = account.access_token
        token.provider = account.provider

        // Extract provider user ID correctly:
        // - Google: providerAccountId is correct (matches Google API id)
        // - Microsoft: Use 'oid' from profile (matches Microsoft Graph API id), fallback to providerAccountId
        if (account.provider === 'azure-ad') {
          // Microsoft Graph API returns 'id' which corresponds to 'oid' claim in ID token
          // profile.oid is the object ID that matches what Microsoft Graph API returns
          token.id = (profile as any)?.oid || account.providerAccountId || user?.id
        } else {
          // Google: providerAccountId matches Google API user ID
          token.id = account.providerAccountId || user?.id
        }

        token.email = user?.email || profile?.email || (profile as any)?.mail || (profile as any)?.userPrincipalName
        token.name = user?.name || profile?.name || (profile as any)?.displayName
      }

      return token
    },
    async session({ session, token }) {
      // Send properties to the client
      // token.id contains the OAuth provider's user ID (Google ID or Microsoft ID)
      if (token && session.user) {
        session.user.id = token.id as string // This is the OAuth provider's user ID
        session.accessToken = token.accessToken as string
        session.provider = token.provider as string
      }

      return session
    }
  },
  pages: {
    signIn: '/login',
    error: '/login' // Error code passed in query string as ?error=
  },
  session: {
    strategy: 'jwt'
  },
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (() => {
      if (process.env.NODE_ENV !== 'production') {
        console.error(
          '[NextAuth] Missing AUTH_SECRET! Please add AUTH_SECRET to your .env file.\n' +
            'Generate one with: openssl rand -base64 32'
        )
      }

      return undefined
    })()
})
