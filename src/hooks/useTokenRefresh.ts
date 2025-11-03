/**
 * Token Refresh Hook
 * Proactively refreshes tokens before expiration to prevent unexpected logouts
 */

import { useEffect, useRef } from 'react'

import { TokenManager } from '@/utils/tokenManager'
import { authService } from '@/services/AuthService'
import { isTokenExpired, getTokenExpiration } from '@/utils/serverRouteProtection'
import { useAppDispatch } from '@/store/hooks'
import { setAuth, clearAuth } from '@/store/slices/authSlice'
import { cookieUtils } from '@/utils/cookieUtils'

const TOKEN_REFRESH_BUFFER = 5 * 60 // Refresh token 5 minutes before expiration (in seconds)

export const useTokenRefresh = (skip: boolean = false) => {
  const dispatch = useAppDispatch()
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null)
  const skipRef = useRef(skip)
  const dispatchRef = useRef(dispatch)

  // Keep refs up to date
  useEffect(() => {
    skipRef.current = skip
    dispatchRef.current = dispatch
  }, [skip, dispatch])

  useEffect(() => {
    // Skip token refresh on public auth pages
    if (skip) {
      return
    }

    const refreshTokenIfNeeded = async () => {
      // Skip if on public auth page
      if (skipRef.current) {
        return
      }

      const accessToken = TokenManager.getAccessToken()
      const refreshToken = TokenManager.getRefreshToken()

      if (!accessToken || !refreshToken) {
        return
      }

      // Check if token is expired or about to expire
      const expirationTime = getTokenExpiration(accessToken)

      if (!expirationTime) {
        return
      }

      const currentTime = Math.floor(Date.now() / 1000)
      const timeUntilExpiration = expirationTime - currentTime

      // If token is expired or expires in less than 5 minutes, refresh it
      if (timeUntilExpiration < TOKEN_REFRESH_BUFFER) {
        console.log('Token expiring soon, refreshing...')

        try {
          const response = await authService.refreshToken(refreshToken)

          if (response.success && response.data) {
            // Update tokens
            TokenManager.setTokens({
              accessToken: response.data.access_token,
              refreshToken: response.data.refresh_token
            })

            // Update auth state if user data is available
            const userData = cookieUtils.getUserData()

            if (userData) {
              dispatchRef.current(
                setAuth({
                  user: userData,
                  token: response.data.access_token
                })
              )
            }

            console.log('Token refreshed successfully')
          } else {
            // Refresh failed, but don't logout immediately
            console.warn('Token refresh failed, but keeping session for retry')
          }
        } catch (error) {
          console.error('Error refreshing token:', error)

          // Check if refresh token is expired
          if (isTokenExpired(refreshToken)) {
            console.log('Refresh token expired, logging out')
            dispatchRef.current(clearAuth())
            TokenManager.clearTokens()
          }
        }
      }
    }

    // Initial check
    refreshTokenIfNeeded()

    // Clear any existing timer
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current)
    }

    // Schedule periodic checks (every minute)
    refreshTimerRef.current = setInterval(() => {
      refreshTokenIfNeeded()
    }, 60 * 1000)

    // Cleanup on unmount
    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
        refreshTimerRef.current = null
      }
    }
  }, [skip])
}

export default useTokenRefresh
