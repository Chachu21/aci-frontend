'use client'

// React Imports
import React, { useState, useEffect, useRef } from 'react'

// Next Imports
import { useRouter, useSearchParams } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'

import Divider from '@mui/material/Divider'

import Alert from '@mui/material/Alert'
import { signIn } from 'next-auth/react'
import CircularProgress from '@mui/material/CircularProgress'
import Snackbar from '@mui/material/Snackbar'
import { styled, useTheme } from '@mui/material/styles'

// Third-Party Imports
import classnames from 'classnames'

// Component Imports
import Link from '@components/Link'

// import Logo from '@components/layout/shared/Logo'

import CustomTextField from '@core/components/mui/TextField'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
// import { useSettings } from '@core/hooks/useSettings'

// import ProtectedRoute from '@/components/ProtectedRoute'
// import { ROUTE_TYPES } from '@/utils/routeProtection'

// import { authService } from '@/services/AuthService'

import type { LoginCredentials } from '@/types/serviceTypes'

// Redux Imports
import { useAppDispatch } from '@/store/hooks'

import { setAuth, clearError } from '@/store/slices/authSlice'

import { useSettings } from '@/@core/hooks/useSettings'

import { authService } from '@/services/AuthService'

// Styled Custom Components
const LoginIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  blockSize: 'auto',
  maxBlockSize: 680,
  maxInlineSize: '100%',
  margin: theme.spacing(12),
  [theme.breakpoints.down(1536)]: {
    maxBlockSize: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxBlockSize: 450
  }
}))

