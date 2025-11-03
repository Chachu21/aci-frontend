import { createSlice } from '@reduxjs/toolkit'

import { updateUser } from './userSlice'
import type { User } from '@/types/serviceTypes'

// Simple auth state
interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null
}

// Simple auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
    setUser: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = !!action.payload
    },
    setToken: (state, action) => {
      state.token = action.payload
    },
    setAuth: (state, action) => {
      state.user = action.payload.user
      state.token = action.payload.token
      state.isAuthenticated = true
    },
    initializeAuthFromCookies: state => {
      // This will be handled by checking tokens in AuthInitializer
      state.loading = true
    },
    clearAuth: state => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
    },
    clearError: state => {
      state.error = null
    }
  },
  extraReducers: builder => {
    builder.addCase(updateUser.fulfilled, (state, action) => {
      // Update current user if their profile was updated
      const updatedUser = action.payload as User

      console.log('updateUser.fulfilled in authSlice:', { updatedUser, currentUser: state.user })

      if (state.user && state.user.id === updatedUser.id) {
        console.log('Updating current user in auth state')
        state.user = updatedUser
      } else {
        console.log('User ID mismatch or no current user')
      }
    })
  }
})

export const { setLoading, setError, setUser, setToken, setAuth, clearAuth, clearError, initializeAuthFromCookies } =
  authSlice.actions

export default authSlice.reducer
