import { useCallback, useEffect, useRef, useState } from 'react'

import { departmentService } from '../services/DepartmentService'

import type { Department } from '@/types/departmentType'

export const useDepartments = (
  showToast?: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void
) => {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(15)
  const [totalCount, setTotalCount] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)

  // Stabilize showToast to avoid changing dependencies causing loops
  const showToastRef = useRef(showToast)

  useEffect(() => {
    showToastRef.current = showToast
  }, [showToast])

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true)
      const params = { page: page + 1, limit: rowsPerPage, ...(searchTerm ? { search: searchTerm } : {}) }

      console.log('Fetching departments with params:', params)
      const response = await departmentService.getDepartments(params)

      console.log('Departments API response:', JSON.stringify(response, null, 2))

      // Accept both paginated and flat array shapes
      if (response?.success) {
        if (Array.isArray(response.data)) {
          setDepartments(response.data)
          setTotalCount(response.data.length || 0)
        } else if (
          response?.data &&
          typeof response.data === 'object' &&
          response.data !== null &&
          'data' in (response.data as Record<string, unknown>)
        ) {
          const data = response.data as { data: Department[]; pagination?: { total?: number } }

          setDepartments(data.data || [])
          setTotalCount(data.pagination?.total || data.data?.length || 0)
        } else {
          setDepartments([])
          setTotalCount(0)
        }
      } else {
        showToastRef.current?.('Failed to fetch departments', 'error')
      }
    } catch (e) {
      console.error('Fetch departments error:', e)
      showToastRef.current?.('Error fetching departments', 'error')
    } finally {
      setLoading(false)
    }
  }, [page, rowsPerPage, searchTerm])

  // Debounce search and pagination fetches to reduce API calls
  useEffect(() => {
    setSearchLoading(true)

    const id = setTimeout(async () => {
      await fetchDepartments()
      setSearchLoading(false)
    }, 400)

    return () => clearTimeout(id)
  }, [fetchDepartments])

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPage(0)
    setSearchTerm(event.target.value)
  }

  const handleClearSearch = () => {
    setPage(0)
    setSearchTerm('')
  }

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  const openEditModal = (dept: Department) => {
    setSelectedDepartment(dept)
    setEditModalOpen(true)
  }

  const openDeleteModal = (dept: Department) => {
    setSelectedDepartment(dept)
    setDeleteModalOpen(true)
  }

  const handleCreateDepartment = async (payload: Partial<Department>) => {
    try {
      await departmentService.createDepartment(payload as any)
      showToast?.('Department created successfully', 'success')
      setCreateModalOpen(false)
      fetchDepartments()
    } catch (e) {
      showToast?.('Failed to create department', 'error')
    }
  }

  const handleEditDepartment = async (payload: Partial<Department>) => {
    if (!selectedDepartment) return

    try {
      await departmentService.updateDepartment(String(selectedDepartment.id), payload as any)
      showToast?.('Department updated successfully', 'success')
      setEditModalOpen(false)
      setSelectedDepartment(null)
      fetchDepartments()
    } catch (e) {
      showToast?.('Failed to update department', 'error')
    }
  }

  const handleDeleteDepartment = async (dept: Department) => {
    try {
      await departmentService.deleteDepartment(String(dept.id))
      showToast?.('Department deleted successfully', 'success')
      setDeleteModalOpen(false)
      setSelectedDepartment(null)
      fetchDepartments()
    } catch (e) {
      showToast?.('Failed to delete department', 'error')
    }
  }

  return {
    departments,
    loading,
    page,
    rowsPerPage,
    totalCount,
    searchLoading,
    searchTerm,
    setPage,
    setRowsPerPage,
    fetchDepartments,
    handleSearchChange,
    handleClearSearch,
    createModalOpen,
    editModalOpen,
    deleteModalOpen,
    selectedDepartment,
    setCreateModalOpen,
    setEditModalOpen,
    setDeleteModalOpen,
    openEditModal,
    openDeleteModal,
    handleCreateDepartment,
    handleEditDepartment,
    handleDeleteDepartment
  }
}
