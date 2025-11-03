/**
 * Token Management Utility
 * Handles storage and retrieval of authentication tokens
 * Stores in both localStorage (client-side) and cookies (server-side access)
 */

import { cookieUtils } from './cookieUtils'

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export class TokenManager {
  /**
   * Store tokens in both localStorage and cookies
   */
  static setTokens(tokens: TokenPair, rememberMe = false): void {
    cookieUtils.setAccessToken(tokens.accessToken, rememberMe)
    cookieUtils.setRefreshToken(tokens.refreshToken, rememberMe)
    cookieUtils.setRememberMe(rememberMe)
  }

  /**
   * Get access token from localStorage or cookies
   */
  static getAccessToken(): string | null {
    return cookieUtils.getAccessToken() || null
  }

  /**
   * Get refresh token from localStorage or cookies
   */
  static getRefreshToken(): string | null {
    return cookieUtils.getRefreshToken() || null
  }

  /**
   * Get both tokens
   */
  static getTokens(): TokenPair | null {
    const accessToken = this.getAccessToken()
    const refreshToken = this.getRefreshToken()

    if (accessToken && refreshToken) {
      return { accessToken, refreshToken }
    }

    return null
  }

  /**
   * Update only the access token
   */
  static updateAccessToken(accessToken: string): void {
    const rememberMe = cookieUtils.getRememberMe()
    
    cookieUtils.setAccessToken(accessToken, rememberMe)
  }

  /**
   * Clear all tokens from both localStorage and cookies
   */
  static clearTokens(): void {
    cookieUtils.clearAuthCookies()
  }

  /**
   * Check if user is authenticated (has tokens)
   */
  static isAuthenticated(): boolean {
    return cookieUtils.isAuthenticated()
  }

  /**
   * Get authorization header value
   */
  static getAuthHeader(): string | null {
    return cookieUtils.getAuthHeader()
  }

  /**
   * Get remember me preference
   */
  static getRememberMe(): boolean {
    return cookieUtils.getRememberMe()
  }

  /**
   * Set remember me preference
   */
  static setRememberMe(rememberMe: boolean): void {
    cookieUtils.setRememberMe(rememberMe)
  }
}

export default TokenManager
