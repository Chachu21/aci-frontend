/**
 * Custom hook for employee search functionality
 */

import { useState, useCallback, useRef } from 'react'

import { userService } from '@/services/UserService'

import type { PaginationParams } from '@/types/serviceTypes'

export const useEmployeeSearch = (
  sortOrder: 'asc' | 'desc',
  sortField: string,
  rowsPerPage: number,
  setFilteredEmployees: (employees: any[]) => void,
  setTotalCount: (count: number) => void,
  setPage: (page: number) => void,
  fetchEmployees: () => Promise<void>
) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout>()

  // Search function - only searches when user types, shows all employees by default
  const performSearch = useCallback(
    async (term: string) => {
      // If search is cleared, restore original data
      if (!term.trim()) {
        console.log('Search cleared, calling fetchEmployees')
        await fetchEmployees()
        setSearchLoading(false)

        return
      }

      // Don't search for terms shorter than 2 characters
      if (term.trim().length < 2) {
        setSearchLoading(false)

        return
      }

      setSearchLoading(true)

      try {
        // Reset to first page when searching
        setPage(0)

        const params: PaginationParams = {
          page: 1, // Always start from page 1 when searching
          limit: rowsPerPage
        }

        const response = await userService.searchUsers(term.trim(), params)

        console.log('Search API Response:', response)

        if (
          response.success &&
          response.data &&
          typeof response.data === 'object' &&
          'data' in response.data &&
          'pagination' in response.data
        ) {
          const data = response.data as { data: any[]; pagination: { total: number } }

          console.log('Search response data:', data)
          console.log('Search response data.data:', data.data)
          console.log('Search response pagination:', data.pagination)

          // Backend search excludes admin users, so we can use the data directly
          const searchResults = data.data || []

          console.log('Search results array:', searchResults)

          // Handle case when no results found
          if (searchResults.length === 0) {
            console.log('No search results found for:', term)
            setFilteredEmployees([])
            setTotalCount(0)

            return
          }

          // Backend handles sorting, so we can use the data directly
          setFilteredEmployees(searchResults)
          setTotalCount(data.pagination.total || 0)
        }
      } catch (err) {
        console.error('Search error:', err)
      } finally {
        setSearchLoading(false)
      }
    },
    [rowsPerPage, fetchEmployees, setFilteredEmployees, setTotalCount, setPage]
  )

  // Debounced search function
  const debouncedSearch = useCallback(
    (term: string) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        performSearch(term)
      }, 800) // 800ms delay
    },
    [performSearch]
  )

  // Handle search input change - only search when user actually types meaningful content
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value

    setSearchTerm(value)

    // If search is cleared, immediately restore original data
    if (!value.trim()) {
      console.log('Search input cleared, calling fetchEmployees')
      fetchEmployees()
      setSearchLoading(false)

      return
    }

    // Don't search for very short terms (less than 2 characters)
    if (value.trim().length < 2) {
      setSearchLoading(false)

      return
    }

    // Only search if user has typed at least 2 characters
    setSearchLoading(true)
    debouncedSearch(value)
  }

  // Clear search - immediately restore original data
  const handleClearSearch = async () => {
    console.log('Clear search button clicked, calling fetchEmployees')
    setSearchTerm('')
    setSearchLoading(true)
    await fetchEmployees()
    setSearchLoading(false)
  }

  return {
    searchTerm,
    searchLoading,
    handleSearchChange,
    handleClearSearch,
    performSearch
  }
}
