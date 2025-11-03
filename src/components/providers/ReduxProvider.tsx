/**
 * Client-side Redux Provider wrapper
 * This component runs on the client side and provides Redux context
 */

'use client'

import { Provider } from 'react-redux'

import { store } from '@/store/store'

interface ReduxProviderProps {
  children: React.ReactNode
}

export default function ReduxProvider({ children }: ReduxProviderProps) {
  return <Provider store={store}>{children}</Provider>
}
