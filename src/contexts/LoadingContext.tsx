/**
 * Loading Context Provider
 * Manages global loading states for authentication transitions
 */

'use client'

import React, { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

import AuthLoading from '@/components/AuthLoading'

interface LoadingContextType {
  showAuthLoading: (type: 'login' | 'logout' | 'loading', message?: string) => void
  hideAuthLoading: () => void
  isLoading: boolean
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

interface LoadingProviderProps {
  children: ReactNode
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
  const [loadingState, setLoadingState] = useState<{
    show: boolean
    type: 'login' | 'logout' | 'loading'
    message?: string
  }>({
    show: false,
    type: 'loading'
  })

  const showAuthLoading = (type: 'login' | 'logout' | 'loading', message?: string) => {
    setLoadingState({
      show: true,
      type,
      message
    })
  }

  const hideAuthLoading = () => {
    setLoadingState(prev => ({
      ...prev,
      show: false
    }))
  }

  const value: LoadingContextType = {
    showAuthLoading,
    hideAuthLoading,
    isLoading: loadingState.show
  }

  return (
    <LoadingContext.Provider value={value}>
      {children}
      {loadingState.show && <AuthLoading type={loadingState.type} message={loadingState.message} />}
    </LoadingContext.Provider>
  )
}

export const useLoading = (): LoadingContextType => {
  const context = useContext(LoadingContext)

  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider')
  }

  return context
}
