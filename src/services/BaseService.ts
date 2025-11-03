/**
 * Base Service Factory - Provides reusable HTTP methods for services
 */

import type { ApiResponse } from '../types/serviceTypes'
import axiosClient from '../utils/apiClient'

export function createService(baseEndpoint: string) {
  const buildUrl = (endpoint: string = '') => {
    return endpoint ? `${baseEndpoint}${endpoint}` : baseEndpoint
  }

  const get = async <T>(endpoint: string = ''): Promise<ApiResponse<T>> => {
    const response = await axiosClient.get<ApiResponse<T>>(buildUrl(endpoint))

    return response.data
  }

  const post = async <T>(endpoint: string = '', data?: any): Promise<ApiResponse<T>> => {
    try {
      const response = await axiosClient.post<ApiResponse<T>>(buildUrl(endpoint), data)

      return response.data
    } catch (error: any) {
      // Handle aborted requests gracefully (usually happens during navigation/redirects)
      if (error.code === 'ECONNABORTED' || error.message === 'Request aborted' || error.name === 'CanceledError') {
        // Request was aborted - likely due to navigation, don't log as error
        // Return a response indicating the request was aborted
        return {
          success: false,
          message: 'Request was canceled',
          data: null as T,
          error: 'Request aborted',
        }
      }

      // Handle error response
      if (error.response?.data) {
        // Return the error in the same format as success
        return {
          success: false,
          message: error.response.data.message || error.response.data.error || 'An error occurred',
          data: null as T,
          error: error.response.data.error || error.response.data.message || 'Request failed'
        }
      }

      throw error
    }
  }

  const put = async <T>(endpoint: string = '', data?: any): Promise<ApiResponse<T>> => {
    try {
      const response = await axiosClient.put<ApiResponse<T>>(buildUrl(endpoint), data)

      return response.data
    } catch (error: any) {
      // Handle error response
      if (error.response?.data) {
        // Return the error in the same format as success
        return {
          success: false,
          message: error.response.data.message || error.response.data.error || 'An error occurred',
          data: null as T,
          error: error.response.data.error || error.response.data.message || 'Request failed'
        }
      }

      throw error
    }
  }

  const patch = async <T>(endpoint: string = '', data?: any): Promise<ApiResponse<T>> => {
    const response = await axiosClient.patch<ApiResponse<T>>(buildUrl(endpoint), data)

    return response.data
  }

  const del = async <T>(endpoint: string = ''): Promise<ApiResponse<T>> => {
    const response = await axiosClient.delete<ApiResponse<T>>(buildUrl(endpoint))

    return response.data
  }

  return { get, post, put, patch, del }
}
