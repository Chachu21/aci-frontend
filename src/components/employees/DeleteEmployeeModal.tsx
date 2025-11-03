/**
 * DeleteEmployeeModal Component - Modal for confirming employee deletion
 */

import React from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Typography } from '@mui/material'

import { Close as CloseIcon } from '@mui/icons-material'

import type { User } from '@/types/serviceTypes'

interface DeleteEmployeeModalProps {
  open: boolean
  employee: User | null
  onClose: () => void
  onConfirm: () => void
}

export const DeleteEmployeeModal: React.FC<DeleteEmployeeModalProps> = ({ open, employee, onClose, onConfirm }) => {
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
        Confirm Delete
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
        <Typography variant='body1'>
          Are you sure you want to delete user &quot;{employee?.first_name} {employee?.last_name}
          &quot;? This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='outlined' color='error'>
          Cancel
        </Button>
        <Button onClick={onConfirm} variant='contained' color='error'>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  )
}
