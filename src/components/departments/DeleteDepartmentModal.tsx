import React from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, IconButton } from '@mui/material'
import { Close as CloseIcon } from '@mui/icons-material'

import type { Department } from '@/types/departmentType'

type Props = {
  open: boolean
  department: Department | null
  onClose: () => void
  onConfirm: () => void
}

export const DeleteDepartmentModal: React.FC<Props> = ({ open, department, onClose, onConfirm }) => {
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
          Are you sure you want to delete department &quot;{department?.name}&quot;? This action cannot be undone.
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

export default DeleteDepartmentModal
