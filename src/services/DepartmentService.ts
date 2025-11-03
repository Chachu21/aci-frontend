/**
 * Department Service - Uses BaseService factory for clean separation of concerns
 */

import { createService } from './BaseService'
import { API_ENDPOINTS, DEPARTMENTS_BASE } from '../constant/api'

import type { DepartmentInput, DepartmentUpdate, DepartmentQueryParams } from '@/types/departmentType'

const BASE_DEPARTMENTS_URL = DEPARTMENTS_BASE
const service = createService(BASE_DEPARTMENTS_URL)

export const departmentService = {
  // Get departments with pagination and optional search
  async getDepartments(params?: DepartmentQueryParams) {
    const queryParams = new URLSearchParams()

    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)

    const queryString = queryParams.toString()

    return await service.get(
      `${API_ENDPOINTS.GET_DEPARTMENTS_WITH_PAGINATION.replace(BASE_DEPARTMENTS_URL, '')}${queryString ? `?${queryString}` : ''}`
    )
  },

  // Get all departments (no pagination)
  async getAllDepartments() {
    return await service.get(API_ENDPOINTS.GET_ALL_DEPARTMENTS.replace(BASE_DEPARTMENTS_URL, ''))
  },

  // Get department by ID
  async getDepartmentById(id: string) {
    return await service.get(API_ENDPOINTS.GET_DEPARTMENT_BY_ID(id).replace(BASE_DEPARTMENTS_URL, ''))
  },

  // Create department
  async createDepartment(data: DepartmentInput) {
    return await service.post(API_ENDPOINTS.CREATE_DEPARTMENT.replace(BASE_DEPARTMENTS_URL, ''), data)
  },

  // Update department
  async updateDepartment(id: string, data: DepartmentUpdate) {
    return await service.put(API_ENDPOINTS.UPDATE_DEPARTMENT(id).replace(BASE_DEPARTMENTS_URL, ''), data)
  },

  // Delete department
  async deleteDepartment(id: string) {
    return await service.del(API_ENDPOINTS.DELETE_DEPARTMENT(id).replace(BASE_DEPARTMENTS_URL, ''))
  }
}

export default departmentService
