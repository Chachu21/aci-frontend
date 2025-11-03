'use client'

// React Imports
import React, { useState, useEffect } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Divider from '@mui/material/Divider'

// Core Components
// Icon Imports
import { Lock as LockIcon } from '@mui/icons-material'

// @ts-ignore - Path alias resolution issue
import CustomTabList from '@core/components/mui/TabList'
import CustomTextField from '@core/components/mui/TextField'



// Components
import { ChangePasswordModal } from '@/components/employees/ChangePasswordModal'

// Redux Imports
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { updateUser, changeUserPassword } from '@/store/slices/userSlice'
import { cookieUtils } from '@/utils/cookieUtils'

const ProfilePage = () => {
  // Get current user from Redux
  const currentUser = useAppSelector(state => state.auth.user)
  const dispatch = useAppDispatch()

  // State management
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('account')

  // Form states for edit
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: ''
  })

  // Form states for password change
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  // Form errors
  const [errors, setErrors] = useState<Record<string, string>>({})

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

  // Initialize form data when user is available
  useEffect(() => {
    if (currentUser) {
      setFormData({
        first_name: currentUser.first_name || '',
        last_name: currentUser.last_name || '',
        email: currentUser.email || '',
        role: currentUser.role || ''
      })
    }
  }, [currentUser])

  // Sync formData when currentUser changes (especially after updates)
  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        first_name: currentUser.first_name || prev.first_name,
        last_name: currentUser.last_name || prev.last_name,
        email: currentUser.email || prev.email,
        role: currentUser.role || prev.role
      }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.first_name, currentUser?.last_name, currentUser?.email, currentUser?.role])

  // Handle edit form input changes
  const handleEditChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }))
    }
  }

  // Validate edit form
  const validateEditForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required'
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  // Validate password form
  const validatePasswordForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Only require current password if user is not admin
    if (currentUser?.role !== 'admin' && !passwordData.current_password.trim()) {
      newErrors.current_password = 'Current password is required'
    }

    if (!passwordData.new_password.trim()) {
      newErrors.new_password = 'New password is required'
    } else if (passwordData.new_password.length < 6) {
      newErrors.new_password = 'Password must be at least 6 characters'
    }

    if (!passwordData.confirm_password.trim()) {
      newErrors.confirm_password = 'Please confirm your new password'
    } else if (passwordData.new_password !== passwordData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  // Handle edit submit
  const handleEditSubmit = async () => {
    if (!validateEditForm() || !currentUser) return

    try {
      const result = await dispatch(
        updateUser({
          id: currentUser.id,
          userData: {
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email
          }
        })
      ).unwrap()

      // Update formData with the result to reflect the latest data
      if (result && typeof result === 'object' && 'first_name' in result) {
        const updatedUser = result as typeof currentUser

        setFormData({
          first_name: updatedUser.first_name || formData.first_name,
          last_name: updatedUser.last_name || formData.last_name,
          email: updatedUser.email || formData.email,
          role: updatedUser.role || formData.role
        })

        // Update the cookie with the new user data so it persists on refresh
        const rememberMe = cookieUtils.getRememberMe()

        cookieUtils.setUserData(updatedUser, rememberMe)
        console.log('Updated cookie with new user data')
      }

      showToast('Profile updated successfully!', 'success')
    } catch (error: any) {
      showToast(error.message || 'Failed to update profile', 'error')
    }
  }

  // Handle password change submit
  const handlePasswordSubmit = async () => {
    if (!validatePasswordForm() || !currentUser) return

    try {
      // For admin users, don't send current_password
      const payload: { current_password?: string; new_password: string } = {
        new_password: passwordData.new_password
      }

      // Only include current_password if user is not admin
      if (currentUser.role !== 'admin') {
        payload.current_password = passwordData.current_password
      }

      await dispatch(
        changeUserPassword({
          id: currentUser.id,
          passwordData: payload
        })
      ).unwrap()

      // Reset form and close modal
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      })
      setIsPasswordModalOpen(false)

      showToast('Password changed successfully!', 'success')
    } catch (error: any) {
      showToast(error.message || 'Failed to change password', 'error')
    }
  }

  // Toast helpers
  const showToast = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({
      open: true,
      message,
      severity
    })
  }

  const handleCloseToast = () => {
    setToast(prev => ({ ...prev, open: false }))
  }

  const handleTabChange = (_event: React.SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  if (!currentUser) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Typography>Loading...</Typography>
      </div>
    )
  }

  return (
    <Box sx={{ p: 6 }}>
      <TabContext value={activeTab}>
        <Box sx={{ mb: 4 }}>
          <CustomTabList onChange={handleTabChange} pill='true' color='primary'>
            <Tab label='Account' value='account' />
            <Tab label='Security' value='security' />
          </CustomTabList>
        </Box>

        <Card>
          <CardContent sx={{ pt: 6 }}>
            <TabPanel value='account' className='p-0'>
              <Box sx={{ display: 'flex', gap: 4, mb: 4 }}>
                {/* Profile Picture */}
                <Box sx={{ flexShrink: 0 }}>
                  <Box
                    component='img'
                    src='/images/avatars/1.png'
                    alt={currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'User'}
                    sx={{
                      width: 150,
                      height: 150,
                      borderRadius: 2,
                      objectFit: 'cover',
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  />
                </Box>

                {/* Upload Buttons */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant='contained' color='primary' sx={{ minHeight: 38, px: 4 }}>
                      Upload New Photo
                    </Button>
                    <Button variant='outlined' sx={{ minHeight: 38, px: 4 }}>
                      Reset
                    </Button>
                  </Box>
                  <Typography variant='caption' color='text.secondary'>
                    Allowed JPG, GIF or PNG. Max size of 800K
                  </Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 4 }} />

              {/* Form Fields */}
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    label='First Name'
                    placeholder='Enter first name'
                    value={formData.first_name}
                    onChange={handleEditChange('first_name')}
                    fullWidth
                    required
                    error={!!errors.first_name}
                    helperText={errors.first_name}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    label='Last Name'
                    placeholder='Enter last name'
                    value={formData.last_name}
                    onChange={handleEditChange('last_name')}
                    fullWidth
                    required
                    error={!!errors.last_name}
                    helperText={errors.last_name}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField
                    label='E-mail'
                    placeholder='Enter email address'
                    type='email'
                    value={formData.email}
                    onChange={handleEditChange('email')}
                    fullWidth
                    required
                    error={!!errors.email}
                    helperText={errors.email}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <CustomTextField label='Position' placeholder='Position' value={formData.role} fullWidth disabled />
                </Grid>
              </Grid>

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 4 }}>
                <Button
                  variant='outlined'
                  onClick={() => {
                    if (currentUser) {
                      setFormData({
                        first_name: currentUser.first_name || '',
                        last_name: currentUser.last_name || '',
                        email: currentUser.email || '',
                        role: currentUser.role || ''
                      })
                    }

                    setErrors({})
                  }}
                  sx={{ minHeight: 38, px: 4 }}
                >
                  Cancel
                </Button>
                <Button variant='contained' color='primary' onClick={handleEditSubmit} sx={{ minHeight: 38, px: 4 }}>
                  Save Changes
                </Button>
              </Box>
            </TabPanel>

            <TabPanel value='security' className='p-0'>
              <Box sx={{ py: 4 }}>
                <Typography variant='h6' sx={{ mb: 4 }}>
                  Change Password
                </Typography>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <LockIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mb: 4 }}>
                    Change your account password
                  </Typography>
                  <Button
                    variant='contained'
                    onClick={() => setIsPasswordModalOpen(true)}
                    startIcon={<LockIcon />}
                    sx={{ minHeight: 38, px: 4 }}
                  >
                    Change Password
                  </Button>
                </Box>
              </Box>
            </TabPanel>
          </CardContent>
        </Card>
      </TabContext>

      {/* Change Password Modal */}
      <ChangePasswordModal
        open={isPasswordModalOpen}
        employee={null}
        passwordData={passwordData}
        onClose={() => {
          setIsPasswordModalOpen(false)
          setPasswordData({
            current_password: '',
            new_password: '',
            confirm_password: ''
          })
          setErrors({})
        }}
        onSubmit={handlePasswordSubmit}
        onPasswordDataChange={data => setPasswordData(data)}
        showCurrentPassword={currentUser?.role !== 'admin'}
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
  )
}

export default ProfilePage