const LoginV2 = () => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [toast, setToast] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [formData, setFormData] = useState<LoginCredentials>({
    email: '',
    password: ''
  })

  const [formErrors, setFormErrors] = useState<{
    email?: string
    password?: string
  }>({})

  const [rememberMe, setRememberMe] = useState(false)

  // Separate loading states for each login method
  const [emailPasswordLoading, setEmailPasswordLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [microsoftLoading, setMicrosoftLoading] = useState(false)

  // Hooks
  const router = useRouter()
  const searchParams = useSearchParams()
  const { settings } = useSettings()
  const theme = useTheme()
  const dispatch = useAppDispatch()

  // Ref to track which error we've already processed (prevents duplicate processing of the same error)
  const processedErrorRef = useRef<string | null>(null)

  // Helper to convert NextAuth error codes to user-friendly messages
  const getOAuthErrorMessage = (errorCode: string): string => {
    const errorLower = errorCode.toLowerCase()

    // Configuration/Timeout errors
    if (errorLower === 'configuration' || errorLower.includes('timeout') || errorLower.includes('connecttimeout')) {
      return 'Authentication timed out. Please try again.'
    }

    // Access denied
    if (errorLower === 'accessdenied' || errorLower === 'access_denied') {
      return 'Access denied. Please try again or contact administrator.'
    }

    // OAuth account not linked
    if (errorLower === 'oauthaccountnotlinked' || errorLower === 'oauth_account_not_linked') {
      return 'Account not linked. Contact administrator.'
    }

    // Verification errors
    if (errorLower.includes('verification') || errorLower === 'verification') {
      return 'Verification failed. Please try again.'
    }

    // Default generic error
    return 'Authentication failed. Please try again.'
  }

  // Check for OAuth error in URL parameters (from NextAuth or our callback)
  useEffect(() => {
    // First check URL parameters
    const oauthError = searchParams.get('oauth_error')
    const nextAuthError = searchParams.get('error')

    // If URL params are missing, check sessionStorage (backup for page refresh)
    const storedError = !oauthError && !nextAuthError ? sessionStorage.getItem('oauth_error') : null

    let errorToDisplay: string | null = null
    let errorSource: string | null = null

    if (oauthError) {
      // Error from our callback page (URL param)
      errorToDisplay = decodeURIComponent(oauthError)
      errorSource = `url:${oauthError}`

      // Clean up sessionStorage if it exists
      sessionStorage.removeItem('oauth_error')
    } else if (storedError) {
      // Error from sessionStorage (backup after page refresh)
      errorToDisplay = storedError
      errorSource = `storage:${storedError}`

      // Clean up sessionStorage
      sessionStorage.removeItem('oauth_error')
    } else if (nextAuthError) {
      // Error directly from NextAuth (bypasses callback page)
      errorToDisplay = getOAuthErrorMessage(nextAuthError)
      errorSource = `nextauth:${nextAuthError}`
    }

    // Only process if we have an error and it's different from what we've already processed
    if (errorToDisplay && errorSource && processedErrorRef.current !== errorSource) {
      processedErrorRef.current = errorSource
      setError(errorToDisplay)

      // Clean up URL after error is displayed and user has seen it
      // Use longer delay to ensure error state is set before cleanup
      const timeoutId = setTimeout(() => {
        if (oauthError || nextAuthError) {
          // Only clean URL if we read from URL params (not sessionStorage)
          const currentPath = window.location.pathname

          router.replace(currentPath)
        }
      }, 2000) // Increased delay to ensure error is displayed

      // Cleanup timeout on unmount
      return () => {
        clearTimeout(timeoutId)
      }
    } else if (!errorToDisplay) {
      // No error found - reset the processed ref so we can process new errors
      processedErrorRef.current = null
    }
  }, [searchParams, router])

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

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

  // Remember Me functionality - ONLY stores email, NEVER password for security
  const saveCredentialsToStorage = (email: string) => {
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email)
      localStorage.setItem('rememberMe', 'true')

      // SECURITY: Remove any previously stored password
      localStorage.removeItem('rememberedPassword')
    } else {
      localStorage.removeItem('rememberedEmail')
      localStorage.removeItem('rememberMe')

      // SECURITY: Always remove password when clearing
      localStorage.removeItem('rememberedPassword')
    }
  }

  const loadCredentialsFromStorage = () => {
    const rememberedEmail = localStorage.getItem('rememberedEmail')
    const rememberMeFlag = localStorage.getItem('rememberMe') === 'true'

    // SECURITY: Load only email, NEVER password
    if (rememberMeFlag && rememberedEmail) {
      setFormData({
        email: rememberedEmail,
        password: '' // Always empty for security
      })
      setRememberMe(true)
    }
  }

  // Load remembered credentials on component mount
  useEffect(() => {
    loadCredentialsFromStorage()
  }, [])

  // Form validation
  const validateForm = (): boolean => {
    const errors: { email?: string; password?: string } = {}

    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }

    if (!formData.password.trim()) {
      errors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }

    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  // Handle input changes
  const handleInputChange = (field: keyof LoginCredentials) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }))

    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }

    // Clear general error
    if (error) {
      setError(null)
    }
  }

  // Handle OAuth sign-in
  const handleOAuthSignIn = async (provider: 'google' | 'azure-ad') => {
    try {
      // Set loading state for the specific provider
      if (provider === 'google') {
        setGoogleLoading(true)
      } else {
        setMicrosoftLoading(true)
      }

      setError(null)
      dispatch(clearError())

      // Redirect to OAuth provider
      // NextAuth will handle the callback, then redirect to our callback page
      // The callback page will immediately redirect to dashboard on success
      await signIn(provider, {
        callbackUrl: `${window.location.origin}/auth/callback`,
        redirect: true
      })
    } catch (err: any) {
      const errorMessage = err.message || 'OAuth sign-in failed. Please try again.'

      setError(errorMessage)
      showToast(errorMessage, 'error')

      // Reset loading state for the specific provider
      if (provider === 'google') {
        setGoogleLoading(false)
      } else {
        setMicrosoftLoading(false)
      }
    }
  }

  // Handle form submission
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    // Clear any existing errors
    setError(null)
    dispatch(clearError())

    try {
      setEmailPasswordLoading(true)

      const response = await authService.login(formData, rememberMe)

      if (response.success && response.data) {
        // Save email only (never password) if Remember Me is checked
        saveCredentialsToStorage(formData.email)

        // Update Redux state
        dispatch(
          setAuth({
            user: response.data.user,
            token: response.data.access_token
          })
        )

        // Show success toast
        showToast('Login successful! Welcome back!', 'success')

        // Redirect to dashboard page after a short delay to show the toast
        setTimeout(() => {
          router.push('/dashboard')
        }, 100)
      } else {
        const errorMessage = response.message || 'Login failed. Please check your credentials and try again.'

        setError(errorMessage)

        // showToast(errorMessage, 'error')
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || 'An error occurred during login. Please try again.'

      setError(errorMessage)

      // showToast(errorMessage, 'error')
    } finally {
      setEmailPasswordLoading(false)
    }
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classnames(
          'flex bs-full items-center justify-center flex-1 min-bs-[100dvh] relative p-6 max-md:hidden',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <LoginIllustration
          src='/images/illustrations/characters-with-objects/7.png'
          alt='character-illustration'
          className={classnames({ 'scale-x-[-1]': theme.direction === 'rtl' })}
        />
      </div>
      <div className='flex justify-center items-center bs-full bg-backgroundPaper !min-is-full p-6 md:!min-is-[unset] md:p-12 md:is-[480px]'>
        {/* <Link className='absolute block-start-5 sm:block-start-[33px] inline-start-6 sm:inline-start-[38px]'>
          <Logo />
        </Link> */}
        <div className='flex flex-col gap-6 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] mbs-11 sm:mbs-14 md:mbs-0'>
          <div className='flex flex-col gap-1'>
            <Typography variant='h4'>{`Welcome to ${themeConfig.templateName}! 👋🏻`}</Typography>
            <Typography>Please sign-in to your account and start the adventure</Typography>
          </div>
          <form noValidate autoComplete='off' onSubmit={handleSubmit} className='flex flex-col gap-5'>
            {error && (
              <Alert severity='error' onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <CustomTextField
              autoFocus
              fullWidth
              label='Email'
              placeholder='Enter your email'
              value={formData.email}
              onChange={handleInputChange('email')}
              error={!!formErrors.email}
              helperText={formErrors.email}
              disabled={emailPasswordLoading || googleLoading || microsoftLoading}
            />

            <CustomTextField
              fullWidth
              label='Password'
              placeholder='············'
              type={isPasswordShown ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange('password')}
              error={!!formErrors.password}
              helperText={formErrors.password}
              disabled={emailPasswordLoading || googleLoading || microsoftLoading}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton
                        edge='end'
                        onClick={handleClickShowPassword}
                        onMouseDown={e => e.preventDefault()}
                        disabled={emailPasswordLoading || googleLoading || microsoftLoading}
                      >
                        <i className={isPasswordShown ? 'bx-hide' : 'bx-show'} />
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <div className='flex justify-between items-center flex-wrap gap-x-3 gap-y-1'>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    disabled={emailPasswordLoading || googleLoading || microsoftLoading}
                  />
                }
                label='Remember me'
              />
              <Typography className='text-end' color='primary.main' component={Link} href='/forgot-password'>
                Forgot password?
              </Typography>
            </div>

            <Button
              fullWidth
              variant='contained'
              type='submit'
              disabled={emailPasswordLoading || googleLoading || microsoftLoading}
              startIcon={emailPasswordLoading ? <CircularProgress size={20} /> : undefined}
            >
              {emailPasswordLoading ? 'Signing in...' : 'Login'}
            </Button>

            <Divider sx={{ my: 2 }}>
              <Typography variant='body2' color='text.secondary'>
                or continue with
              </Typography>
            </Divider>

            <div className='flex gap-3'>
              <Button
                fullWidth
                variant='outlined'
                onClick={() => handleOAuthSignIn('google')}
                disabled={emailPasswordLoading || googleLoading || microsoftLoading}
                startIcon={
                  googleLoading ? (
                    <CircularProgress size={20} />
                  ) : (
                    <img src='/images/logos/google.png' alt='Google' width={20} />
                  )
                }
                sx={{
                  borderColor: 'divider',
                  '&:hover': {
                    borderColor: 'error.main',
                    backgroundColor: 'action.hover'
                  }
                }}
              >
                {googleLoading ? 'Signing in...' : 'Google'}
              </Button>
              <Button
                fullWidth
                variant='outlined'
                onClick={() => handleOAuthSignIn('azure-ad')}
                disabled={emailPasswordLoading || googleLoading || microsoftLoading}
                startIcon={
                  microsoftLoading ? (
                    <CircularProgress size={20} />
                  ) : (
                    <img src='/images/logos/microsoft.png' alt='Microsoft' width={20} />
                  )
                }
                sx={{
                  borderColor: 'divider',
                  '&:hover': {
                    borderColor: 'primary.main',
                    backgroundColor: 'action.hover'
                  }
                }}
              >
                {microsoftLoading ? 'Signing in...' : 'Microsoft'}
              </Button>
            </div>
          </form>
        </div>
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

const Login = () => {
  return <LoginV2 />
}

export default Login
