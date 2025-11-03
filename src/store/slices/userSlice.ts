import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

import { userService } from '@/services/UserService'
import type { User } from '@/types/serviceTypes'

// Simple user state
interface UserState {
  users: User[]
  loading: boolean
  error: string | null
  pagination: {
    page: number
    limit: number
    total: number
  }
}

const initialState: UserState = {
  users: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 15,
    total: 0
  }
}

// Async thunk to update user
export const updateUser = createAsyncThunk(
  'user/updateUser',
  async ({ id, userData }: { id: string | number; userData: Partial<User> }) => {
    console.log('updateUser thunk called with:', { id, userData })
    const response = await userService.updateUser(id, userData)

    console.log('updateUser response:', response)

    if (!response.success) {
      throw new Error(response.message || 'Failed to update user')
    }

    console.log('updateUser returning data:', response.data)
    
    return response.data
  }
)

// Async thunk to change user password
export const changeUserPassword = createAsyncThunk(
  'user/changeUserPassword',
  async ({
    id,
    passwordData
  }: {
    id: string | number
    passwordData: { current_password?: string; new_password: string }
  }) => {
    const response = await userService.changePassword(id, passwordData)

    if (!response.success) {
      throw new Error(response.message || 'Failed to change password')
    }

    return response.data
  }
)

// Simple user slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
    setUsers: (state, action) => {
      state.users = action.payload
    },
    addUser: (state, action) => {
      state.users.unshift(action.payload)
      state.pagination.total += 1
    },
    updateUserLocal: (state, action) => {
      const index = state.users.findIndex(user => user.id === action.payload.id)

      if (index !== -1) {
        state.users[index] = action.payload
      }
    },
    removeUser: (state, action) => {
      state.users = state.users.filter(user => user.id !== action.payload)
      state.pagination.total -= 1
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload }
    },
    clearUsers: state => {
      state.users = []
      state.pagination = initialState.pagination
    },
    clearError: state => {
      state.error = null
    }
  },
  extraReducers: builder => {
    builder
      .addCase(updateUser.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false

        const updatedUser = action.payload as User

        const index = state.users.findIndex(user => user.id === updatedUser.id)

        if (index !== -1) {
          state.users[index] = updatedUser
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to update user'
      })
      .addCase(changeUserPassword.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(changeUserPassword.fulfilled, state => {
        state.loading = false
      })
      .addCase(changeUserPassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to change password'
      })
  }
})

export const {
  setLoading,
  setError,
  setUsers,
  addUser,
  updateUserLocal,
  removeUser,
  setPagination,
  clearUsers,
  clearError
} = userSlice.actions

export default userSlice.reducer
