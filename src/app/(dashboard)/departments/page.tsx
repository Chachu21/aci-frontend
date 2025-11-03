'use client'

import React, { useState } from 'react'

import { Box, Snackbar, Alert } from '@mui/material'

import { protectRoute } from '../../../utils/serverRouteProtection'
import { ROUTE_TYPES } from '../../../utils/routeProtection'
import { ProtectedRoute } from '../../../components/ProtectedRoute'
import { ResourceProtectedRoute } from '../../../components/ResourceProtectedRoute'

import { useDepartments } from '../../../hooks/useDepartments'
import { DepartmentTable } from '../../../components/departments/DepartmentTable'
import { DepartmentModal } from '../../../components/departments/DepartmentModal'
import { DeleteDepartmentModal } from '../../../components/departments/DeleteDepartmentModal'

// (No skeleton imports needed here; table handles its own loading state)

// Server-side protection - Use PROTECTED (not ADMIN_ONLY) since resource check handles permissions
protectRoute(ROUTE_TYPES.PROTECTED)

export default function DepartmentsPage() {
  return (
    <ResourceProtectedRoute requiredResource='/departments' redirectTo='/not-authorized'>
      <DepartmentsPageContent />
    </ResourceProtectedRoute>
  )
}

function DepartmentsPageContent() {
  const [toast, setToast] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error' | 'info' | 'warning'
  }>({ open: false, message: '', severity: 'success' })

  const showToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ open: true, message, severity })
  }

  const handleCloseToast = () => setToast(prev => ({ ...prev, open: false }))

  const {
    departments,
    searchTerm,
    searchLoading,
    loading,
    page,
    rowsPerPage,
    totalCount,
    setPage,
    setRowsPerPage,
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
  } = useDepartments(showToast)

  return (
    <ProtectedRoute routeType={ROUTE_TYPES.PROTECTED}>
      <Box>
        <DepartmentTable
          departments={departments}
          searchTerm={searchTerm}
          searchLoading={searchLoading}
          refreshLoading={loading}
          page={page}
          rowsPerPage={rowsPerPage}
          totalCount={totalCount}
          onSearchChange={handleSearchChange}
          onClearSearch={handleClearSearch}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={e => setRowsPerPage(parseInt(e.target.value, 10))}
          onEditDepartment={openEditModal}
          onDeleteDepartment={openDeleteModal}
          onAddDepartment={() => setCreateModalOpen(true)}
        />

        <DepartmentModal
          open={createModalOpen}
          mode='create'
          department={null}
          onClose={() => setCreateModalOpen(false)}
          onSubmit={handleCreateDepartment}
        />

        <DepartmentModal
          open={editModalOpen}
          mode='edit'
          department={selectedDepartment}
          onClose={() => setEditModalOpen(false)}
          onSubmit={handleEditDepartment}
        />

        <DeleteDepartmentModal
          open={deleteModalOpen}
          department={selectedDepartment}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={() => selectedDepartment && handleDeleteDepartment(selectedDepartment)}
        />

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
