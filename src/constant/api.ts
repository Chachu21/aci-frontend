/**
 * Simple API Constants - Easy to understand and maintain
 */

// Base API configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ' https://aci-backend-h3ti.onrender.com'

// Resource Bases
export const DEPARTMENTS_BASE = '/api/departments'

// API Endpoints - Simple and direct
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/api/auth/login',
  OAUTH_LOGIN: '/api/auth/oauth',
  REFRESH_TOKEN: '/api/auth/refresh',
  LOGOUT: '/api/auth/logout',
  GET_CURRENT_USER: '/api/auth/me',
  FORGOT_PASSWORD: '/api/auth/forgot-password',
  VALIDATE_RESET_TOKEN: '/api/auth/validate-reset-token',
  RESET_PASSWORD: '/api/auth/reset-password',

  // Users (Employees)
  GET_USERS: '/api/users',
  SEARCH_USERS: '/api/users/search',
  GET_USER_BY_ID: (id: string) => `/api/users/${id}`,
  GET_USERS_BY_ROLE: (role: string) => `/api/users/role/${role}`,
  CREATE_USER: '/api/users',
  UPDATE_USER: (id: string) => `/api/users/${id}`,
  DELETE_USER: (id: string) => `/api/users/${id}`,
  UPDATE_USER_STATUS: (id: string) => `/api/users/${id}/status`,
  CHANGE_PASSWORD: (id: string) => `/api/users/${id}/password`,
  RESET_PASSWORD_ADMIN: (id: string) => `/api/users/${id}/reset-password`,

  // Department
  GET_DEPARTMENTS_WITH_PAGINATION: DEPARTMENTS_BASE,
  GET_ALL_DEPARTMENTS: `${DEPARTMENTS_BASE}/all`,
  GET_DEPARTMENT_BY_ID: (id: string) => `${DEPARTMENTS_BASE}/${id}`,
  CREATE_DEPARTMENT: DEPARTMENTS_BASE,
  UPDATE_DEPARTMENT: (id: string) => `${DEPARTMENTS_BASE}/${id}`,
  DELETE_DEPARTMENT: (id: string) => `${DEPARTMENTS_BASE}/${id}`,

  // Health check
  HEALTH: '/health'
}

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE'
}

// Common error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized. Please login.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input.',
  TOKEN_EXPIRED: 'Session expired. Please login again.'
}

// Success messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  USER_CREATED: 'User created successfully',
  USER_UPDATED: 'User updated successfully',
  USER_DELETED: 'User deleted successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  STATUS_UPDATED: 'Status updated successfully',
  DEPARTMENT_CREATED: 'Department created successfully',
  DEPARTMENT_UPDATED: 'Department updated successfully',
  DEPARTMENT_DELETED: 'Department deleted successfully',
  DEPARTMENTS_RETRIEVED: 'Departments retrieved successfully'
}

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 15,
  MAX_LIMIT: 100
}

// Helper function to build full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_BASE_URL}${endpoint}`
}
