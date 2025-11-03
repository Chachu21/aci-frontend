/**
 * Auth Service - Uses BaseService factory with token management
 */

import { createService } from './BaseService'
import { TokenManager } from '../utils/tokenManager'
import { API_ENDPOINTS } from '../constant/api'
import type { AuthResponse, OAuthLoginRequest } from '@/types/serviceTypes'

const BASE_URL = '/api/auth'
const service = createService(BASE_URL)

export const authService = {
  // Login
  async login(credentials: { email: string; password: string }, rememberMe = false) {
    const response = await service.post<AuthResponse>(API_ENDPOINTS.LOGIN.replace(BASE_URL, ''), credentials)

    if (response.success && response.data) {
      TokenManager.setTokens(
        {
          accessToken: response.data.access_token,
          refreshToken: response.data.refresh_token
        },
        rememberMe
      )

      // Store user data in both localStorage and cookies for persistence
      const { cookieUtils } = await import('../utils/cookieUtils')

      cookieUtils.setUserData(response.data.user, rememberMe)
    }

    return response
  },

  // OAuth Login (Google/Microsoft)
  async oauthLogin(credentials: OAuthLoginRequest, rememberMe = false) {
    const response = await service.post<AuthResponse>(API_ENDPOINTS.OAUTH_LOGIN.replace(BASE_URL, ''), credentials)

    // Check if request was aborted
    if ((response as any)?.aborted) {
      return response
    }

    if (response.success && response.data) {
      TokenManager.setTokens(
        {
          accessToken: response.data.access_token,
          refreshToken: response.data.refresh_token
        },
        rememberMe
      )

      // Store user data in both localStorage and cookies for persistence
      const { cookieUtils } = await import('../utils/cookieUtils')

      cookieUtils.setUserData(response.data.user, rememberMe)
    }

    return response
  },

  // Logout
  async logout() {
    // Get the access token from cookies
    const accessToken = TokenManager.getAccessToken()

    if (!accessToken) {
      // No token available, still return success
      return { success: true, message: 'Logout successful', data: undefined }
    }

    // Call logout API with access token in request body
    return await service.post(API_ENDPOINTS.LOGOUT.replace(BASE_URL, ''), {
      access_token: accessToken
    })
  },

  // Refresh token
  async refreshToken(refreshToken?: string) {
    const token = refreshToken || TokenManager.getRefreshToken()

    const response = await service.post<AuthResponse>(API_ENDPOINTS.REFRESH_TOKEN.replace(BASE_URL, ''), {
      refresh_token: token
    })

    if (response.success && response.data) {
      TokenManager.setTokens({
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token
      })
    }

    return response
  },

  // Get current user
  async getCurrentUser() {
    return await service.get(API_ENDPOINTS.GET_CURRENT_USER.replace(BASE_URL, ''))
  },

  // Forgot password
  async forgotPassword(email: string) {
    return await service.post(API_ENDPOINTS.FORGOT_PASSWORD.replace(BASE_URL, ''), { email })
  },

  // Validate reset token
  async validateResetToken(token: string) {
    return await service.get(
      `${API_ENDPOINTS.VALIDATE_RESET_TOKEN.replace(BASE_URL, '')}?token=${encodeURIComponent(token)}`
    )
  },

  // Reset password with token (returns auth response for auto-login)
  async resetPassword(token: string, newPassword: string) {
    const response = await service.post<AuthResponse>(API_ENDPOINTS.RESET_PASSWORD.replace(BASE_URL, ''), {
      token,
      new_password: newPassword
    })

    // If successful, save tokens and user data (like login)
    if (response.success && response.data) {
      TokenManager.setTokens(
        {
          accessToken: response.data.access_token,
          refreshToken: response.data.refresh_token
        },
        false // Don't remember me for password reset
      )

      // Store user data in cookie for persistence
      const { cookieUtils } = await import('../utils/cookieUtils')

      cookieUtils.setUserData(response.data.user, false)
    }

    return response
  }
}

export default authService
