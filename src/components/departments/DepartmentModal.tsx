import React, { useEffect, useState } from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Box, Grid, Chip } from '@mui/material'
import Autocomplete from '@mui/material/Autocomplete'
import { Close as CloseIcon } from '@mui/icons-material'

// eslint-disable-next-line import/no-unresolved
import CustomTextField from '@core/components/mui/TextField'

import type { Department, DepartmentInput } from '@/types/departmentType'
import { getAllResourcePaths, getMenuResourceConfig } from '@/constants/menuResources'

type Mode = 'create' | 'edit'

type Props = {
  open: boolean
  mode: Mode
  department: Department | null
  onClose: () => void
  onSubmit: (payload: Partial<Department>) => Promise<void>
}

export const DepartmentModal: React.FC<Props> = ({ open, mode, department, onClose, onSubmit }) => {
  const [form, setForm] = useState<DepartmentInput>({ name: '', description: '', resources: [] })

  useEffect(() => {
    if (mode === 'edit' && department) {
      setForm({
        name: department.name || '',
        description: department.description || '',
        resources: department.resources || []
      })
    } else {
      setForm({ name: '', description: '', resources: [] })
    }
  }, [mode, department])

  const handleSubmit = async () => {
    await onSubmit(form)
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
        {mode === 'create' ? 'Add Department' : 'Edit Department'}
        <IconButton
          onClick={onClose}
          size='small'
          sx={{ color: 'text.secondary', '&:hover': { backgroundColor: 'action.hover' } }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Grid container spacing={3} sx={{ pt: 1 }}>
            <Grid item xs={12}>
              <CustomTextField
                label='Name'
                placeholder='Enter department name'
                value={form.name}
                onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                fullWidth
                required
              />
            </Grid>

            <Grid item xs={12}>
              <CustomTextField
                label='Description'
                placeholder='Optional description'
                value={form.description}
                onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                multiple
                options={getAllResourcePaths()}
                value={form.resources || []}
                onChange={(_, newValue) => setForm(prev => ({ ...prev, resources: newValue }))}
                getOptionLabel={option => {
                  const config = getMenuResourceConfig(option)

                  return config ? config.label : option
                }}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => {
                    const config = getMenuResourceConfig(option)
                    const label = config ? config.label : option

                    return (
                      <Chip
                        {...getTagProps({ index })}
                        key={option}
                        label={label}
                        variant='outlined'
                        size='small'
                        sx={{ borderRadius: '9999px', px: 1 }}
                      />
                    )
                  })
                }
                renderInput={params => (
                  <CustomTextField
                    {...params}
                    label='Resources'
                    placeholder='Select sidebar menu resources'
                    fullWidth
                  />
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant='outlined' color='error'>
          Cancel
        </Button>
        <Button variant='contained' onClick={handleSubmit}>
          {mode === 'create' ? 'Create' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DepartmentModal
