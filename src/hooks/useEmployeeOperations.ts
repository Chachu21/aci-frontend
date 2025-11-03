/**
 * Custom hook for employee CRUD operations
 */

import { useState } from 'react'

import { userService } from '@/services/UserService'

import type { User, UserInput, UserUpdate } from '@/types/serviceTypes'

export const useEmployeeOperations = (
  setError: (error: string | null) => void,
  fetchEmployees: () => Promise<void>,
  showToast?: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void
) => {
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null)

  // Form states
  const [formData, setFormData] = useState<UserInput>({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    role: 'employee',
    department_ids: []
  })

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  // Handle create employee
  const handleCreateEmployee = async () => {
    console.log('handleCreateEmployee called with formData:', formData)

    // Validate form data
    if (!formData.first_name.trim()) {
      console.log('Validation failed: First name is required')
      setError('First name is required')

      return
    }

    if (!formData.last_name.trim()) {
      setError('Last name is required')

      return
    }

    if (!formData.email.trim()) {
      setError('Email is required')

      return
    }

    if (!formData.password.trim()) {
      setError('Password is required')

      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')

      return
    }

    if (!formData.role.trim()) {
      setError('Role is required')

      return
    }

    try {
      console.log('Creating user with data:', formData)
      const response = await userService.createUser(formData)

      console.log('Create user response:', response)

      if (response.success) {
        setCreateModalOpen(false)
        setFormData({
          first_name: '',
          last_name: '',
          email: '',
          password: '',
          role: 'employee',
          department_ids: []
        })
        fetchEmployees() // Refresh the list
        showToast?.('Employee created successfully!', 'success')
      } else {
        // Show the actual error message from the backend
        const errorMessage = response.error || response.message || 'Failed to create employee'
        
        setError(errorMessage)
        showToast?.(errorMessage, 'error')
      }
    } catch (err: any) {
      console.error('Create employee error:', err)

      // Extract error message from the response
      let errorMessage = 'Error creating employee'

      if (err.response?.data) {
        errorMessage = err.response.data.message || err.response.data.error || errorMessage
      } else if (err.message) {
        errorMessage = err.message
      }

      setError(errorMessage)
      showToast?.(errorMessage, 'error')
    }
  }

  // Handle edit employee
  const handleEditEmployee = async () => {
    if (!selectedEmployee) return

    try {
      const updateData: UserUpdate = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        role: formData.role,
        department_ids: formData.department_ids
      }

      // Debug: log update payload before request
      console.log('useEmployeeOperations.handleEditEmployee payload:', JSON.stringify({ id: selectedEmployee.id, ...updateData }, null, 2))

      const response = await userService.updateUser(selectedEmployee.id, updateData)

      if (response.success) {
        setEditModalOpen(false)
        setSelectedEmployee(null)
        fetchEmployees() // Refresh the list
        showToast?.('Employee updated successfully!', 'success')
      } else {
        setError('Failed to update employee')
        showToast?.('Failed to update employee', 'error')
      }
    } catch (err) {
      setError('Error updating employee')
      console.error('Edit employee error:', err)
      showToast?.('Error updating employee', 'error')
    }
  }

  // Handle delete employee
  const handleDeleteEmployee = async () => {
    if (!selectedEmployee) return

    try {
      const response = await userService.deleteUser(selectedEmployee.id)

      if (response.success) {
        setDeleteModalOpen(false)
        setSelectedEmployee(null)
        fetchEmployees() // Refresh the list
        showToast?.('Employee deleted successfully!', 'success')
      } else {
        setError('Failed to delete employee')
        showToast?.('Failed to delete employee', 'error')
      }
    } catch (err) {
      setError('Error deleting employee')
      console.error('Delete employee error:', err)
      showToast?.('Error deleting employee', 'error')
    }
  }

  // Handle change password
  const handleChangePassword = async () => {
    if (!selectedEmployee) return

    try {
      // Skip current password validation for admin changing employee password

      if (!passwordData.new_password.trim()) {
        setError('New password is required')

        return
      }

      if (passwordData.new_password.length < 6) {
        setError('New password must be at least 6 characters')

        return
      }

      if (passwordData.new_password !== passwordData.confirm_password) {
        setError('New passwords do not match')

        return
      }

      // Send only new_password for admin changing employee password
      const response = await userService.changePassword(selectedEmployee.id, {
        new_password: passwordData.new_password
      })

      console.log('Change password response:', response)

      if (response.success) {
        setPasswordModalOpen(false)
        setSelectedEmployee(null)
        setPasswordData({
          current_password: '',
          new_password: '',
          confirm_password: ''
        })
        setError(null)
        showToast?.('Password changed successfully!', 'success')
      } else {
        setError(response.message || 'Failed to change password')
        showToast?.(response.message || 'Failed to change password', 'error')
      }
    } catch (err) {
      setError('Error changing password')
      console.error('Change password error:', err)
      showToast?.('Error changing password', 'error')
    }
  }

  // Open edit modal
  const openEditModal = (employee: User) => {
    setSelectedEmployee(employee)
    setFormData({
      first_name: employee.first_name,
      last_name: employee.last_name,
      email: employee.email,
      password: '',
      role: employee.role,
      department_ids: (employee.departments || []).map(d => String(d.id))
    })
    setEditModalOpen(true)
  }

  // Open delete modal
  const openDeleteModal = (employee: User) => {
    setSelectedEmployee(employee)
    setDeleteModalOpen(true)
  }

  // Open password change modal
  const openPasswordModal = (employee: User) => {
    setSelectedEmployee(employee)
    setPasswordModalOpen(true)
  }

  return {
    // Modal states
    createModalOpen,
    editModalOpen,
    deleteModalOpen,
    passwordModalOpen,
    selectedEmployee,

    // Form data
    formData,
    passwordData,

    // Setters
    setCreateModalOpen,
    setEditModalOpen,
    setDeleteModalOpen,
    setPasswordModalOpen,
    setSelectedEmployee,
    setFormData,
    setPasswordData,

    // Handlers
    handleCreateEmployee,
    handleEditEmployee,
    handleDeleteEmployee,
    handleChangePassword,
    openEditModal,
    openDeleteModal,
    openPasswordModal
  }
}
