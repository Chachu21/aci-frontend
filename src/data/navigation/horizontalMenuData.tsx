// Type Imports
import type { HorizontalMenuDataType } from '@/types/menuTypes'
import type { User } from '@/types/serviceTypes'

// Constants
import { MENU_RESOURCE_CONFIG, convertToHorizontalMenuData } from '@/constants/menuResources'

/**
 * Generate horizontal menu data based on user permissions
 * Uses menuResources.ts as single source of truth for menu configuration
 *
 * @param user - Current user object
 * @param hasResource - Function to check if user has a resource (from useMenuPermissions)
 * @param isAdmin - Function to check if user is admin (from useMenuPermissions)
 * @returns Array of menu items user can access
 */
const horizontalMenuData = (
  user?: User | null,
  hasResource?: (resource: string) => boolean,
  isAdmin?: () => boolean
): HorizontalMenuDataType[] => {
  const menuItems: HorizontalMenuDataType[] = []

  // Convert each menu resource config to menu data format
  MENU_RESOURCE_CONFIG.forEach(config => {
    // Check permissions for all items including dashboard
    // Admins see all items, or if hasResource function is provided, check it
    const canAccess = isAdmin?.() || hasResource?.(config.resource) || false

    if (canAccess) {
      menuItems.push(convertToHorizontalMenuData(config))
    }
  })

  return menuItems
}

export default horizontalMenuData
