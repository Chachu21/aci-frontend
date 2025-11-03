/**
 * Custom hook for employee management operations
 */

import { useState, useCallback, useEffect } from 'react'

import { userService } from '@/services/UserService'

import type { User, PaginationParams, SortParams } from '@/types/serviceTypes'

export const useEmployees = (
  showToast?: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void
) => {
  const [filteredEmployees, setFilteredEmployees] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(15)
  const [totalCount, setTotalCount] = useState(0)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [sortField, setSortField] = useState<string>('')
  const [originalEmployees, setOriginalEmployees] = useState<User[]>([])

  // Fetch all users but exclude admin users with sorting
  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const params: PaginationParams & SortParams = {
        page: page + 1,
        limit: rowsPerPage,
        sortField: sortField || undefined,
        sortOrder: sortOrder || 'asc'
      }

      const response = await userService.getAllUsers(params)

      console.log('API Response:', response)

      if (
        response.success &&
        response.data &&
        typeof response.data === 'object' &&
        'data' in response.data &&
        'pagination' in response.data
      ) {
        const data = response.data as { data: any[]; pagination: { total: number } }

        // Backend now excludes admin users and handles sorting
        const employees = data.data || []

        console.log('Employees array:', employees)

        setFilteredEmployees(employees)
        setOriginalEmployees(employees) // Store original data
        setTotalCount(data.pagination.total || 0)
      } else {
        setError('Failed to fetch employees')
      }
    } catch (err) {
      setError('Error fetching employees')
      console.error('Fetch employees error:', err)
    } finally {
      setLoading(false)
    }
  }, [page, rowsPerPage, sortField, sortOrder])

  // Load employees on component mount and page changes
  useEffect(() => {
    fetchEmployees()
  }, [fetchEmployees])

  // Toggle sort order
  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc'

    setSortOrder(newOrder)
  }

  // Handle status toggle
  const handleStatusToggle = async (employee: User) => {
    try {
      const response = await userService.updateUserStatus(employee.id, !employee.status)

      if (response.success) {
        // Update local state
        setFilteredEmployees(prev =>
          prev.map(emp => (emp.id === employee.id ? { ...emp, status: !employee.status } : emp))
        )
        showToast?.(`Employee ${!employee.status ? 'activated' : 'deactivated'} successfully!`, 'success')
      } else {
        setError('Failed to update employee status')
        showToast?.('Failed to update employee status', 'error')
      }
    } catch (err) {
      setError('Error updating employee status')
      console.error('Status toggle error:', err)
      showToast?.('Error updating employee status', 'error')
    }
  }

  // Reset to original data
  const resetToOriginalData = () => {
    console.log('Resetting to original data, originalEmployees length:', originalEmployees.length)

    if (originalEmployees.length > 0) {
      setFilteredEmployees([...originalEmployees]) // Create a new array to trigger re-render
      setSortField('')
      setSortOrder('asc')
    } else {
      console.log('No original data, fetching employees')

      // Fallback: fetch employees if original data is not available
      fetchEmployees()
    }
  }

  return {
    filteredEmployees,
    loading,
    error,
    page,
    rowsPerPage,
    totalCount,
    sortOrder,
    sortField,
    setError,
    setPage,
    setRowsPerPage,
    setTotalCount,
    setFilteredEmployees,
    setSortField,
    setSortOrder,
    fetchEmployees,
    toggleSortOrder,
    resetToOriginalData,
    handleStatusToggle
  }
}
