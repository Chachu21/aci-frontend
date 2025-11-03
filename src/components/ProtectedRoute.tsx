/**
 * Client-side Route Protection HOC
 * Higher-order component for protecting routes on the client side
 */

'use client'

import React, { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import { useAuth } from '@/hooks/useAuth'
import { ROUTE_TYPES, type RouteType } from '@/utils/routeProtection'
import { TokenManager } from '@/utils/tokenManager'
import LoadingAnimation from './LoadingAnimation'

interface ProtectedRouteProps {
  children: React.ReactNode
  routeType?: RouteType
  redirectTo?: string
  fallback?: React.ReactNode
}

/**
 * Higher-order component for protecting routes
 */
export function ProtectedRoute({
  children,
  routeType = ROUTE_TYPES.PROTECTED,
  redirectTo = '/login',
  fallback = <LoadingAnimation message='Checking authentication...' variant='dots' size={50} />
}: ProtectedRouteProps) {
  const router = useRouter()
  const { isAuthenticated, user, isLoading } = useAuth()
  const [isMounted, setIsMounted] = useState(false)

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // First check: Do we have tokens? If yes, don't redirect even if not authenticated yet
  // useEffect(() => {
  //   const hasToken = TokenManager.getAccessToken()
  //   const hasRefreshToken = TokenManager.getRefreshToken()

  //   console.log('[PROTECTED_ROUTE] Token check:', {
  //     hasToken: !!hasToken,
  //     hasRefreshToken: !!hasRefreshToken,
  //     isAuthenticated,
  //     isLoading
  //   })
  // }, [isAuthenticated, isLoading])

  useEffect(() => {
    // Don't redirect while auth is still loading - this is critical!
    if (isLoading) {
      return
    }

    // For GUEST_ONLY routes, don't redirect if we're on the login page
    // This prevents redirects during failed login attempts
    if (routeType === ROUTE_TYPES.GUEST_ONLY && window.location.pathname === '/login') {
      return
    }

    // For protected routes, NEVER redirect if tokens exist
    // If tokens exist, auth restoration is in progress - wait for it
    if (routeType === ROUTE_TYPES.PROTECTED) {
      const hasToken = TokenManager.getAccessToken()
      const hasRefreshToken = TokenManager.getRefreshToken()

      // If we have ANY token, don't redirect - auth restoration is happening
      if (hasToken || hasRefreshToken) {
        // console.log('[PROTECTED_ROUTE] Tokens exist, skipping redirect - auth restoration in progress')

        return
      }
    }

    // Only proceed with redirect checks if no tokens exist
    const timeoutId = setTimeout(() => {
      // Double-check loading state - if still loading, don't redirect
      if (isLoading) {
        return
      }

      // Only redirect if definitely not authenticated after all checks
      switch (routeType) {
        case ROUTE_TYPES.PROTECTED:
          // Only redirect if definitely not authenticated AND no tokens exist
          if (!isAuthenticated) {
            // Final check: verify we really don't have tokens (prevent redirect loops)
            const hasToken = TokenManager.getAccessToken()
            const hasRefreshToken = TokenManager.getRefreshToken()

            // Only redirect if BOTH tokens are missing
            // If tokens exist, auth might still be restoring - don't redirect
            if (!hasToken && !hasRefreshToken) {
              // console.log('[PROTECTED_ROUTE] No tokens found, redirecting to login')
              router.push(redirectTo)
            } else {
              // console.log('[PROTECTED_ROUTE] Tokens exist but not authenticated, waiting for auth restoration')
            }
          }

          break

        case ROUTE_TYPES.ADMIN_ONLY:
          if (!isAuthenticated) {
            const hasToken = TokenManager.getAccessToken()

            if (!hasToken) {
              router.push('/login')
            }
          } else if (user?.role !== 'admin') {
            router.push('/not-authorized')
          }

          break

        case ROUTE_TYPES.GUEST_ONLY:
          if (isAuthenticated) {
            router.push('/dashboard')
          }

          break

        case ROUTE_TYPES.PUBLIC:
        default:
          // No protection needed
          break
      }
    }, 1500) // Increased delay to ensure auth state is fully stable after refresh

    return () => clearTimeout(timeoutId)
  }, [isAuthenticated, user, isLoading, routeType, redirectTo, router])

  // Show fallback while loading or not mounted (prevents hydration mismatch)
  if (!isMounted || isLoading) {
    return <>{fallback}</>
  }

  // Check if user should have access
  // IMPORTANT: For protected routes, also check if tokens exist
  // If tokens exist, auth restoration is happening - allow access temporarily
  const hasAccess = (() => {
    switch (routeType) {
      case ROUTE_TYPES.PROTECTED:
        // If authenticated, grant access
        if (isAuthenticated) {
          return true
        }

        // If not authenticated but tokens exist, allow access (auth restoring)
        const hasToken = TokenManager.getAccessToken()
        const hasRefreshToken = TokenManager.getRefreshToken()

        if (hasToken || hasRefreshToken) {
          // console.log('[PROTECTED_ROUTE] Tokens exist, allowing access while auth restores')

          return true
        }

        return false

      case ROUTE_TYPES.ADMIN_ONLY:
        return isAuthenticated && user?.role === 'admin'

      case ROUTE_TYPES.GUEST_ONLY:
        return !isAuthenticated

      case ROUTE_TYPES.PUBLIC:
      default:
        return true
    }
  })()

  if (!hasAccess) {
    return null // Will redirect in useEffect
  }

  return <>{children}</>
}

/**
 * HOC for protecting pages
 */
export function withRouteProtection<P extends object>(
  Component: React.ComponentType<P>,
  routeType: RouteType = ROUTE_TYPES.PROTECTED,
  redirectTo?: string
) {
  return function ProtectedComponent(props: P) {
    return (
      <ProtectedRoute routeType={routeType} redirectTo={redirectTo}>
        <Component {...props} />
      </ProtectedRoute>
    )
  }
}

/**
 * Hook for checking route access
 */
export function useRouteAccess(routeType: RouteType = ROUTE_TYPES.PROTECTED) {
  const { isAuthenticated, user, isLoading } = useAuth()

  const hasAccess = (() => {
    if (isLoading) return null // Still loading

    switch (routeType) {
      case ROUTE_TYPES.PROTECTED:
        return isAuthenticated
      case ROUTE_TYPES.ADMIN_ONLY:
        return isAuthenticated && user?.role === 'admin'
      case ROUTE_TYPES.GUEST_ONLY:
        return !isAuthenticated
      case ROUTE_TYPES.PUBLIC:
      default:
        return true
    }
  })()

  return {
    hasAccess,
    isLoading,
    isAuthenticated,
    user,
    userRole: user?.role
  }
}

export default ProtectedRoute
