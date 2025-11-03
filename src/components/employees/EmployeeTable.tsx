/**
 * EmployeeTable Component - Displays the employee data in a table format
 */

import React from 'react'

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Switch,
  TablePagination,
  Tooltip,
  Box,
  Typography
} from '@mui/material'

import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Lock as LockIcon,
  ArrowUpward,
  ArrowDownward
} from '@mui/icons-material'

import type { User } from '@/types/serviceTypes'

interface EmployeeTableProps {
  employees: User[]
  page: number
  rowsPerPage: number
  totalCount: number
  sortOrder: 'asc' | 'desc'
  sortField: string
  onPageChange: (event: unknown, newPage: number) => void
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onStatusToggle: (employee: User) => void
  onEditEmployee: (employee: User) => void
  onDeleteEmployee: (employee: User) => void
  onChangePassword: (employee: User) => void
  onSort: (field: string) => void
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  page,
  rowsPerPage,
  totalCount,
  sortOrder,
  sortField,
  onPageChange,
  onRowsPerPageChange,
  onStatusToggle,
  onEditEmployee,
  onDeleteEmployee,
  onChangePassword,
  onSort
}) => {
  return (
    <>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          border: 'none',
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
          },
          boxShadow: 'none'
        }}
      >
        <Table sx={{ minWidth: 700, boxShadow: 'none', border: 'none' }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', width: 80 }}>No.</TableCell>
              <TableCell
                sx={{
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
                onClick={e => {
                  e.stopPropagation()
                  onSort('name')
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Name</span>
                  <Box sx={{ display: 'flex', flexDirection: 'column', ml: 0.5 }}>
                    <ArrowUpward
                      sx={{
                        fontSize: 12,
                        opacity: sortField === 'name' && sortOrder === 'asc' ? 1 : 0.3,
                        transition: 'opacity 0.2s'
                      }}
                    />
                    <ArrowDownward
                      sx={{
                        fontSize: 12,
                        opacity: sortField === 'name' && sortOrder === 'desc' ? 1 : 0.3,
                        transition: 'opacity 0.2s'
                      }}
                    />
                  </Box>
                </Box>
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
                onClick={e => {
                  e.stopPropagation()
                  onSort('email')
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Email</span>
                  <Box sx={{ display: 'flex', flexDirection: 'column', ml: 0.5 }}>
                    <ArrowUpward
                      sx={{
                        fontSize: 12,
                        opacity: sortField === 'email' && sortOrder === 'asc' ? 1 : 0.3,
                        transition: 'opacity 0.2s'
                      }}
                    />
                    <ArrowDownward
                      sx={{
                        fontSize: 12,
                        opacity: sortField === 'email' && sortOrder === 'desc' ? 1 : 0.3,
                        transition: 'opacity 0.2s'
                      }}
                    />
                  </Box>
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Role</TableCell>
              <TableCell
                sx={{
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
                onClick={e => {
                  e.stopPropagation()
                  onSort('status')
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Status</span>
                  <Box sx={{ display: 'flex', flexDirection: 'column', ml: 0.5 }}>
                    <ArrowUpward
                      sx={{
                        fontSize: 12,
                        opacity: sortField === 'status' && sortOrder === 'asc' ? 1 : 0.3,
                        transition: 'opacity 0.2s'
                      }}
                    />
                    <ArrowDownward
                      sx={{
                        fontSize: 12,
                        opacity: sortField === 'status' && sortOrder === 'desc' ? 1 : 0.3,
                        transition: 'opacity 0.2s'
                      }}
                    />
                  </Box>
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Created</TableCell>
              <TableCell align='center' sx={{ fontWeight: 'bold' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align='center' sx={{ py: 4 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <Typography variant='h6' color='text.secondary'>
                      No employees found
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      Try adjusting your search criteria or add a new employee
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              employees.map((employee, index) => (
                <TableRow key={employee.id}>
                  <TableCell sx={{ fontWeight: 'medium', color: 'text.secondary' }}>
                    {page * rowsPerPage + index + 1}
                  </TableCell>
                  <TableCell>
                    {employee.first_name} {employee.last_name}
                  </TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>{employee.role}</TableCell>
                  <TableCell>
                    <Switch
                      checked={employee.status}
                      onChange={e => {
                        e.stopPropagation()
                        onStatusToggle(employee)
                      }}
                      color='primary'
                    />
                  </TableCell>
                  <TableCell>{new Date(employee.created_at).toLocaleDateString()}</TableCell>
                  <TableCell align='center'>
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Tooltip title='Edit User'>
                        <IconButton size='small' onClick={() => onEditEmployee(employee)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title='Change Password'>
                        <IconButton size='small' onClick={() => onChangePassword(employee)}>
                          <LockIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title='Delete User'>
                        <IconButton size='small' onClick={() => onDeleteEmployee(employee)} color='error'>
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 15, 25]}
        component='div'
        count={totalCount}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    </>
  )
}
