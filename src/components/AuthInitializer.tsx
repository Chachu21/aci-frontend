/**
 * Auth Initializer Component
 * Handles authentication state initialization on app startup
 */

'use client'

import { useEffect } from 'react'

import { usePathname, useRouter } from 'next/navigation'

import { useAppDispatch } from '@/store/hooks'
import { clearAuth, setLoading, setAuth } from '@/store/slices/authSlice'
import { TokenManager } from '@/utils/tokenManager'
import { isTokenValid } from '@/utils/serverRouteProtection'
import { authService } from '@/services/AuthService'
import { cookieUtils } from '@/utils/cookieUtils'
import { useTokenRefresh } from '@/hooks/useTokenRefresh'

interface AuthInitializerProps {
  children: React.ReactNode
}

const AuthInitializer: React.FC<AuthInitializerProps> = ({ children }) => {
  const dispatch = useAppDispatch()
  const pathname = usePathname()
  const router = useRouter()

  // Check if we're on a public auth page (login, forgot-password, reset-password)
  // Next.js pathname doesn't include query params, so '/reset-password' matches
  const publicAuthPages = ['/login', '/forgot-password', '/reset-password']
  const isPublicAuthPage = publicAuthPages.some(page => pathname === page || pathname.startsWith(page))

  // Always call the hook (React Rules of Hooks requirement)
  // The hook itself will check if we're on a public auth page and skip execution
  useTokenRefresh(isPublicAuthPage)

  // CRITICAL: Synchronous initialization for protected pages - restore immediately if tokens exist
  // This must happen BEFORE ProtectedRoute checks authentication to prevent redirect loops
  useEffect(() => {
    // For protected pages, try to restore auth synchronously first
    if (!isPublicAuthPage) {
      // Set loading immediately to prevent ProtectedRoute from redirecting
      dispatch(setLoading(true))

      // Get data from storage synchronously
      const accessToken = TokenManager.getAccessToken()
      const refreshToken = TokenManager.getRefreshToken()
      const userData = cookieUtils.getUserData()

      // console.log('[AUTH_INIT] Checking for tokens and userData:', {
      //   hasAccessToken: !!accessToken,
      //   hasRefreshToken: !!refreshToken,
      //   hasUserData: !!userData,
      //   pathname
      // })

      // If we have tokens and user data, restore immediately (synchronous)
      if (accessToken && refreshToken && userData) {
        // Check if token is valid (synchronous check)
        try {
          if (isTokenValid(accessToken)) {
            dispatch(
              setAuth({
                user: userData,
                token: accessToken
              })
            )

            // console.log('[AUTH_INIT] ✓ Auth state restored synchronously from storage')
            dispatch(setLoading(false))

            // Auth restored - async useEffect below will see tokens/userData exist and return early
            return
          } else {
            // console.log('[AUTH_INIT] Token expired, will attempt refresh in async init')
          }
        } catch (error) {
          console.log('[AUTH_INIT] Error validating token:', error)
        }
      } else {
        // console.log('[AUTH_INIT] Missing tokens or userData - will attempt async init')
      }

      // If we get here, either:
      // 1. No tokens/userData (will be handled by async useEffect)
      // 2. Token invalid/expired (will be handled by async useEffect - refresh token)
      // Loading state remains true until async initialization completes
    } else {
      // Public pages - don't set loading
      dispatch(setLoading(false))
    }
  }, [dispatch, isPublicAuthPage, pathname]) // Include pathname and isPublicAuthPage

  useEffect(() => {
    const initializeAuth = async () => {
      // On public auth pages, only check and restore auth state (for redirect), but don't initialize full auth flow
      if (isPublicAuthPage) {
        // Quick check: if user has valid tokens, restore auth state silently (for redirect purposes)
        const accessToken = TokenManager.getAccessToken()
        const refreshToken = TokenManager.getRefreshToken()

        if (accessToken && refreshToken) {
          if (isTokenValid(accessToken)) {
            // Token is valid, restore auth state from cookie
            let userData = cookieUtils.getUserData()

            if (!userData) {
              // Fetch user data from API if not in cookie
              try {
                const response = await authService.getCurrentUser()

                if (response.success && response.data) {
                  userData = response.data
                  cookieUtils.setUserData(userData, TokenManager.getRememberMe())
                }
              } catch (error) {
                console.error('Error fetching user data on public page:', error)
              }
            }

            if (userData) {
              dispatch(
                setAuth({
                  user: userData,
                  token: accessToken
                })
              )

              // console.log('Auth state restored on public page (for redirect)')

              // Only redirect if we're on login/forgot-password and not already redirected
              // Use setTimeout to avoid redirect loops and ensure state is stable
              if (pathname === '/login' || pathname === '/forgot-password') {
                setTimeout(() => {
                  // Double-check we're still on the same page before redirecting
                  if (window.location.pathname === pathname) {
                    router.push('/dashboard')
                  }
                }, 100)
              }
            }
          } else {
            // Token expired, try refresh once
            try {
              const refreshResponse = await authService.refreshToken(refreshToken)

              if (refreshResponse.success && refreshResponse.data) {
                let userData = cookieUtils.getUserData()

                if (!userData) {
                  // Fetch user data from API if not in cookie
                  try {
                    const response = await authService.getCurrentUser()

                    if (response.success && response.data) {
                      userData = response.data
                      cookieUtils.setUserData(userData, TokenManager.getRememberMe())
                    }
                  } catch (error) {
                    console.log('Error fetching user data after refresh on public page:', error)
                  }
                }

                if (userData) {
                  dispatch(
                    setAuth({
                      user: userData,
                      token: refreshResponse.data.access_token
                    })
                  )

                  // Only redirect if we're on login/forgot-password and not already redirected
                  // Use setTimeout to avoid redirect loops and ensure state is stable
                  if (pathname === '/login' || pathname === '/forgot-password') {
                    setTimeout(() => {
                      // Double-check we're still on the same page before redirecting
                      if (window.location.pathname === pathname) {
                        router.push('/dashboard')
                      }
                    }, 100)
                  }
                }
              }
            } catch (error) {
              // Refresh failed, stay on public page
              console.log('Token refresh failed on public page')
            }
          }
        }

        return
      }

      // Full auth initialization for protected pages (async - for API calls)
      // Note: Loading is already set to true in the previous useEffect for immediate restoration
      // This async function handles cases where synchronous restoration wasn't possible

      try {
        // Get tokens from storage
        const accessToken = TokenManager.getAccessToken()
        const refreshToken = TokenManager.getRefreshToken()

        // Quick check: if auth was already restored synchronously, skip this
        // (This prevents duplicate restoration and ensures we don't clear auth if it's already set)
        const currentUserData = cookieUtils.getUserData()

        if (accessToken && refreshToken && currentUserData && isTokenValid(accessToken)) {

          // Auth might already be restored by synchronous useEffect
          // Just ensure loading is false and return
          dispatch(setLoading(false))

          return
        }

        if (accessToken && refreshToken) {
          // Try to get user data from storage first (synchronous, fast)

          const userData = cookieUtils.getUserData()

          // Check if access token is still valid
          if (isTokenValid(accessToken)) {
            if (userData) {
              // Restore from storage (if not already done by sync useEffect)
              dispatch(
                setAuth({
                  user: userData,
                  token: accessToken
                })
              )

              // console.log('Auth state restored from storage (async)')
              dispatch(setLoading(false))

              return // Early return - auth restored, no need to continue
            } else {
              // Fetch user data from API if not in cookie
              try {
                const response = await authService.getCurrentUser()

                if (response.success && response.data) {
                  // Store in cookie for next time
                  cookieUtils.setUserData(response.data, TokenManager.getRememberMe())

                  // Restore auth state with user data
                  dispatch(
                    setAuth({
                      user: response.data,
                      token: accessToken
                    })
                  )

                  // console.log('Auth state restored from API')
                  dispatch(setLoading(false))

                  return // Early return - auth restored
                } else {
                  // Failed to fetch user data, clear auth
                  dispatch(clearAuth())
                  TokenManager.clearTokens()
                  dispatch(setLoading(false))
                }
              } catch (error) {
                console.error('Error fetching user data:', error)

                // Don't clear auth on network errors - keep tokens for retry
                // Only clear if it's an auth error
                const errorMessage = error instanceof Error ? error.message : String(error)

                if (errorMessage.includes('401') || errorMessage.includes('403')) {
                  dispatch(clearAuth())
                  TokenManager.clearTokens()
                }

                dispatch(setLoading(false))
              }
            }
          } else {
            // Token expired, try to refresh it before logging out
            // console.log('Access token expired, attempting refresh...')

            try {
              const refreshResponse = await authService.refreshToken(refreshToken)

              if (refreshResponse.success && refreshResponse.data) {
                // Token refreshed successfully, get user data

                 const refreshedUserData = cookieUtils.getUserData()

                if (refreshedUserData) {
                  dispatch(
                    setAuth({
                      user: refreshedUserData,
                      token: refreshResponse.data.access_token
                    })
                  )

                  // console.log('Token refreshed, auth state restored')
                  dispatch(setLoading(false))

                  return // Early return - auth restored after refresh
                } else {
                  // Fetch fresh user data
                  try {
                    const userResponse = await authService.getCurrentUser()

                    if (userResponse.success && userResponse.data) {
                      cookieUtils.setUserData(userResponse.data, TokenManager.getRememberMe())
                      dispatch(
                        setAuth({
                          user: userResponse.data,
                          token: refreshResponse.data.access_token
                        })
                      )

                      // console.log('Token refreshed, user data fetched')
                      dispatch(setLoading(false))

                      return // Early return - auth restored after refresh
                    } else {
                      dispatch(clearAuth())
                      TokenManager.clearTokens()
                      dispatch(setLoading(false))
                    }
                  } catch (error) {
                    console.error('Error fetching user data after refresh:', error)

                    // Don't clear auth on network errors - keep tokens for retry
                    const errorMessage = error instanceof Error ? error.message : String(error)

                    if (errorMessage.includes('401') || errorMessage.includes('403')) {
                      dispatch(clearAuth())
                      TokenManager.clearTokens()
                    }

                    dispatch(setLoading(false))
                  }
                }
              } else {
                // Refresh failed, only clear auth if it's definitely invalid
                // console.log('Token refresh failed, clearing auth')
                dispatch(clearAuth())
                TokenManager.clearTokens()
                dispatch(setLoading(false))
              }
            } catch (error) {
              console.error('Error refreshing token:', error)

              // Only clear auth if error suggests tokens are invalid
              // Network errors should not trigger logout
              const errorMessage = error instanceof Error ? error.message : String(error)

              if (errorMessage.includes('401') || errorMessage.includes('403') || errorMessage.includes('invalid')) {
               
                // console.log('Invalid tokens, clearing auth')
                dispatch(clearAuth())
                TokenManager.clearTokens()
              } else {
                // console.log('Network error during refresh, keeping tokens for retry')

                // Don't clear auth on network errors - keep existing state
              }
              
              dispatch(setLoading(false))
            }
          }
        } else {
          // No tokens found, clear auth
          dispatch(clearAuth())
          dispatch(setLoading(false))
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
        dispatch(clearAuth())
        TokenManager.clearTokens()
        dispatch(setLoading(false))
      }
    }

    initializeAuth()
  }, [dispatch, pathname, router])

  return <>{children}</>
}

export default AuthInitializer
