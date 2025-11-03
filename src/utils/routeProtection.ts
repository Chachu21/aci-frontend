/**
 * Client-side Route Protection Utilities
 * Helper functions for route protection and authentication checks on the client side
 */

// Define route types
export const ROUTE_TYPES = {
  PUBLIC: 'public',
  PROTECTED: 'protected',
  ADMIN_ONLY: 'admin_only',
  GUEST_ONLY: 'guest_only'
} as const

export type RouteType = (typeof ROUTE_TYPES)[keyof typeof ROUTE_TYPES]

// Route configuration
export const ROUTE_CONFIG = {
  // Public routes accessible to everyone
  [ROUTE_TYPES.PUBLIC]: ['/login', '/register', '/forgot-password', '/reset-password', '/not-found', '/not-authorized'],

  // Protected routes requiring authentication
  [ROUTE_TYPES.PROTECTED]: ['/dashboard', '/about', '/profile', '/settings'],

  // Admin-only routes
  [ROUTE_TYPES.ADMIN_ONLY]: ['/admin', '/users', '/employees', '/settings/admin'],

  // Guest-only routes (redirect if authenticated)
  [ROUTE_TYPES.GUEST_ONLY]: ['/login', '/register']
} as const

/**
 * Check if a token is valid by parsing its payload
 */
export function isTokenValid(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const currentTime = Math.floor(Date.now() / 1000)

    return payload.exp > currentTime
  } catch (error) {
    return false
  }
}

/**
 * Check if current path is a protected route
 */
export function isProtectedRoute(pathname: string): boolean {
  return (
    ROUTE_CONFIG[ROUTE_TYPES.PROTECTED].some(route => pathname.startsWith(route)) ||
    ROUTE_CONFIG[ROUTE_TYPES.ADMIN_ONLY].some(route => pathname.startsWith(route))
  )
}

/**
 * Check if current path is a public route
 */
export function isPublicRoute(pathname: string): boolean {
  return ROUTE_CONFIG[ROUTE_TYPES.PUBLIC].some(route => pathname.startsWith(route))
}

/**
 * Check if current path is a guest-only route
 */
export function isGuestOnlyRoute(pathname: string): boolean {
  return ROUTE_CONFIG[ROUTE_TYPES.GUEST_ONLY].some(route => pathname.startsWith(route))
}

/**
 * Check if current path is an admin-only route
 */
export function isAdminOnlyRoute(pathname: string): boolean {
  return ROUTE_CONFIG[ROUTE_TYPES.ADMIN_ONLY].some(route => pathname.startsWith(route))
}
