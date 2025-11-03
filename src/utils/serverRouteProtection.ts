/**
 * Server-side Route Protection Utilities
 * Helper functions for route protection and authentication checks on the server side
 */

import { ROUTE_TYPES, type RouteType } from './routeProtection'

/**
 * Check if a token is valid by parsing its payload
 */
export function isTokenValid(token: string): boolean {
  try {
    if (!token || typeof token !== 'string') {
      return false
    }

    // Split token into parts
    const parts = token.split('.')

    if (parts.length !== 3) {
      return false
    }

    // Decode payload
    const payload = JSON.parse(atob(parts[1]))
    const currentTime = Math.floor(Date.now() / 1000)

    // Check if token has expiration and is not expired
    return payload.exp && payload.exp > currentTime
  } catch (error) {
    console.error('Token validation error:', error)

    return false
  }
}

/**
 * Check if a token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    if (!token || typeof token !== 'string') {
      return true
    }

    const parts = token.split('.')

    if (parts.length !== 3) {
      return true
    }

    const payload = JSON.parse(atob(parts[1]))
    const currentTime = Math.floor(Date.now() / 1000)

    return payload.exp && payload.exp <= currentTime
  } catch (error) {
    console.error('Token expiration check error:', error)

    return true
  }
}

/**
 * Get token expiration time
 */
export function getTokenExpiration(token: string): number | null {
  try {
    if (!token || typeof token !== 'string') {
      return null
    }

    const parts = token.split('.')

    if (parts.length !== 3) {
      return null
    }

    const payload = JSON.parse(atob(parts[1]))

    return payload.exp || null
  } catch (error) {
    console.error('Get token expiration error:', error)

    return null
  }
}

/**
 * Protect a route on server-side
 * Note: This is a simplified version that doesn't access cookies directly
 * Use middleware for comprehensive server-side protection
 */
export function protectRoute(routeType: RouteType = ROUTE_TYPES.PROTECTED): void {
  // This function is mainly for documentation and type safety
  // Actual protection is handled by middleware
  switch (routeType) {
    case ROUTE_TYPES.PROTECTED:
    case ROUTE_TYPES.ADMIN_ONLY:
      // Middleware will handle the actual protection
      break

    case ROUTE_TYPES.GUEST_ONLY:
      // Middleware will handle redirecting authenticated users
      break

    case ROUTE_TYPES.PUBLIC:
    default:
      // No protection needed
      break
  }
}

/**
 * Get redirect URL for authenticated users
 */
export function getAuthenticatedRedirect(): string {
  // Default redirect based on route type
  return '/dashboard'
}
