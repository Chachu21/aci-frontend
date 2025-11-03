'use client'

// React Imports
import React from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'

// Service Imports
import { authService } from '@/services/AuthService'

const ForgotPasswordSuccess = () => {
  // Hooks
  const router = useRouter()
  const [email, setEmail] = React.useState<string>('your email')
  const [isResending, setIsResending] = React.useState(false)

  const [toast, setToast] = React.useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Get email from sessionStorage (not from URL for privacy)
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedEmail = sessionStorage.getItem('forgotPasswordEmail')

      if (storedEmail) {
        setEmail(storedEmail)

        // Don't clear from sessionStorage - keep it for "try again" functionality
        // Also clear from URL if somehow it got there
        if (window.location.search.includes('email=')) {
          router.replace('/forgot-password/success', { scroll: false })
        }
      }
    }
  }, [router])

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

  // Handle "Try again" - submit password reset request directly
  const handleTryAgain = async () => {
    if (!email || email === 'your email') {
      showToast('Email not found. Please go to the forgot password page.', 'error')

      return
    }

    setIsResending(true)

    try {
      const response = await authService.forgotPassword(email)

      if (response.success) {
        const message = response.message || 'Reset link sent'

        // Check if message indicates user not found
        if (message.toLowerCase().includes('contact') || message.toLowerCase().includes('administrator')) {
          showToast(message, 'warning')
        } else {
          showToast(message, 'success')
        }
      } else {
        const errorMessage = response.message || response.error || 'Failed to send. Please try again.'

        showToast(errorMessage, 'error')
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.response?.data?.error || err.message || 'An error occurred.'

      showToast(errorMessage, 'error')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className='flex items-center justify-center min-bs-[100dvh] p-6'>
      <div className='flex flex-col items-center gap-6 text-center max-is-[500px]'>
        <div className='text-6xl mb-2'>✉️</div>

        <Typography variant='h3' className='font-semibold'>
          Check Your Email!
        </Typography>

        <Typography variant='h6' className='text-textSecondary'>
          Password reset instructions have been sent to <strong>{email}</strong>
        </Typography>

        <Typography variant='body1' className='text-textSecondary'>
          Please check your inbox (and spam folder) and click the link to reset your password. The link will expire in 1
          hour.
        </Typography>

        <div className='flex flex-col gap-6 is-full mt-4'>
          <Button fullWidth variant='contained' onClick={() => router.push('/login')} sx={{ py: 1.5 }}>
            Back to Login
          </Button>

          <Typography variant='body1' className='text-textSecondary'>
            Didn&apos;t receive the email?{' '}
            <button
              onClick={handleTryAgain}
              disabled={isResending}
              className='text-primary underline cursor-pointer hover:text-primary/80 bg-transparent border-none p-0 font-inherit'
              style={{
                cursor: isResending ? 'not-allowed' : 'pointer',
                opacity: isResending ? 0.6 : 1
              }}
            >
              {isResending ? 'Sending...' : 'Try again'}
            </button>
          </Typography>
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

export default ForgotPasswordSuccess
