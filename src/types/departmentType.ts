import type { ApiResponse, PaginationInfo, PaginationParams } from './serviceTypes'

// Core Department model (matches backend)
export interface Department {
  id: string
  name: string
  description?: string
  resources: string[]
  created_at: string
  updated_at: string
}

// Create payload
export interface DepartmentInput {
  name: string
  description?: string
  resources?: string[]
}

// Update payload
export interface DepartmentUpdate {
  name?: string
  description?: string
  resources?: string[]
}

// Query params for listing with pagination and optional search
export interface DepartmentQueryParams extends PaginationParams {
  search?: string
}

// API response helpers for departments
export type DepartmentResponse = ApiResponse<Department>
export type DepartmentPaginatedResponse = ApiResponse<{
  data: Department[]
  pagination: PaginationInfo
}>
export type DepartmentsResponse = ApiResponse<Department[]>
