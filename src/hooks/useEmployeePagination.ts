/**
 * Custom hook for pagination functionality
 */

import { useCallback } from 'react'

import { userService } from '@/services/UserService'

import type { PaginationParams } from '@/types/serviceTypes'

export const useEmployeePagination = (
  searchTerm: string,
  rowsPerPage: number,
  setPage: (page: number) => void,
  setRowsPerPage: (rowsPerPage: number) => void,
  setSearchLoading: (loading: boolean) => void,
  setFilteredEmployees: (employees: any[]) => void,
  setTotalCount: (count: number) => void,
  fetchEmployees: () => Promise<void>
) => {
  // Handle page change
  const handleChangePage = useCallback(
    async (event: unknown, newPage: number) => {
      setPage(newPage)

      // Fetch data for the new page
      if (searchTerm.trim().length >= 2) {
        // If searching, fetch search results for new page
        const params: PaginationParams = {
          page: newPage + 1, // Convert 0-based to 1-based
          limit: rowsPerPage
        }

        setSearchLoading(true)

        try {
          const response = await userService.searchUsers(searchTerm.trim(), params)

          if (
            response.success &&
            response.data &&
            typeof response.data === 'object' &&
            'data' in response.data &&
            'pagination' in response.data
          ) {
            const data = response.data as { data: any[]; pagination: { total: number } }

            setFilteredEmployees(data.data)
            setTotalCount(data.pagination.total)
          }
        } catch (err) {
          console.error('Error searching employees')
        } finally {
          setSearchLoading(false)
        }
      } else {
        // If not searching, fetch all employees for new page
        await fetchEmployees()
      }
    },
    [searchTerm, rowsPerPage, setPage, setSearchLoading, setFilteredEmployees, setTotalCount, fetchEmployees]
  )

  // Handle rows per page change
  const handleChangeRowsPerPage = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const newRowsPerPage = parseInt(event.target.value, 10)

      setRowsPerPage(newRowsPerPage)
      setPage(0)

      // Fetch data with new rows per page
      if (searchTerm.trim().length >= 2) {
        // If searching, fetch search results with new page size
        const params: PaginationParams = {
          page: 1, // Start from first page
          limit: newRowsPerPage
        }

        setSearchLoading(true)

        try {
          const response = await userService.searchUsers(searchTerm.trim(), params)

          if (
            response.success &&
            response.data &&
            typeof response.data === 'object' &&
            'data' in response.data &&
            'pagination' in response.data
          ) {
            const data = response.data as { data: any[]; pagination: { total: number } }

            setFilteredEmployees(data.data)
            setTotalCount(data.pagination.total)
          }
        } catch (err) {
          console.error('Error searching employees')
        } finally {
          setSearchLoading(false)
        }
      } else {
        // If not searching, fetch all employees with new page size
        await fetchEmployees()
      }
    },
    [searchTerm, setRowsPerPage, setPage, setSearchLoading, setFilteredEmployees, setTotalCount, fetchEmployees]
  )

  return {
    handleChangePage,
    handleChangeRowsPerPage
  }
}
