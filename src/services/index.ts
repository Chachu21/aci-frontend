/**
 * Services Index - Simple exports
 */

export { authService } from './AuthService'
export { userService } from './UserService'
export { createService } from './BaseService'

// Services object for convenience
import { authService } from './AuthService'
import { userService } from './UserService'

export const services = {
  auth: authService,
  user: userService
}

export default services
