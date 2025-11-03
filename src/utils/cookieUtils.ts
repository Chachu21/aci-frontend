/**
 * Storage Utility - Stores data in both cookies (for server-side access) and localStorage (for client-side persistence)
 */

import Cookies from 'js-cookie'

// Cookie configuration
const COOKIE_CONFIG = {
  expires: 7, // 7 days
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/'
}

// Storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  REMEMBER_ME: 'remember_me',
  USER_DATA: 'user_data'
} as const

// Storage utility functions that use both cookies and localStorage
export const cookieUtils = {
  // Set item in both localStorage and cookies
  set: (key: string, value: string, options?: Cookies.CookieAttributes) => {
    try {
      // Store in localStorage (client-side persistence)
      localStorage.setItem(key, value)
    } catch (error) {
      console.error(`Error setting localStorage item ${key}:`, error)
    }

    try {
      // Store in cookies (for server-side middleware access)
      const config = { ...COOKIE_CONFIG, ...options }
      
      Cookies.set(key, value, config)
    } catch (error) {
      console.error(`Error setting cookie ${key}:`, error)
    }
  },

  // Get item - try localStorage first, then cookies
  get: (key: string): string | undefined => {
    try {
      // Try localStorage first
      const localValue = localStorage.getItem(key)

      if (localValue) {
        return localValue
      }
    } catch (error) {
      console.error(`Error getting localStorage item ${key}:`, error)
    }

    try {
      // Fallback to cookies
      return Cookies.get(key)
    } catch (error) {
      console.error(`Error getting cookie ${key}:`, error)

      return undefined
    }
  },

  // Remove item from both localStorage and cookies
  remove: (key: string, options?: Cookies.CookieAttributes) => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error(`Error removing localStorage item ${key}:`, error)
    }

    try {
      const config = { ...COOKIE_CONFIG, ...options }

      Cookies.remove(key, config)
    } catch (error) {
      console.error(`Error removing cookie ${key}:`, error)
    }
  },

  // Set access token in both localStorage and cookies
  setAccessToken: (token: string, rememberMe = false) => {
    const expires = rememberMe ? 7 : 1 // 7 days if remember me, 1 day otherwise

    cookieUtils.set(STORAGE_KEYS.ACCESS_TOKEN, token, { expires })
  },

  // Get access token
  getAccessToken: (): string | undefined => {
    return cookieUtils.get(STORAGE_KEYS.ACCESS_TOKEN)
  },

  // Set refresh token in both localStorage and cookies
  setRefreshToken: (token: string, rememberMe = false) => {
    const expires = rememberMe ? 30 : 7 // 30 days if remember me, 7 days otherwise

    cookieUtils.set(STORAGE_KEYS.REFRESH_TOKEN, token, { expires })
  },

  // Get refresh token
  getRefreshToken: (): string | undefined => {
    return cookieUtils.get(STORAGE_KEYS.REFRESH_TOKEN)
  },

  // Set remember me flag in both localStorage and cookies
  setRememberMe: (rememberMe: boolean) => {
    cookieUtils.set(STORAGE_KEYS.REMEMBER_ME, rememberMe.toString(), { expires: 365 })
  },

  // Get remember me flag
  getRememberMe: (): boolean => {
    const value = cookieUtils.get(STORAGE_KEYS.REMEMBER_ME)

    return value === 'true'
  },

  // Set user data in both localStorage and cookies
  setUserData: (userData: any, rememberMe = false) => {
    try {
      const jsonData = JSON.stringify(userData)
      const expires = rememberMe ? 7 : 1

      // Store in localStorage
      localStorage.setItem(STORAGE_KEYS.USER_DATA, jsonData)

      // Store in cookies
      const config = { ...COOKIE_CONFIG, expires }

      Cookies.set(STORAGE_KEYS.USER_DATA, jsonData, config)
    } catch (error) {
      console.error('Error setting user data:', error)
    }
  },

  // Get user data
  getUserData: (): any | null => {
    // Try localStorage first
    try {
      const localData = localStorage.getItem(STORAGE_KEYS.USER_DATA)

      if (localData) {
        try {
          return JSON.parse(localData)
        } catch (error) {
          console.error('Error parsing user data from localStorage:', error)
        }
      }
    } catch (error) {
      console.error('Error getting user data from localStorage:', error)
    }

    // Fallback to cookies
    try {
      const cookieData = Cookies.get(STORAGE_KEYS.USER_DATA)

      if (cookieData) {
        try {
          return JSON.parse(cookieData)
        } catch (error) {
          console.error('Error parsing user data from cookie:', error)
        }
      }
    } catch (error) {
      console.error('Error getting user data from cookie:', error)
    }

    return null
  },

  // Clear all auth data from both localStorage and cookies
  clearAuthCookies: () => {
    // Clear localStorage
    Object.values(STORAGE_KEYS).forEach(key => {
      try {
        localStorage.removeItem(key)
      } catch (error) {
        console.error(`Error clearing localStorage item ${key}:`, error)
      }
    })

    // Clear cookies
    Object.values(STORAGE_KEYS).forEach(key => {
      try {
        Cookies.remove(key, COOKIE_CONFIG)
      } catch (error) {
        console.error(`Error clearing cookie ${key}:`, error)
      }
    })
  },

  // Clear all items
  clearAllCookies: () => {
    cookieUtils.clearAuthCookies()
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!cookieUtils.getAccessToken()
  },

  // Get auth header
  getAuthHeader: (): string | null => {
    const token = cookieUtils.getAccessToken()

    return token ? `Bearer ${token}` : null
  }
}

export default cookieUtils
