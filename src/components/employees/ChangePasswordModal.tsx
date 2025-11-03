/**
 * ChangePasswordModal Component - Modal for changing employee password
 */

import React, { useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Box,
  InputAdornment
} from '@mui/material'

import { Close as CloseIcon, Visibility, VisibilityOff } from '@mui/icons-material'

import CustomTextField from '@core/components/mui/TextField'

import type { User } from '@/types/serviceTypes'

interface ChangePasswordModalProps {
  open: boolean
  employee: User | null
  passwordData: {
    current_password: string
    new_password: string
    confirm_password: string
  }
  onClose: () => void
  onSubmit: () => void
  onPasswordDataChange: (data: { current_password: string; new_password: string; confirm_password: string }) => void
  showCurrentPassword?: boolean // If false, hide current password field (for admin)
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  open,
  passwordData,
  onClose,
  onSubmit,
  onPasswordDataChange,
  showCurrentPassword: showCurrentPasswordField = true
}) => {
  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    onPasswordDataChange({ ...passwordData, [field]: value })
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 600
        }}
      >
        Change Password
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, pt: 1 }}>
          {showCurrentPasswordField && (
            <CustomTextField
              label='Current Password'
              placeholder='············'
              type={showCurrentPassword ? 'text' : 'password'}
              value={passwordData.current_password}
              onChange={e => handleInputChange('current_password', e.target.value)}
              fullWidth
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton onClick={() => setShowCurrentPassword(!showCurrentPassword)} edge='end'>
                      {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          )}
          <CustomTextField
            label='New Password'
            placeholder='············'
            type={showNewPassword ? 'text' : 'password'}
            value={passwordData.new_password}
            onChange={e => handleInputChange('new_password', e.target.value)}
            fullWidth
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge='end'>
                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
          <CustomTextField
            label='Confirm New Password'
            placeholder='············'
            type={showConfirmPassword ? 'text' : 'password'}
            value={passwordData.confirm_password}
            onChange={e => handleInputChange('confirm_password', e.target.value)}
            fullWidth
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge='end'>
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='outlined' color='error'>
          Cancel
        </Button>
        <Button onClick={onSubmit} variant='contained'>
          Change Password
        </Button>
      </DialogActions>
    </Dialog>
  )
}
