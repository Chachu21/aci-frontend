import { useMemo } from 'react'

import { useAuth } from './useAuth'
import type { Department } from '@/types/departmentType'

/**
 * Hook to manage menu permissions based on user's department resources
 *
 * Returns:
 * - hasResource: Check if user has access to a specific resource
 * - getAllowedResources: Get all resources user can access
 * - isAdmin: Check if user is an admin (admins have all permissions)
 */
export const useMenuPermissions = () => {
  const { user } = useAuth()

  // Extract all unique resources from user's departments
  const allowedResources = useMemo(() => {
    // Admins have access to all resources
    if (user?.role === 'admin') {
      return []
    }

    // If user has no departments, return empty array (no access except Home)
    if (!user?.departments || user.departments.length === 0) {
      return []
    }

    // Collect all unique resources from all departments
    const resourceSet = new Set<string>()

    user.departments.forEach((department: Department) => {
      if (department.resources && Array.isArray(department.resources)) {
        department.resources.forEach((resource: string) => {
          if (resource) {
            resourceSet.add(resource)
          }
        })
      }
    })

    return Array.from(resourceSet)
  }, [user])

  /**
   * Check if user has access to a specific resource
   * @param resource - The resource path to check (e.g., '/employees')
   * @returns true if user is admin OR has the resource in their departments
   */
  const hasResource = (resource: string): boolean => {
    // Admins have access to all resources
    if (user?.role === 'admin') {
      return true
    }

    // Check if resource is in allowed resources
    return allowedResources.includes(resource)
  }

  /**
   * Get all resources the user can access
   * @returns Array of resource paths
   */
  const getAllowedResources = (): string[] => {
    // Admins have access to all resources
    if (user?.role === 'admin') {
      return []
    }

    return allowedResources
  }

  /**
   * Check if current user is an admin
   * @returns true if user role is 'admin'
   */
  const isAdmin = (): boolean => {
    return user?.role === 'admin'
  }

  return {
    hasResource,
    getAllowedResources,
    isAdmin,
    allowedResources
  }
}
