/**
 * Menu Resource Constants
 * Defines all available sidebar menu resources and their configurations
 */

export const MENU_RESOURCES = {
  DASHBOARD: '/dashboard',
  EMPLOYEES: '/employees',
  DEPARTMENTS: '/departments'

  // Add more as needed
} as const

export type MenuResource = (typeof MENU_RESOURCES)[keyof typeof MENU_RESOURCES]

export interface MenuResourceConfig {
  resource: MenuResource
  label: string
  icon: string
  href: string
}

/**
 * Configuration array for all menu resources
 * Used for rendering menu items and resource selection
 */
export const MENU_RESOURCE_CONFIG: MenuResourceConfig[] = [
  { resource: '/dashboard', label: 'Dashboard', icon: 'bx-home', href: '/dashboard' },
  {
    resource: '/employees',
    label: 'Employees',
    icon: 'bx-group',
    href: '/employees'
  },
  {
    resource: '/departments',
    label: 'Departments',
    icon: 'bx-buildings',
    href: '/departments'
  }
]

/**
 * Get menu resource config by resource path
 */
export const getMenuResourceConfig = (resource: string): MenuResourceConfig | undefined => {
  return MENU_RESOURCE_CONFIG.find(config => config.resource === resource)
}

/**
 * Get all resource paths as array
 */
export const getAllResourcePaths = (): string[] => {
  return MENU_RESOURCE_CONFIG.map(config => config.resource)
}

/**
 * Convert MenuResourceConfig to VerticalMenuDataType format
 * Useful for integration with existing menu data structures
 */
export const convertToVerticalMenuData = (config: MenuResourceConfig) => {
  return {
    label: config.label,
    href: config.href,
    icon: config.icon
  }
}

/**
 * Convert MenuResourceConfig to HorizontalMenuDataType format
 * Useful for integration with existing menu data structures
 */
export const convertToHorizontalMenuData = (config: MenuResourceConfig) => {
  return {
    label: config.label,
    href: config.href,
    icon: config.icon
  }
}

/**
 * Get all menu items in VerticalMenuDataType format
 */
export const getAllVerticalMenuItems = () => {
  return MENU_RESOURCE_CONFIG.map(convertToVerticalMenuData)
}

/**
 * Get all menu items in HorizontalMenuDataType format
 */
export const getAllHorizontalMenuItems = () => {
  return MENU_RESOURCE_CONFIG.map(convertToHorizontalMenuData)
}
