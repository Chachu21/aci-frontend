/**
 * EmployeeModal Component - Modal for creating and editing employees
 */

import React from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Button,
  IconButton,
  Box,
  Grid,
  InputAdornment,
  Chip,
  Tooltip
} from '@mui/material'
import Autocomplete from '@mui/material/Autocomplete'
import { Close as CloseIcon, Visibility, VisibilityOff } from '@mui/icons-material'

// eslint-disable-next-line import/no-unresolved
import CustomTextField from '@core/components/mui/TextField'

import type { UserInput } from '@/types/serviceTypes'
import { useDepartments } from '../../hooks/useDepartments'
import type { Department } from '@/types/departmentType'

type EmployeeModalMode = 'create' | 'edit'

interface EmployeeModalProps {
  open: boolean
  mode: EmployeeModalMode
  formData: UserInput
  onClose: () => void
  onSubmit: () => void
  onFormDataChange: (data: UserInput) => void
}

export const EmployeeModal: React.FC<EmployeeModalProps> = ({
  open,
  mode,
  formData,
  onClose,
  onSubmit,
  onFormDataChange
}) => {
  const [firstNameError, setFirstNameError] = React.useState<string>('')
  const [lastNameError, setLastNameError] = React.useState<string>('')
  const [emailError, setEmailError] = React.useState<string>('')
  const [passwordError, setPasswordError] = React.useState<string>('')
  const [roleError, setRoleError] = React.useState<string>('')
  const [showPassword, setShowPassword] = React.useState(false)

  // Departments
  const { departments } = useDepartments()
  const selectedDepartmentIds = React.useMemo(() => formData.department_ids || [], [formData.department_ids])

  const selectedDepartments: Department[] = React.useMemo(
    () => departments.filter(d => selectedDepartmentIds.includes(String(d.id))),
    [departments, selectedDepartmentIds]
  )

  // Reset errors when modal is opened or closed
  React.useEffect(() => {
    if (open) {
      setFirstNameError('')
      setLastNameError('')
      setEmailError('')
      setPasswordError('')
      setRoleError('')
      setShowPassword(false)
    }
  }, [open])

  // Email validation function
  const validateEmail = (email: string): string => {
    if (!email) {
      return 'Email is required'
    }

    // RFC 5322 compliant regex
    const emailRegex =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/

    if (!emailRegex.test(email.toLowerCase())) {
      return 'Please enter a valid email address'
    }

    return ''
  }

  // Password validation function
  const validatePassword = (password: string): string => {
    if (!password) {
      return 'Password is required'
    }

    if (password.length < 4) {
      return 'Password must be at least 4 characters long'
    }

    return ''
  }

  const handleInputChange = (field: keyof UserInput, value: string) => {
    // Validate email in real-time
    if (field === 'email') {
      const error = validateEmail(value)

      setEmailError(error)
    }

    // Validate password in real-time (only for create mode)
    if (field === 'password' && mode === 'create') {
      const error = validatePassword(value)

      setPasswordError(error)
    }

    onFormDataChange({ ...formData, [field]: value })
  }

  const handleDepartmentsChange = (_: unknown, newDepartments: Department[]) => {
    const ids = newDepartments.map(d => String(d.id))

    onFormDataChange({ ...formData, department_ids: ids })
  }

  const handleSubmit = () => {
    console.log('handleSubmit called with formData:', formData)

    // Validate all fields
    const firstNameErr = !formData.first_name.trim() ? 'First name is required' : ''
    const lastNameErr = !formData.last_name.trim() ? 'Last name is required' : ''
    const emailValidationError = validateEmail(formData.email)
    const passwordValidationError = mode === 'create' ? validatePassword(formData.password) : ''
    const roleErr = !formData.role.trim() ? 'Role is required' : ''

    setFirstNameError(firstNameErr)
    setLastNameError(lastNameErr)
    setEmailError(emailValidationError)
    setPasswordError(passwordValidationError)
    setRoleError(roleErr)

    console.log('Validation errors:', {
      firstNameErr,
      lastNameErr,
      emailValidationError,
      passwordValidationError,
      roleErr
    })

    if (!firstNameErr && !lastNameErr && !emailValidationError && !passwordValidationError && !roleErr) {
      console.log('Calling onSubmit...')
      onSubmit()
    } else {
      console.log('Validation failed, not submitting')
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 600
        }}
      >
        {mode === 'create' ? 'Add New Employee' : 'Edit Employee'}
        <IconButton
          onClick={onClose}
          size='small'
          sx={{
            color: 'text.secondary',
            '&:hover': {
              backgroundColor: 'action.hover'
            }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Name Fields */}
          <Grid container spacing={3} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                label='First Name'
                placeholder='Enter first name'
                value={formData.first_name}
                onChange={e => {
                  if (firstNameError) setFirstNameError('')
                  handleInputChange('first_name', e.target.value)
                }}
                fullWidth
                required
                error={!!firstNameError}
                helperText={firstNameError}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                label='Last Name'
                placeholder='Enter last name'
                value={formData.last_name}
                onChange={e => {
                  if (lastNameError) setLastNameError('')
                  handleInputChange('last_name', e.target.value)
                }}
                fullWidth
                required
                error={!!lastNameError}
                helperText={lastNameError}
              />
            </Grid>
          </Grid>

          {/* Email Field */}
          <CustomTextField
            label='Email Address'
            placeholder='Enter email address'
            type='email'
            value={formData.email}
            onChange={e => handleInputChange('email', e.target.value)}
            fullWidth
            required
            error={!!emailError}
            helperText={emailError}
          />

          {/* Password Field - Only show for create mode */}
          {mode === 'create' && (
            <CustomTextField
              label='Password'
              placeholder='············'
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={e => {
                if (passwordError) setPasswordError('')
                handleInputChange('password', e.target.value)
              }}
              fullWidth
              required
              error={!!passwordError}
              helperText={passwordError}
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge='end'>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          )}

          {/* Role Field */}
          <CustomTextField
            select
            label='Role'
            placeholder='Enter role'
            value={formData.role}
            onChange={e => {
              if (roleError) setRoleError('')
              handleInputChange('role', e.target.value)
            }}
            fullWidth
            required
            error={!!roleError}
            helperText={roleError}
          >
            <MenuItem value='employee'>Employee</MenuItem>
            <MenuItem value='admin'>Admin</MenuItem>
          </CustomTextField>

          {/* Departments Field */}
          <Autocomplete
            multiple
            options={departments}
            getOptionLabel={option => (typeof option === 'string' ? option : option?.name || '')}
            isOptionEqualToValue={(option, value) => String(option.id) === String(value.id)}
            value={selectedDepartments}
            onChange={handleDepartmentsChange}
            renderOption={(props, option) => {
              const { key, ...restProps } = props
              const department = option as Department

              return (
                <li key={key} {...restProps}>
                  <Tooltip title={department?.description || ''} arrow>
                    <span>{department?.name || ''}</span>
                  </Tooltip>
                </li>
              )
            }}
            renderTags={(value, getTagProps) => {
              const safe = Array.isArray(value) ? value : []

              return safe.filter(Boolean).map((raw, index) => {
                const dep = raw as any as Partial<Department>
                const key = dep?.id ? String(dep.id) : String(index)
                const label = typeof dep?.name === 'string' && dep.name.length > 0 ? dep.name : 'Department'
                const description = typeof dep?.description === 'string' ? dep.description : ''

                const tagProps = getTagProps({ index }) as any
                const { key: chipKey, ...chipProps } = tagProps

                const chip = (
                  <Chip
                    {...chipProps}
                    label={label}
                    variant='outlined'
                    size='small'
                    sx={{ borderRadius: '9999px', px: 1 }}
                  />
                )

                if (description) {
                  return (
                    <Tooltip key={key || chipKey} title={description} arrow>
                      <span>{chip}</span>
                    </Tooltip>
                  )
                }

                return <span key={key || chipKey}>{chip}</span>
              })
            }}
            renderInput={params => (
              <CustomTextField {...params} label='Departments' placeholder='Select departments' fullWidth />
            )}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='outlined' color='error'>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant='contained'>
          {mode === 'create' ? 'Create Employee' : 'Update Employee'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
