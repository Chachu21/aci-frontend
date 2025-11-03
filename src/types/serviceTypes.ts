/**
 * Service Types - Centralized type definitions for all API services
 * Following best practices for type safety and maintainability
 */

// Base API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data: T
  error?: string
}

export interface ApiError {
  success: false
  message: string
  error: string
  timestamp: string
}

// Pagination Types
export interface PaginationParams {
  page?: number
  limit?: number
}

export interface SortParams {
  sortField?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface PaginatedUsersResponse {
  data: User[]
  pagination: PaginationInfo
}

export interface PaginatedResponse<T>
  extends ApiResponse<{
    users?: T[]
    employees?: T[]
    pagination: PaginationInfo
  }> {}

// User Types
import type { Department } from './departmentType'

export interface User {
  id: string
  first_name: string
  last_name: string
  email: string
  status: boolean
  role: string
  created_at: string
  updated_at: string

  // Related departments for display/use in UI (populated by backend)
  departments?: Department[]
}

export interface UserInput {
  first_name: string
  last_name: string
  email: string
  password: string
  role: string

  // For create/update: list of department IDs to associate
  department_ids?: string[]
}

export interface UserUpdate {
  first_name?: string
  last_name?: string
  email?: string
  role?: string
  
  // For updates: replace/set employee's departments
  department_ids?: string[]
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  access_token: string
  refresh_token: string
  expires_in: number
}

export interface RefreshTokenRequest {
  refresh_token: string
}

export interface PasswordChangeRequest {
  current_password: string
  new_password: string
}

export interface PasswordResetRequest {
  email: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface OAuthLoginRequest {
  provider: 'google' | 'microsoft'
  access_token: string
  email: string
  name?: string
  provider_user_id: string
}

// Query Parameters
export interface UserQueryParams extends PaginationParams {
  status?: boolean
  search?: string
  role?: string
}
