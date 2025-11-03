/**
 * EmployeeSearchBar Component - Handles employee search functionality
 */

import React from 'react'

import { Box, TextField, InputAdornment, IconButton, CircularProgress } from '@mui/material'
import { Search as SearchIcon, Clear as ClearIcon } from '@mui/icons-material'

interface EmployeeSearchBarProps {
  searchTerm: string
  searchLoading: boolean
  filteredEmployeesCount: number
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onClearSearch: () => void
  onRefresh: () => void
  refreshLoading: boolean
}

export const EmployeeSearchBar: React.FC<EmployeeSearchBarProps> = ({
  searchTerm,
  searchLoading,
  onSearchChange,
  onClearSearch,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        alignItems: 'center',
        justifyContent: 'flex-end',
        flexWrap: 'wrap',
        flexDirection: { xs: 'column', sm: 'row' },
        mb: 3
      }}
    >
      <TextField
        placeholder='Search employees...'
        value={searchTerm}
        onChange={onSearchChange}
        variant='outlined'
        size='small'
        sx={{
          width: { xs: '100%', sm: '320px' },
          maxWidth: { xs: '100%', sm: 'none' }
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              {searchLoading ? <CircularProgress size={18} /> : <SearchIcon />}
            </InputAdornment>
          ),
          endAdornment: searchTerm && (
            <InputAdornment position='end'>
              <IconButton onClick={onClearSearch} edge='end' size='small'>
                <ClearIcon fontSize='small' />
              </IconButton>
            </InputAdornment>
          )
        }}
      />
      {/* <Button
        variant='outlined'
        startIcon={refreshLoading ? <CircularProgress size={16} /> : <RefreshIcon />}
        onClick={onRefresh}
        disabled={refreshLoading}
        size='small'
      >
        Refresh
      </Button> */}
    </Box>
  )
}
