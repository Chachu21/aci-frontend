/**
 * Simple API Client with Axios
 */

import axios, { type AxiosError } from 'axios'

import { TokenManager } from './tokenManager'
import { API_BASE_URL } from '../constant/api'
import { authService } from '../services/AuthService'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

// Track if we're currently refreshing the token
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (reason?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })

  failedQueue = []
}

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  config => {
    const authHeader = TokenManager.getAuthHeader()

    if (authHeader) {
      config.headers.Authorization = authHeader
    }

    return config
  },
  error => Promise.reject(error)
)

// Response interceptor for error handling and token refresh
apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const originalRequest = error.config

    // If not a 401 or no original request, reject
    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error)
    }

    // Skip interceptor for login, register, forgot-password, reset-password validation, and refresh-token endpoints
    // These endpoints handle their own 401 errors and shouldn't trigger automatic redirects
    const skipEndpoints = [
      '/auth/login',
      '/auth/register',
      '/auth/forgot-password',
      '/auth/validate-reset-token',
      '/auth/reset-password',
      '/auth/refresh'
    ]
    
    const shouldSkip = skipEndpoints.some(endpoint => originalRequest.url?.includes(endpoint))

    if (shouldSkip) {
      return Promise.reject(error)
    }

    // If we're already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      })
        .then(() => {
          const authHeader = TokenManager.getAuthHeader()

          if (authHeader) {
            originalRequest.headers.Authorization = authHeader
          }

          return apiClient(originalRequest)
        })
        .catch(err => Promise.reject(err))
    }

    // Start refreshing
    isRefreshing = true

    try {
      const refreshToken = TokenManager.getRefreshToken()

      if (!refreshToken) {
        // No refresh token available, only redirect if this is not a network error
        const isNetworkError = !error.response || error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK'

        if (!isNetworkError) {
          TokenManager.clearTokens()
          window.location.href = '/login'
        }

        return Promise.reject(error)
      }

      // Try to refresh the token
      const response = await authService.refreshToken(refreshToken)

      if (response.success) {
        // Update the auth header with the new token
        const authHeader = TokenManager.getAuthHeader()

        if (authHeader) {
          originalRequest.headers.Authorization = authHeader
        }

        // Process the queue and retry the original request
        processQueue(null)
        isRefreshing = false

        return apiClient(originalRequest)
      } else {
        // Refresh failed, only logout if it's an auth error, not network error
        const isNetworkError =
          response.message?.toLowerCase().includes('network') || response.message?.toLowerCase().includes('timeout')

        if (!isNetworkError) {
          TokenManager.clearTokens()
          window.location.href = '/login'
        }

        return Promise.reject(error)
      }
    } catch (refreshError) {
      // Check if it's a network error
      const isNetworkError =
        refreshError instanceof Error &&
        (refreshError.message?.toLowerCase().includes('network') ||
          refreshError.message?.toLowerCase().includes('timeout') ||
          refreshError.message?.toLowerCase().includes('econnaborted'))

      // Only logout on auth errors, not network errors
      if (!isNetworkError) {
        processQueue(refreshError as Error, null)
        isRefreshing = false
        TokenManager.clearTokens()
        window.location.href = '/login'
      } else {
        // Network error - don't logout, just reject
        isRefreshing = false
        processQueue(refreshError as Error, null)
      }

      return Promise.reject(refreshError)
    }
  }
)

export { apiClient }
export default apiClient
