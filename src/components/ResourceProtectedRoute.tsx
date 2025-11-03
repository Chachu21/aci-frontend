/**
 * Resource-Based Route Protection Component
 * Protects routes based on user's department resources
 */

'use client'

import { useEffect, useState } from 'react'

import { useRouter, usePathname } from 'next/navigation'

import { useAuth } from '@/hooks/useAuth'
import { useMenuPermissions } from '@/hooks/useMenuPermissions'
import { TokenManager } from '@/utils/tokenManager'

// import { getMenuResourceConfig } from '@/constants/menuResources'

import LoadingAnimation from './LoadingAnimation'

interface ResourceProtectedRouteProps {
  children: React.ReactNode
  requiredResource?: string
  redirectTo?: string
  fallback?: React.ReactNode
  allowAdmin?: boolean
}

/**
 * Component that protects routes based on resource permissions
 *
 * @param requiredResource - The resource path required to access this route (e.g., '/employees')
 * @param redirectTo - Where to redirect if user doesn't have permission (default: '/dashboard')
 * @param allowAdmin - If true, admins always have access (default: true)
 */
export function ResourceProtectedRoute({
  children,
  requiredResource,
  redirectTo = '/dashboard',
  fallback = <LoadingAnimation message='Checking permissions...' variant='dots' size={50} />,
  allowAdmin = true
}: ResourceProtectedRouteProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const { hasResource, isAdmin } = useMenuPermissions()
  const [isMounted, setIsMounted] = useState(false)

  // If no requiredResource is specified, try to get it from the current pathname
  const resource = requiredResource || pathname

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    // Don't redirect while auth is still loading
    if (authLoading) return

    // For protected routes, NEVER redirect if tokens exist
    // If tokens exist, auth restoration is in progress - wait for it
    const hasToken = TokenManager.getAccessToken()
    const hasRefreshToken = TokenManager.getRefreshToken()

    // If we have ANY token, wait for user data to load before checking permissions
    if (hasToken || hasRefreshToken) {
      // If user data isn't loaded yet, wait for it
      if (!user || !isAuthenticated) {
        console.log('[RESOURCE_PROTECTED_ROUTE] Tokens exist but user data not loaded, waiting...')
       
        return
      }
     
     
      console.log('[RESOURCE_PROTECTED_ROUTE] Tokens and user data exist, checking permissions...')
    }

    // Only proceed with redirect checks if no tokens exist
    const timeoutId = setTimeout(() => {
      // Double-check loading state - if still loading, don't redirect
      if (authLoading) {
        return
      }

      // Redirect to login if not authenticated and no tokens exist
      if (!isAuthenticated) {
        // Final check: verify we really don't have tokens (prevent redirect loops)
        const hasToken = TokenManager.getAccessToken()
        const hasRefreshToken = TokenManager.getRefreshToken()

        // Only redirect if BOTH tokens are missing
        if (!hasToken && !hasRefreshToken) {
          console.log('[RESOURCE_PROTECTED_ROUTE] No tokens found, redirecting to login')
          router.push('/login')
        }

        return
      }

      // User must be authenticated AND have user data to check permissions
      if (!user) {
        console.log('[RESOURCE_PROTECTED_ROUTE] Authenticated but user data not loaded, waiting...')
      
        return
      }

      // Check if user has access (only if authenticated and user data is loaded)
      const hasAccess = (allowAdmin && isAdmin()) || hasResource(resource)

      // Debug: Log detailed permission check info
      const allowedResources = user?.departments?.flatMap((dept: any) => dept.resources || []) || []
     
      console.log('[RESOURCE_PROTECTED_ROUTE] Permission check:', {
        resource,
        hasAccess,
        isAdmin: isAdmin(),
        hasResource: hasResource(resource),
        userRole: user?.role,
        userDepartments: user?.departments?.length || 0,
        userDepartmentsData: user?.departments?.map((d: any) => ({ id: d.id, name: d.name, resources: d.resources })) || [],
        allowedResources,
        resourceInAllowed: allowedResources.includes(resource)
      })

      if (!hasAccess) {
        console.log('[RESOURCE_PROTECTED_ROUTE] User does not have access to resource, redirecting to', redirectTo)
        router.push(redirectTo)
      }
    }, 1500) // Delay to ensure auth state is fully stable after refresh

    return () => clearTimeout(timeoutId)
  }, [isAuthenticated, authLoading, user, resource, hasResource, isAdmin, allowAdmin, redirectTo, router])

  // Show fallback while loading or not mounted (prevents hydration mismatch)
  if (!isMounted || authLoading) {
    return <>{fallback}</>
  }

  // Check if tokens exist - if they do, allow access while auth restores
  const hasToken = TokenManager.getAccessToken()
  const hasRefreshToken = TokenManager.getRefreshToken()

  if (hasToken || hasRefreshToken) {
    // If tokens exist but user data isn't loaded yet, wait for it
    if (!isAuthenticated || !user) {
      console.log('[RESOURCE_PROTECTED_ROUTE] Tokens exist but user data not loaded, waiting...')
     
      return <>{fallback}</>
    }
    
    // User data is loaded, check permissions
    const hasAccess = (allowAdmin && isAdmin()) || hasResource(resource)
    
    if (!hasAccess) {
      // Will redirect in useEffect
      return null
    }
    
    console.log('[RESOURCE_PROTECTED_ROUTE] Tokens exist and user has access, allowing')
   
    return <>{children}</>
  }

  // No tokens - check if authenticated (might be loading)
  if (!isAuthenticated || !user) {
    // Will redirect in useEffect if no tokens
    return null
  }

  // Check if user should have access (user data is available)
  const hasAccess = (allowAdmin && isAdmin()) || hasResource(resource)

  if (!hasAccess) {
    console.log('[RESOURCE_PROTECTED_ROUTE] User authenticated but no access to resource:', resource)
   
    return null // Will redirect in useEffect
  }

  return <>{children}</>
}

/**
 * HOC for protecting pages based on resources
 */
export function withResourceProtection<P extends object>(
  Component: React.ComponentType<P>,
  requiredResource?: string,
  redirectTo?: string
) {
  return function ResourceProtectedComponent(props: P) {
    return (
      <ResourceProtectedRoute requiredResource={requiredResource} redirectTo={redirectTo}>
        <Component {...props} />
      </ResourceProtectedRoute>
    )
  }
}

/**
 * Hook for checking resource access
 */
export function useResourceAccess(requiredResource?: string) {
  const pathname = usePathname()
  const { isAuthenticated, isLoading } = useAuth()
  const { hasResource, isAdmin } = useMenuPermissions()

  const resource = requiredResource || pathname

  const hasAccess = (() => {
    if (isLoading) return null // Still loading
    if (!isAuthenticated) return false

    // Admins have access to all resources
    if (isAdmin()) return true

    // Check if user has the required resource
    return hasResource(resource)
  })()

  return {
    hasAccess,
    isLoading,
    isAuthenticated,
    resource
  }
}

export default ResourceProtectedRoute
