/**
 * Authentication Hooks - Reusable authentication logic
 */

import { useCallback, useState } from 'react'

import { useRouter } from 'next/navigation'

import { useAppDispatch, useAppSelector } from '@/store/hooks'

import { useLoading } from '@/contexts/LoadingContext'

import { setAuth, clearAuth, setLoading, setError, clearError } from '@/store/slices/authSlice'

import { authService } from '@/services/AuthService'

import { TokenManager } from '@/utils/tokenManager'

import type { LoginCredentials } from '@/types/serviceTypes'

/**
 * Main authentication hook that provides all auth-related functionality
 */
export const useAuth = () => {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { showAuthLoading, hideAuthLoading } = useLoading()

  // Get state from store
  const user = useAppSelector(state => state.auth.user)
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated)
  const isLoading = useAppSelector(state => state.auth.loading)
  const error = useAppSelector(state => state.auth.error)

  // Local loading states for specific actions
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Login action
  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        setIsLoggingIn(true)
        showAuthLoading('login', 'Signing you in...')
        dispatch(setLoading(true))
        dispatch(clearError())

        const response = await authService.login(credentials)

        if (response.success && response.data) {
          dispatch(
            setAuth({
              user: response.data.user,
              token: response.data.access_token
            })
          )

          setTimeout(() => {
            hideAuthLoading()
            router.push('/dashboard')
          }, 1000)

          return { success: true, data: response.data }
        } else {
          dispatch(setError(response.message || 'Login failed'))
          hideAuthLoading()

          return { success: false, error: response.message || 'Login failed' }
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Login failed'

        dispatch(setError(errorMessage))
        hideAuthLoading()

        return { success: false, error: errorMessage }
      } finally {
        setIsLoggingIn(false)
        dispatch(setLoading(false))
      }
    },
    [dispatch, showAuthLoading, hideAuthLoading, router]
  )

  // Logout action
  const logout = useCallback(async () => {
    try {
      setIsLoggingOut(true)

      // Try to logout from API with access token (token is still in cookies at this point)
      try {
        await authService.logout()
      } catch (apiError) {
        // Even if API call fails, proceed with logout
        console.error('Logout API error:', apiError)
      }

      // Clear auth state and tokens after API call
      dispatch(clearAuth())
      TokenManager.clearTokens()

      // Redirect to login
      router.push('/login')

      return { success: true }
    } catch (error) {
      // Even if logout fails, redirect to login and clear everything
      dispatch(clearAuth())
      TokenManager.clearTokens()
      router.push('/login')

      return { success: false, error: error instanceof Error ? error.message : 'Logout failed' }
    } finally {
      setIsLoggingOut(false)
    }
  }, [dispatch, router])

  // Refresh token action
  const refreshToken = useCallback(
    async (refreshToken?: string) => {
      try {
        dispatch(setLoading(true))

        const token = refreshToken || TokenManager.getRefreshToken()
        const response = await authService.refreshToken(token || undefined)

        if (response.success && response.data) {
          dispatch(
            setAuth({
              user: response.data.user,
              token: response.data.access_token
            })
          )

          return { success: true, data: response.data }
        } else {
          dispatch(clearAuth())
          TokenManager.clearTokens()

          return { success: false, error: response.message || 'Token refresh failed' }
        }
      } catch (error) {
        dispatch(clearAuth())
        TokenManager.clearTokens()

        return { success: false, error: error instanceof Error ? error.message : 'Token refresh failed' }
      } finally {
        dispatch(setLoading(false))
      }
    },
    [dispatch]
  )

  // Forgot password action
  const forgotPasswordAction = useCallback(
    async (email: string) => {
      try {
        dispatch(setLoading(true))
        const response = await authService.forgotPassword(email)

        if (response.success) {
          return { success: true }
        } else {
          return { success: false, error: response.message }
        }
      } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : 'Failed to send reset instructions' }
      } finally {
        dispatch(setLoading(false))
      }
    },
    [dispatch]
  )

  const clearAuthError = useCallback(() => {
    dispatch(clearError())
  }, [dispatch])

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    error,

    // Actions
    login,
    logout,
    refreshToken,
    forgotPassword: forgotPasswordAction,
    clearError: clearAuthError
  }
}

/**
 * Hook for checking authentication status
 */
export const useAuthStatus = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated)
  const user = useAppSelector(state => state.auth.user)
  const isLoading = useAppSelector(state => state.auth.loading)

  return {
    isAuthenticated,
    user,
    isLoading,
    isLoggedIn: isAuthenticated && !!user
  }
}

/**
 * Hook for authentication loading states
 */
export const useAuthLoading = () => {
  const isLoading = useAppSelector(state => state.auth.loading)
  const error = useAppSelector(state => state.auth.error)

  return {
    isLoading,
    error,
    hasError: !!error
  }
}

/**
 * Hook for user profile information
 */
export const useUserProfile = () => {
  const user = useAppSelector(state => state.auth.user)
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated)

  return {
    user,
    isAuthenticated,
    hasProfile: !!user,
    userRole: user?.role,
    userName: user ? `${user.first_name} ${user.last_name}` : null,
    userEmail: user?.email
  }
}

export default useAuth
