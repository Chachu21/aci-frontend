'use client'

/**
 * OAuth Callback Page
 * Handles OAuth callback from NextAuth and integrates with our backend
 */

import { useEffect, useState, useRef } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import Snackbar from '@mui/material/Snackbar'

import Alert from '@mui/material/Alert'

import ThreeDotLoader from '@/components/ThreeDotLoader'

import { setAuth, setLoading } from '@/store/slices/authSlice'

import { authService } from '@/services/AuthService'

import { useAppDispatch } from '@/store/hooks'

import { TokenManager } from '@/utils/tokenManager'

export default function AuthCallbackPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const dispatch = useAppDispatch()

  const [isProcessing, setIsProcessing] = useState(true)
  const [isRedirecting, setIsRedirecting] = useState(false) // Track redirect state
  const [isSuccess, setIsSuccess] = useState(false) // Track success state to show toast
  const processedRef = useRef(false)
  const backendCallRef = useRef(false) // Track if we've already made a backend call

  const [toast, setToast] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Get NextAuth session - guards will prevent re-processing on status changes
  const { data: session, status: sessionStatus } = useSession({
    required: false
  })

  // Toast helper functions
  const showToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({
      open: true,
      message,
      severity
    })
  }

  const handleCloseToast = () => {
    setToast(prev => ({ ...prev, open: false }))
  }

  // Helper to create short, clean toast messages for errors
  const getShortErrorMessage = (errorMessage: string, provider?: string, email?: string): string => {
    const messageLower = errorMessage.toLowerCase()

    // Account not found
    if (messageLower.includes('no account found') || messageLower.includes('account not found')) {
      if (email) {
        return `No account found for ${email}. Please contact an administrator.`
      }

      return 'Account not found. Contact administrator.'
    }

    // Account not linked
    if (messageLower.includes('not linked') || messageLower.includes('not connected')) {
      if (email) {
        return `Account for ${email} is not linked. Contact administrator.`
      }

      return 'Account not linked. Contact administrator.'
    }

    // Account deactivated
    if (
      messageLower.includes('deactivated') ||
      messageLower.includes('inactive') ||
      messageLower.includes('disabled')
    ) {
      return 'Account deactivated. Contact administrator.'
    }

    // Timeout/Configuration
    if (
      messageLower.includes('configuration') ||
      messageLower.includes('timeout') ||
      messageLower.includes('connecttimeout')
    ) {
      return provider === 'Google' ? 'Google authentication timed out.' : 'Authentication timed out.'
    }

    // Network error
    if (messageLower.includes('network') || messageLower.includes('connection')) {
      return 'Connection error. Please try again.'
    }

    // Invalid token
    if (messageLower.includes('invalid') && messageLower.includes('token')) {
      return 'Invalid token. Please try again.'
    }

    // Generic error - take first sentence or truncate
    const firstSentence = errorMessage.split('.')[0]

    if (firstSentence.length <= 60) {
      return firstSentence
    }

    return errorMessage.substring(0, 60).trim() + '...'
  }

  useEffect(() => {
    // CRITICAL: Multiple guards to prevent infinite loops
    // Check these FIRST - if any are true, do NOT process
    if (processedRef.current) {
      return
    }

    if (isRedirecting) {
      return
    }

    const handleCallback = async () => {
      // Additional safety check inside async function
      if (processedRef.current || backendCallRef.current) {
        return
      }

      // Check for OAuth errors in URL (from NextAuth)
      const errorParam = searchParams.get('error')

      if (errorParam) {
        processedRef.current = true
        backendCallRef.current = true // Prevent any further backend calls

        // Try to detect provider from URL path or search params
        // NextAuth callback URLs are like /api/auth/callback/google or /api/auth/callback/azure-ad
        // But we're on /auth/callback, so check the referrer or session
        const currentUrl = window.location.href
        let detectedProvider = 'google' // Default to google since timeout is happening with Google

        // Check if URL contains provider info
        if (currentUrl.includes('azure') || currentUrl.includes('microsoft')) {
          detectedProvider = 'azure-ad'
        } else if (currentUrl.includes('google')) {
          detectedProvider = 'google'
        } else {
          // Fallback to session if available
          detectedProvider = (session?.provider as string) || 'google'
        }

        const providerName = detectedProvider === 'azure-ad' ? 'Microsoft' : 'Google'

        // Get short error message for display
        const userEmail = session?.user?.email || undefined
        const toastMessage = getShortErrorMessage(errorParam, providerName, userEmail)

        // Keep loading animation visible for a moment, then redirect to login with error
        setTimeout(() => {
          setIsProcessing(false)
          dispatch(setLoading(false))

          // Store error in sessionStorage as backup (in case URL params are lost)
          sessionStorage.setItem('oauth_error', toastMessage)

          // Redirect to login page with error parameters
          const errorParamEncoded = encodeURIComponent(toastMessage)

          router.push(`/login?oauth_error=${errorParamEncoded}`)
        }, 1000) // Show loading for 1 second before redirect

        return
      }

      // Wait for NextAuth session to stabilize
      // Give NextAuth time to complete the OAuth flow, especially for Microsoft
      if (sessionStatus === 'loading') {
        // Wait a bit longer for Microsoft to avoid premature redirects
        return
      }

      // If unauthenticated after loading, check if we should wait longer
      // Microsoft sometimes takes longer to establish session
      if (sessionStatus === 'unauthenticated') {
        // Wait a bit more in case session is still establishing
        const timeoutId = setTimeout(() => {
          if (sessionStatus === 'unauthenticated' && !session && !processedRef.current) {
            processedRef.current = true
            backendCallRef.current = true // Prevent any further backend calls
            const errorMessage = 'Authentication failed. Please try again.'

            // Keep loading animation visible for a moment, then redirect to login with error
            setTimeout(() => {
              setIsProcessing(false)
              dispatch(setLoading(false))

              // Store error in sessionStorage as backup (in case URL params are lost)
              sessionStorage.setItem('oauth_error', errorMessage)

              // Redirect to login page with error parameters
              const errorParamEncoded = encodeURIComponent(errorMessage)

              router.push(`/login?oauth_error=${errorParamEncoded}`)
            }, 1000) // Show loading for 1 second before redirect
          }
        }, 2000) // Give 2 seconds for session to establish

        return () => clearTimeout(timeoutId)
      }

      // Session is authenticated, now integrate with our backend
      // Ensure we have all required session data before proceeding
      if (
        sessionStatus === 'authenticated' &&
        session &&
        !processedRef.current &&
        !isRedirecting &&
        !backendCallRef.current
      ) {
        // Mark that we're about to make a backend call - prevents duplicate calls
        backendCallRef.current = true

        try {
          dispatch(setLoading(true))

          // Extract OAuth provider information from session
          const provider = (session.provider as string) || 'google'
          const accessToken = (session.accessToken as string) || ''
          const email = session.user?.email || ''
          const name = session.user?.name || ''
          const providerUserId = session.user?.id || ''

          // Check for required credentials
          // For Microsoft, profile data comes from ID token (oid, email) even if profile fetch times out
          if (!accessToken || !email || !providerUserId) {
            // Missing credentials - redirect to login with error
            processedRef.current = true
            backendCallRef.current = true // Prevent any further backend calls

            const errorMessage = 'Missing authentication credentials. Please try signing in again.'

            // Keep loading animation visible for a moment, then redirect to login with error
            setTimeout(() => {
              setIsProcessing(false)
              dispatch(setLoading(false))

              // Store error in sessionStorage as backup (in case URL params are lost)
              sessionStorage.setItem('oauth_error', errorMessage)

              // Redirect to login page with error parameters
              const errorParamEncoded = encodeURIComponent(errorMessage)

              router.push(`/login?oauth_error=${errorParamEncoded}`)
            }, 1000) // Show loading for 1 second before redirect

            return
          }

          // Prepare credentials for backend
          const oauthCredentials = {
            provider: (provider === 'azure-ad' ? 'microsoft' : 'google') as 'google' | 'microsoft',
            access_token: accessToken,
            email,
            name,
            provider_user_id: providerUserId
          }

          // Final check before making backend call - prevents race conditions
          if (processedRef.current) {
            return
          }

          // Mark that we're about to make a backend call - prevents duplicate calls
          // Set this RIGHT BEFORE the actual call, not earlier
          backendCallRef.current = true

          const backendResponse = await authService.oauthLogin(oauthCredentials as any)

          // Check if request was aborted (usually happens during redirect)
          if ((backendResponse as any)?.aborted) {
            const hasTokens = TokenManager.getAccessToken()

            if (hasTokens) {
              processedRef.current = true
              setIsRedirecting(true)
              setIsProcessing(false)
              dispatch(setLoading(false))
              window.location.replace('/dashboard')

              return
            }

            // No tokens - reload to retry
            window.location.reload()

            return
          }

          // Check success status explicitly - handle both success and failure cases
          if (backendResponse.success === true && backendResponse.data) {
            // ✅ SUCCESS: Mark as processed FIRST before any async operations
            processedRef.current = true
            setIsProcessing(false)
            setIsSuccess(true) // Set success state to show toast
            dispatch(setLoading(false))

            // Show success toast FIRST so user can see it
            showToast('Authentication successful! Redirecting...', 'success')

            // Store auth state synchronously before redirect
            // This ensures tokens are saved even if redirect aborts the request cleanup
            dispatch(
              setAuth({
                user: backendResponse.data.user,
                token: backendResponse.data.access_token
              })
            )

            // Store tokens immediately (before redirect) to prevent abort issues
            TokenManager.setTokens(
              {
                accessToken: backendResponse.data.access_token,
                refreshToken: backendResponse.data.refresh_token
              },
              false
            )

            // Wait for toast to be displayed, then redirect
            // Similar to login page which uses 100ms delay
            setTimeout(() => {
              setIsRedirecting(true)
              window.location.replace('/dashboard')
            }, 150)

            return
          } else {
            // ❌ ERROR: Handle failure - backendResponse.success is false or data is missing
            // ❌ ERROR: Show error on callback page (STAY on page, no redirect)
            // CRITICAL: Set ALL guards FIRST to prevent any re-processing or re-renders
            processedRef.current = true
            backendCallRef.current = true // Prevent any further backend calls

            const errorMessage =
              backendResponse.message || (backendResponse as any)?.error || 'Backend authentication failed'

            const providerName = provider === 'azure-ad' ? 'Microsoft' : 'Google'

            // Get short error message for display (include email if available)
            const toastMessage = getShortErrorMessage(errorMessage, providerName, email)

            // Keep loading animation visible for a moment, then redirect to login with error
            setTimeout(() => {
              setIsProcessing(false)
              dispatch(setLoading(false))

              // Store error in sessionStorage as backup (in case URL params are lost)
              sessionStorage.setItem('oauth_error', toastMessage)

              // Redirect to login page with error parameters
              const errorParamEncoded = encodeURIComponent(toastMessage)

              router.push(`/login?oauth_error=${errorParamEncoded}`)
            }, 1000) // Show loading for 1 second before redirect

            return
          }
        } catch (backendError: any) {
          // Check if we've already processed and are redirecting
          if (processedRef.current || isRedirecting) {
            // Already processing redirect, ignore any subsequent errors
            return
          }

          // ❌ EXCEPTION: Check if this is an abort error
          const isAbortError =
            backendError.code === 'ECONNABORTED' ||
            backendError.message === 'Request aborted' ||
            backendError.name === 'CanceledError' ||
            backendError.code === 'ERR_CANCELED'

          if (isAbortError) {
            // Request was aborted - check if tokens exist (success might have happened before abort)
            const hasTokens = TokenManager.getAccessToken()

            if (hasTokens) {
              // Tokens exist - request succeeded before abort, proceed with redirect
              processedRef.current = true
              setIsRedirecting(true)
              setIsProcessing(false)
              dispatch(setLoading(false))
              window.location.replace('/dashboard')

              return
            }

            // Aborted but no tokens - reload to retry
            processedRef.current = true
            setIsProcessing(false)
            window.location.reload()

            return
          }

          // ❌ REAL ERROR: Show error on callback page (STAY on page, no redirect)
          // CRITICAL: Set ALL guards FIRST to prevent any re-processing or re-renders
          processedRef.current = true
          backendCallRef.current = true // Prevent any further backend calls

          const errorMessage =
            backendError.response?.data?.message || backendError.message || 'Failed to authenticate with backend'

          const provider = (session?.provider as string) || 'google'
          const providerName = provider === 'azure-ad' ? 'Microsoft' : 'Google'
          const userEmail = session?.user?.email || undefined

          // Get short error message for display (include email if available)
          const toastMessage = getShortErrorMessage(errorMessage, providerName, userEmail)

          // Keep loading animation visible for a moment, then redirect to login with error
          setTimeout(() => {
            setIsProcessing(false)
            dispatch(setLoading(false))

            // Store error in sessionStorage as backup (in case URL params are lost)
            sessionStorage.setItem('oauth_error', toastMessage)

            // Redirect to login page with error parameters
            const errorParamEncoded = encodeURIComponent(toastMessage)

            router.push(`/login?oauth_error=${errorParamEncoded}`)
          }, 1000) // Show loading for 1 second before redirect

          return
        }
      }
    }

    handleCallback()

    // Note: We intentionally don't include isRedirecting, dispatch, router in deps
    // to prevent infinite loops. processedRef guards prevent re-execution.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionStatus, session, searchParams])

  // Only redirect if explicitly set to redirecting
  if (isRedirecting) {
    // Return null immediately - redirect is in progress, don't render anything
    return null
  }

  // Show success state with toast (before redirect)
  if (isSuccess && !isRedirecting) {
    return (
      <div className='flex items-center justify-center min-bs-[100dvh] p-6'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <ThreeDotLoader />
        </div>

        {/* Toast Notification */}
        <Snackbar
          open={toast.open}
          autoHideDuration={6000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
            {toast.message}
          </Alert>
        </Snackbar>
      </div>
    )
  }

  // Show loading state while processing
  if (isProcessing && !isRedirecting && !processedRef.current) {
    return (
      <div className='flex items-center justify-center min-bs-[100dvh] p-6'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <ThreeDotLoader />
        </div>

        {/* Toast Notification */}
        <Snackbar
          open={toast.open}
          autoHideDuration={6000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
            {toast.message}
          </Alert>
        </Snackbar>
      </div>
    )
  }

  // Fallback (shouldn't happen, but just in case)
  return (
    <div className='flex items-center justify-center min-bs-[100dvh] p-6'>
      <div className='flex flex-col items-center gap-4 text-center'>
        <ThreeDotLoader />
      </div>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={6000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </div>
  )
}
