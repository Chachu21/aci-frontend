// Next Imports
import type { Metadata } from 'next'

// Component Imports
import ForgotPasswordSuccess from '@views/ForgotPasswordSuccess'

export const metadata: Metadata = {
  title: 'Check Your Email - Password Reset',
  description: 'Password reset email has been sent'
}

const ForgotPasswordSuccessPage = () => {
  return <ForgotPasswordSuccess />
}

export default ForgotPasswordSuccessPage
