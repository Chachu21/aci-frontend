/**
 * LogoutConfirmModal Component - Modal for confirming user logout
 */

import React from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  CircularProgress
} from '@mui/material'

import { Close as CloseIcon, Logout as LogoutIcon } from '@mui/icons-material'

interface LogoutConfirmModalProps {
  open: boolean
  userName?: string
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  open,
  userName,
  loading = false,
  onClose,
  onConfirm
}) => {
  const handleClose = loading ? undefined : onClose

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 600
        }}
      >
        Confirm Logout
        <IconButton
          onClick={onClose}
          size='small'
          disabled={loading}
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              backgroundColor: 'error.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <LogoutIcon sx={{ color: 'error.main', fontSize: 28 }} />
          </Box>
          <Typography variant='body1'>
            {userName ? `Are you sure you want to logout, ${userName}?` : 'Are you sure you want to logout?'}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant='outlined' color='inherit' disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant='contained'
          color='error'
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color='inherit' /> : <LogoutIcon />}
        >
          {loading ? 'Logging out...' : 'Logout'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default LogoutConfirmModal
