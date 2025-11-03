/**
 * Employees Page - Manage employee list with CRUD operations
 * Refactored into smaller, focused components
 */

'use client'

import React, { useState } from 'react'

import { Box, Alert, Snackbar } from '@mui/material'

// eslint-disable-next-line import/no-unresolved
import { protectRoute } from '@/utils/serverRouteProtection'
// eslint-disable-next-line import/no-unresolved
import { ROUTE_TYPES } from '@/utils/routeProtection'
// eslint-disable-next-line import/no-unresolved
import { ProtectedRoute } from '@/components/ProtectedRoute'
// eslint-disable-next-line import/no-unresolved
import { ResourceProtectedRoute } from '@/components/ResourceProtectedRoute'

// Import custom hooks
// eslint-disable-next-line import/no-unresolved
import { useEmployees, useEmployeeSearch, useEmployeeOperations, useEmployeePagination } from '@/hooks'
// eslint-disable-next-line import/no-unresolved
import { useAppSelector } from '@/store/hooks'

// Import components
// eslint-disable-next-line import/no-unresolved
import { EmployeeTableNew, EmployeeModal, DeleteEmployeeModal, ChangePasswordModal } from '@/components/employees'

// Server-side protection - Use PROTECTED (not ADMIN_ONLY) since resource check handles permissions
protectRoute(ROUTE_TYPES.PROTECTED)

export default function EmployeesPage() {
  return (
    <ResourceProtectedRoute requiredResource='/employees' redirectTo='/not-authorized'>
      <EmployeesPageContent />
    </ResourceProtectedRoute>
  )
}

function EmployeesPageContent() {
  // Get current user ID from Redux
  const currentUser = useAppSelector(state => state.auth.user)

  // Toast state
  const [toast, setToast] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Toast helpers
  const showToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ open: true, message, severity })
  }

  const handleCloseToast = () => {
    setToast(prev => ({ ...prev, open: false }))
  }

  // Main employee data hook
  const {
    filteredEmployees,
    loading,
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
    handleStatusToggle
  } = useEmployees(showToast)

  // Search functionality hook
  const { searchTerm, searchLoading, handleSearchChange, handleClearSearch } = useEmployeeSearch(
    sortOrder,
    sortField,
    rowsPerPage,
    setFilteredEmployees,
    setTotalCount,
    setPage,
    fetchEmployees
  )

  // CRUD operations hook
  const {
    createModalOpen,
    editModalOpen,
    deleteModalOpen,
    passwordModalOpen,
    selectedEmployee,
    formData,
    passwordData,
    setCreateModalOpen,
    setEditModalOpen,
    setDeleteModalOpen,
    setPasswordModalOpen,
    setFormData,
    setPasswordData,
    handleCreateEmployee,
    handleEditEmployee,
    handleDeleteEmployee,
    handleChangePassword,
    openEditModal,
    openDeleteModal,
    openPasswordModal
  } = useEmployeeOperations(setError, fetchEmployees, showToast)

  // Prevent current user from deleting themselves
  const handleDeleteClick = (employee: any) => {
    if (employee.id === currentUser?.id) {
      showToast('You cannot delete yourself!', 'error')

      return
    }

    openDeleteModal(employee)
  }

  // Debug: Add console log to track handleCreateEmployee
  console.log('EmployeesPage - handleCreateEmployee function:', typeof handleCreateEmployee)

  // Pagination hook
  const { handleChangePage, handleChangeRowsPerPage } = useEmployeePagination(
    searchTerm,
    rowsPerPage,
    setPage,
    setRowsPerPage,
    () => {}, // setSearchLoading - handled in search hook
    setFilteredEmployees,
    setTotalCount,
    fetchEmployees
  )

  return (
    <ProtectedRoute routeType={ROUTE_TYPES.PROTECTED}>
      <Box>
        {/* Error Alert */}
        {/* {error && (
          <Alert severity='error' sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )} */}

        {/* Employees Table (always mounted to avoid full UI refresh on sort) */}
        <EmployeeTableNew
          employees={filteredEmployees}
          page={page}
          rowsPerPage={rowsPerPage}
          totalCount={totalCount}
          sortOrder={sortOrder}
          sortField={sortField}
          searchTerm={searchTerm}
          searchLoading={searchLoading}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          onStatusToggle={handleStatusToggle}
          onEditEmployee={openEditModal}
          onDeleteEmployee={handleDeleteClick}
          onChangePassword={openPasswordModal}
          currentUserId={currentUser?.id}
          onSort={field => {
            try {
              console.log('=== SORT CLICK DEBUG ===')
              console.log('Sort clicked:', field, 'current sortField:', sortField, 'current sortOrder:', sortOrder)

              if (sortField === field) {
                // Same field - just toggle between asc and desc
                const newOrder = sortOrder === 'asc' ? 'desc' : 'asc'

                console.log(`Toggling ${field} from ${sortOrder} to ${newOrder}`)
                setSortOrder(newOrder)
              } else {
                // New field - start with asc
                console.log(`New field ${field}, starting with asc`)
                setSortField(field)
                setSortOrder('asc')
              }

              console.log('=== END SORT DEBUG ===')
            } catch (error) {
              console.error('Sort error:', error)
              console.error('Error details:', {
                field,
                sortField,
                sortOrder
              })
            }
          }}
          onAddEmployee={() => {
            setError(null)

            // Clear form data for create mode
            setFormData({
              first_name: '',
              last_name: '',
              email: '',
              password: '',
              role: 'employee'
            })
            setCreateModalOpen(true)
          }}
          onSearchChange={handleSearchChange}
          onClearSearch={handleClearSearch}
          refreshLoading={loading}
        />

        {/* Modals */}
        <EmployeeModal
          open={createModalOpen}
          mode='create'
          formData={formData}
          onClose={() => {
            setCreateModalOpen(false)
            setError(null)
          }}
          onSubmit={handleCreateEmployee}
          onFormDataChange={setFormData}
        />

        <EmployeeModal
          open={editModalOpen}
          mode='edit'
          formData={formData}
          onClose={() => setEditModalOpen(false)}
          onSubmit={handleEditEmployee}
          onFormDataChange={setFormData}
        />

        <DeleteEmployeeModal
          open={deleteModalOpen}
          employee={selectedEmployee}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleDeleteEmployee}
        />

        <ChangePasswordModal
          open={passwordModalOpen}
          employee={selectedEmployee}
          passwordData={passwordData}
          onClose={() => setPasswordModalOpen(false)}
          onSubmit={handleChangePassword}
          onPasswordDataChange={setPasswordData}
          showCurrentPassword={false}
        />

        {/* Toast/Snackbar */}
        <Snackbar
          open={toast.open}
          autoHideDuration={6000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
            {toast.message}
          </Alert>
        </Snackbar>
      </Box>
    </ProtectedRoute>
  )
}
