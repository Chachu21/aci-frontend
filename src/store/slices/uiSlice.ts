import { createSlice } from '@reduxjs/toolkit'

// Simple UI state
interface UIState {
  loading: boolean
  error: string | null
  success: string | null
  sidebarOpen: boolean
  theme: 'light' | 'dark'
}

const initialState: UIState = {
  loading: false,
  error: null,
  success: null,
  sidebarOpen: true,
  theme: 'light'
}

// Simple UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
    setSuccess: (state, action) => {
      state.success = action.payload
    },
    clearMessages: state => {
      state.error = null
      state.success = null
    },
    toggleSidebar: state => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    toggleTheme: state => {
      state.theme = state.theme === 'light' ? 'dark' : 'light'
    },
    setTheme: (state, action) => {
      state.theme = action.payload
    }
  }
})

export const { setLoading, setError, setSuccess, clearMessages, toggleSidebar, setSidebarOpen, toggleTheme, setTheme } =
  uiSlice.actions

export default uiSlice.reducer
