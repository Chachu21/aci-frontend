import { protectRoute } from '@/utils/serverRouteProtection'
import { ROUTE_TYPES } from '@/utils/routeProtection'
import { ProtectedRoute } from '@/components/ProtectedRoute'

// Server-side protection
protectRoute(ROUTE_TYPES.PROTECTED)

export default function DashboardPage() {
  return (
    <ProtectedRoute routeType={ROUTE_TYPES.PROTECTED}>
      <div className='p-6'>
        <h1 className='text-2xl font-bold mb-4'>Welcome to Dashboard!</h1>
        <p className='text-gray-600'>This is a protected route that requires authentication.</p>
      </div>
    </ProtectedRoute>
  )
}

