import { combineReducers } from '@reduxjs/toolkit'

import authReducer from './slices/authSlice'
import userReducer from './slices/userSlice'
import uiReducer from './slices/uiSlice'

// Simple root reducer
const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  ui: uiReducer
})

export default rootReducer
