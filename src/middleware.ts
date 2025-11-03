import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define protected routes
const PROTECTED_ROUTES = ['/dashboard', '/about', '/profile', '/settings', '/users', '/employees']

// Define public routes that don't require authentication
const PUBLIC_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password', '/not-found', '/not-authorized', '/auth/callback', '/api/auth']

// Note: API routes are protected by axios instance, not middleware

/**
 * Check if a token is valid by parsing its payload
 */
function isTokenValid(token: string): boolean {
  try {
    // Decode the JWT token (without verification for middleware)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const currentTime = Math.floor(Date.now() / 1000)

    // Check if token is expired
    return payload.exp > currentTime
  } catch (error) {
    console.error('Token validation error:', error)

    return false
  }
}

/**
 * Get token from request cookies
 * Tokens are stored in both localStorage and cookies, so middleware can access them
 */
function getTokenFromCookies(request: NextRequest): string | null {
  return request.cookies.get('access_token')?.value || null
}

/**
 * Check if the current path matches any of the protected routes
 */
function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(route => pathname.startsWith(route))
}

/**
 * Check if the current path matches any of the public routes
 */
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route))
}

/**
 * Create a response that clears auth cookies
 * Note: Client-side will also clear localStorage via TokenManager.clearTokens()
 */
// function createUnauthorizedResponse(request: NextRequest): NextResponse {

//   const response = NextResponse.redirect(new URL('/login', request.url))

//   // Clear all auth cookies (localStorage will be cleared by client-side)
//   response.cookies.delete('access_token')
//   response.cookies.delete('refresh_token')
//   response.cookies.delete('user_data')
//   response.cookies.delete('remember_me')

//   return response
// }

/**
 * Main middleware function
 * Tokens are stored in both localStorage and cookies, so middleware can check cookies
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = getTokenFromCookies(request)

  // Skip API routes - they are handled by axios instance
  if (pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Handle page routes
  if (isProtectedRoute(pathname)) {
    // For protected routes, always allow through to client-side
    // Client-side AuthInitializer will check localStorage/cookies and redirect if needed
    // This prevents server-side redirect loops when tokens exist in localStorage but not yet in cookies
    // or when cookies haven't been set properly
    return NextResponse.next()
  }

  // Handle public routes - redirect authenticated users away from login/register
  // BUT only if they're not coming from a failed login attempt
  if (isPublicRoute(pathname) && token && isTokenValid(token)) {
    // If user is already authenticated and trying to access login/register, redirect to home
    // BUT check if there's a login error parameter to avoid redirecting during failed login
    if (pathname === '/login' || pathname === '/register') {
      const url = new URL(request.url)
      const hasLoginError = url.searchParams.has('error') || url.searchParams.has('loginError')

      // Only redirect if there's no login error (to avoid redirecting during failed login)
      if (!hasLoginError) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }
  }

  // Handle root path redirect
  if (pathname === '/') {
    if (token && isTokenValid(token)) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    } else {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Allow all other requests to continue
  return NextResponse.next()
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)'
  ]
}
