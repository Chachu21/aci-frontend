/**
 * EmployeeTableSkeleton Component - Skeleton loader that matches the real table UI
 */

import React from 'react'

import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Skeleton, Box } from '@mui/material'

interface EmployeeTableSkeletonProps {
  rowsPerPage?: number
}

export const EmployeeTableSkeleton: React.FC<EmployeeTableSkeletonProps> = ({ rowsPerPage = 5 }) => {
  return (
    <>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          '&::-webkit-scrollbar': {
            height: 8
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'rgba(0,0,0,0.1)',
            borderRadius: 4
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'rgba(0,0,0,0.3)',
            borderRadius: 4,
            '&:hover': {
              backgroundColor: 'rgba(0,0,0,0.5)'
            }
          }
        }}
      >
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', width: 80 }}>No.</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Created</TableCell>
              <TableCell align='center' sx={{ fontWeight: 'bold' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.from({ length: rowsPerPage }).map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Skeleton variant='text' width={20} height={20} />
                </TableCell>
                <TableCell>
                  <Skeleton variant='text' width={120} height={20} />
                </TableCell>
                <TableCell>
                  <Skeleton variant='text' width={180} height={20} />
                </TableCell>
                <TableCell>
                  <Skeleton variant='text' width={80} height={20} />
                </TableCell>
                <TableCell>
                  <Skeleton variant='rectangular' width={40} height={24} sx={{ borderRadius: 1 }} />
                </TableCell>
                <TableCell>
                  <Skeleton variant='text' width={100} height={20} />
                </TableCell>
                <TableCell align='center'>
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                    <Skeleton variant='circular' width={32} height={32} />
                    <Skeleton variant='circular' width={32} height={32} />
                    <Skeleton variant='circular' width={32} height={32} />
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Skeleton */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Skeleton variant='text' width={120} height={20} />
          <Skeleton variant='rectangular' width={60} height={32} sx={{ borderRadius: 1 }} />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Skeleton variant='text' width={80} height={20} />
          <Skeleton variant='circular' width={32} height={32} />
          <Skeleton variant='circular' width={32} height={32} />
        </Box>
      </Box>
    </>
  )
}
