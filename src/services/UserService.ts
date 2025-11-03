/**
 * User Service - Uses BaseService factory for clean separation of concerns
 */

import { createService } from './BaseService'
import { API_ENDPOINTS } from '../constant/api'
import type { User, PaginationParams, SortParams } from '@/types/serviceTypes'

const BASE_URL = '/api/users'
const service = createService(BASE_URL)

export const userService = {
  // Get all users
  async getAllUsers(params?: PaginationParams & SortParams) {
    const queryParams = new URLSearchParams()

    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.sortField) queryParams.append('sort_field', params.sortField)
    if (params?.sortOrder) queryParams.append('sort_order', params.sortOrder)

    const queryString = queryParams.toString()

    const response = await service.get(
      `${API_ENDPOINTS.GET_USERS.replace(BASE_URL, '')}${queryString ? `?${queryString}` : ''}`
    )

    // console.log('UserService.getAllUsers response:', JSON.stringify(response, null, 2))

    return response
  },

  // Get user by ID
  async getUserById(id: string | number) {
    return await service.get(API_ENDPOINTS.GET_USER_BY_ID(String(id)).replace(BASE_URL, ''))
  },

  // Search users
  async searchUsers(query: string, params?: PaginationParams) {
    // Build query parameters
    const queryParams = new URLSearchParams()

    queryParams.append('search', query)

    if (params?.page) {
      queryParams.append('page', params.page.toString())
    }

    if (params?.limit) {
      queryParams.append('limit', params.limit.toString())
    }

    const queryString = queryParams.toString()

    return await service.get(`${API_ENDPOINTS.SEARCH_USERS.replace(BASE_URL, '')}?${queryString}`)
  },

  // Get users by role
  async getUsersByRole(role: string, params?: PaginationParams) {
    const queryParams = params ? `?page=${params.page || 1}&limit=${params.limit || 15}` : ''

    return await service.get(`${API_ENDPOINTS.GET_USERS_BY_ROLE(role).replace(BASE_URL, '')}${queryParams}`)
  },

  // Create user
  async createUser(data: Partial<User>) {
    return await service.post(API_ENDPOINTS.CREATE_USER.replace(BASE_URL, ''), data)
  },

  // Update user
  async updateUser(id: string | number, data: Partial<User>) {
    return await service.put(API_ENDPOINTS.UPDATE_USER(String(id)).replace(BASE_URL, ''), data)
  },

  // Delete user
  async deleteUser(id: string | number) {
    return await service.del(API_ENDPOINTS.DELETE_USER(String(id)).replace(BASE_URL, ''))
  },

  // Update user status
  async updateUserStatus(id: string | number, status: boolean) {
    return await service.patch(API_ENDPOINTS.UPDATE_USER_STATUS(String(id)).replace(BASE_URL, ''), { status })
  },

  // Change password
  async changePassword(id: string | number, passwordData: { current_password?: string; new_password: string }) {
    // Build payload - only include current_password if provided and not empty
    const payload: any = {
      new_password: passwordData.new_password
    }

    // Only add current_password if it exists and is not empty
    if (passwordData.current_password && passwordData.current_password.trim() !== '') {
      payload.current_password = passwordData.current_password
    }

    // console.log('Password change payload:', JSON.stringify(payload, null, 2))

    return await service.put(API_ENDPOINTS.CHANGE_PASSWORD(String(id)).replace(BASE_URL, ''), payload)
  },

  // Reset password
  async resetPassword(id: string | number, data: { password: string }) {
    return await service.put(API_ENDPOINTS.RESET_PASSWORD_ADMIN(String(id)).replace(BASE_URL, ''), data)
  }
}

export default userService
