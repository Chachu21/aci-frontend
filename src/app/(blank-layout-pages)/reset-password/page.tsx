// Next Imports
import type { Metadata } from 'next'

// Component Imports
import ResetPassword from '@views/ResetPassword'

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Reset your password'
}

const ResetPasswordPage = () => {
  return <ResetPassword />
}

export default ResetPasswordPage

