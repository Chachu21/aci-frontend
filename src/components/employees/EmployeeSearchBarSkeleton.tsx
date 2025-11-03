/**
 * EmployeeSearchBarSkeleton Component - Skeleton loader for the search bar
 */

import React from 'react'

import { Box, Skeleton } from '@mui/material'

export const EmployeeSearchBarSkeleton: React.FC = () => {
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
      <Skeleton
        variant='rectangular'
        height={40}
        sx={{
          borderRadius: 1,
          width: { xs: '100%', sm: 320 }
        }}
      />
      <Skeleton
        variant='rectangular'
        height={40}
        sx={{
          borderRadius: 1,
          width: { xs: '100%', sm: 110 }
        }}
      />
    </Box>
  )
}
