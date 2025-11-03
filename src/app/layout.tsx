// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

// Type Imports
import type { ChildrenType } from '@core/types'

// Component Imports
import { getSystemMode } from '@core/utils/serverHelpers'

import ReduxProvider from '@/components/providers/ReduxProvider'
import { LoadingProvider } from '@/contexts/LoadingContext'
import AuthInitializer from '@/components/AuthInitializer'
import { SessionProvider } from '@/components/providers/SessionProvider'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

export const metadata = {
  title: 'Sneat - MUI Next.js Admin Dashboard Template',
  description:
    'Sneat - MUI Next.js Admin Dashboard Template - is the most developer friendly & highly customizable Admin Dashboard Template based on MUI v5.'
}

const RootLayout = async (props: ChildrenType) => {
  const { children } = props

  // Vars

  const systemMode = await getSystemMode()
  const direction = 'ltr'

  return (
    <html id='__next' lang='en' dir={direction} suppressHydrationWarning>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
        <SessionProvider>
        <ReduxProvider>
          <LoadingProvider>
            <AuthInitializer>{children}</AuthInitializer>
          </LoadingProvider>
        </ReduxProvider>
        </SessionProvider>
      </body>
    </html>
  )
}

export default RootLayout
