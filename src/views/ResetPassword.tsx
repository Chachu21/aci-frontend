'use client'

// React Imports
import React, { useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Snackbar from '@mui/material/Snackbar'
import { styled, useTheme } from '@mui/material/styles'

// Third-party Imports
import classnames from 'classnames'

// Component Imports
import Logo from '@components/layout/shared/Logo'

import CustomTextField from '@core/components/mui/TextField'

import DirectionalIcon from '@/components/DirectionalIcon'

// Service Imports
import { authService } from '@/services/AuthService'

// Store Imports
import { useAppDispatch } from '@/store/hooks'
import { setAuth, setLoading } from '@/store/slices/authSlice'

// Styled Custom Components
const ResetPasswordIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  blockSize: 'auto',
  maxBlockSize: 650,
  maxInlineSize: '100%',
  margin: theme.spacing(12),
  [theme.breakpoints.down(1536)]: {
    maxBlockSize: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxBlockSize: 450
  }
}))

const ResetPassword = () => {
  // States
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isValidating, setIsValidating] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [tokenValid, setTokenValid] = useState(false)
  const [tokenErrorType, setTokenErrorType] = useState<'expired' | 'invalid' | 'used' | null>(null)
  const [hasValidated, setHasValidated] = useState(false) // Track if validation has completed

  const [toast, setToast] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Hooks
  const theme = useTheme()
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useAppDispatch()

  useEffect(() => {
    const validateToken = async () => {
      const tokenParam = searchParams.get('token')

      if (!tokenParam) {
        setError('Invalid reset link. Please request a new password reset.')
        setTokenValid(false)
        setTokenErrorType('invalid')
        setIsValidating(false)
        setHasValidated(true)

        // Explicitly prevent any redirect
        return
      }

      setToken(tokenParam)
      setIsValidating(true)
      setHasValidated(false)

      // Clear any previous errors
      setError(null)

      try {
        const response = await authService.validateResetToken(tokenParam)

        if (response.success) {
          setTokenValid(true)
          setError(null)
          setTokenErrorType(null)
        } else {
          setTokenValid(false)
          const errorMsg = response.message || response.error || ''

          // Determine error type
          if (errorMsg.toLowerCase().includes('expired')) {
            setTokenErrorType('expired')
          } else if (errorMsg.toLowerCase().includes('used')) {
            setTokenErrorType('used')
          } else {
            setTokenErrorType('invalid')
          }

          setError(errorMsg || 'Invalid or expired reset token.')
        }
      } catch (err: any) {
        setTokenValid(false)
        const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || ''

        // Determine error type from response
        if (errorMessage.toLowerCase().includes('expired')) {
          setTokenErrorType('expired')
        } else if (errorMessage.toLowerCase().includes('used')) {
          setTokenErrorType('used')
        } else {
          setTokenErrorType('invalid')
        }

        setError(errorMessage || 'Invalid or expired reset token.')
      } finally {
        setIsValidating(false)
        setHasValidated(true)

        // Ensure we don't redirect - stay on this page
      }
    }

    // Only validate once when component mounts or searchParams change
    validateToken()
  }, [searchParams])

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

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)
  const handleClickShowConfirmPassword = () => setIsConfirmPasswordShown(show => !show)

  // Form validation
  const validatePassword = (password: string): boolean => {
    return password.length >= 6
  }

  const validateForm = (): boolean => {
    if (!password.trim()) {
      setError('Password is required')

      return false
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long')

      return false
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')

      return false
    }

    return true
  }

  // Handle form submission
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    if (!token) {
      setError('Invalid reset token')

      return
    }

    setIsLoading(true)
    setError(null)
    dispatch(setLoading(true))

    try {
      const response = await authService.resetPassword(token, password)

      if (response.success && response.data) {
        // Update Redux state with user and token (auto-login)
        dispatch(
          setAuth({
            user: response.data.user,
            token: response.data.access_token
          })
        )

        showToast('Password reset successful! Redirecting to dashboard...', 'success')

        // Redirect to dashboard (auto-logged in)
        setTimeout(() => {
          router.push('/dashboard')
        }, 1000)
      } else {
        const errorMessage = response.message || response.error || 'Failed to reset password.'

        setError(errorMessage)
        showToast(errorMessage, 'error')
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.response?.data?.error || err.message || 'An error occurred.'

      setError(errorMessage)
      showToast(errorMessage, 'error')
    } finally {
      setIsLoading(false)
      dispatch(setLoading(false))
    }
  }

  // Show loading state while validating token
  if (isValidating) {
    return (
      <div className='flex items-center justify-center min-bs-[100dvh] p-6'>
        <div className='flex flex-col items-center gap-4 text-center max-is-[500px]'>
          <CircularProgress />
          <Typography variant='body1' className='text-textSecondary'>
            Validating reset link...
          </Typography>
        </div>
      </div>
    )
  }

  // Show error if token is invalid or missing (only after validation has completed)
  if (hasValidated && (!token || !tokenValid)) {
    const getErrorMessage = () => {
      if (tokenErrorType === 'expired') {
        return 'This password reset link has expired. Reset links are valid for 1 hour.'
      } else if (tokenErrorType === 'used') {
        return 'This password reset link has already been used. Each link can only be used once.'
      } else {
        return 'This password reset link is invalid or has expired.'
      }
    }

    const getTitle = () => {
      if (tokenErrorType === 'expired') {
        return 'Link Expired'
      } else if (tokenErrorType === 'used') {
        return 'Link Already Used'
      } else {
        return 'Invalid Reset Link'
      }
    }

    return (
      <div className='flex items-center justify-center min-bs-[100dvh] p-6'>
        <div className='flex flex-col items-center gap-6 text-center max-is-[500px]'>
          <div className='text-6xl mb-2'>⚠️</div>

          <Typography variant='h3' className='font-semibold'>
            {getTitle()}
          </Typography>

          <Typography variant='body1' className='text-textSecondary'>
            {getErrorMessage()}
          </Typography>

          <div className='flex flex-col gap-4 is-full mt-4'>
            <Button fullWidth variant='contained' onClick={() => router.push('/forgot-password')} sx={{ py: 1.5 }}>
              Request New Reset Link
            </Button>

            <Typography variant='body1' className='text-textSecondary'>
              Need help?{' '}
              <Link
                href='/login'
                className='text-primary underline cursor-pointer hover:text-primary/80'
                onClick={e => {
                  e.preventDefault()
                  router.push('/login')
                }}
              >
                Back to Login
              </Link>
            </Typography>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='flex bs-full justify-center'>
      <div className='flex bs-full items-center justify-center flex-1 min-bs-[100dvh] relative p-6 max-md:hidden'>
        <ResetPasswordIllustration
          src='/images/illustrations/characters-with-objects/7.png'
          alt='character-illustration'
          className={classnames({ 'scale-x-[-1]': theme.direction === 'rtl' })}
        />
      </div>
      <div className='flex justify-center items-center bs-full bg-backgroundPaper !min-is-full p-6 md:!min-is-[unset] md:p-12 md:is-[480px]'>
        <Link href='/' className='absolute block-start-5 sm:block-start-[33px] inline-start-6 sm:inline-start-[38px]'>
          <Logo />
        </Link>
        <div className='flex flex-col gap-6 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] mbs-11 sm:mbs-14 md:mbs-0'>
          <div className='flex flex-col gap-1'>
            <Typography variant='h4'>Reset Password 🔒</Typography>
            <Typography>Enter your new password below</Typography>
          </div>

          <form noValidate autoComplete='off' onSubmit={handleSubmit} className='flex flex-col gap-6'>
            {error && (
              <Alert severity='error' onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <CustomTextField
              autoFocus
              fullWidth
              label='New Password'
              placeholder='Enter new password'
              type={isPasswordShown ? 'text' : 'password'}
              value={password}
              onChange={e => {
                setPassword(e.target.value)
                if (error) setError(null)
              }}
              error={!!error}
              disabled={isLoading}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton edge='end' onClick={handleClickShowPassword} onMouseDown={e => e.preventDefault()}>
                        <i className={isPasswordShown ? 'bx-show' : 'bx-hide'} />
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <CustomTextField
              fullWidth
              label='Confirm Password'
              placeholder='Confirm new password'
              type={isConfirmPasswordShown ? 'text' : 'password'}
              value={confirmPassword}
              onChange={e => {
                setConfirmPassword(e.target.value)
                if (error) setError(null)
              }}
              error={!!error}
              disabled={isLoading}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton
                        edge='end'
                        onClick={handleClickShowConfirmPassword}
                        onMouseDown={e => e.preventDefault()}
                      >
                        <i className={isConfirmPasswordShown ? 'bx-show' : 'bx-hide'} />
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <Button
              fullWidth
              variant='contained'
              type='submit'
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} /> : undefined}
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </Button>

            <Typography className='flex justify-center items-center' color='primary.main'>
              <Link href='/login' className='flex items-center gap-1.5'>
                <DirectionalIcon ltrIconClass='bx-chevron-left' rtlIconClass='bx-chevron-right' className='text-xl' />
                <span>Back to Login</span>
              </Link>
            </Typography>
          </form>
        </div>
      </div>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          sx={{
            maxWidth: '400px',
            width: 'auto',
            minWidth: '300px'
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </div>
  )
}

export default ResetPassword
