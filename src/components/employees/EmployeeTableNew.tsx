/**
 * EmployeeTable Component - Using TanStack React Table
 * Based on the full version pattern for better table functionality
 */

import React, { useMemo } from 'react'

// MUI Imports
import {
  Box,
  Switch,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
  MenuItem,
  Typography,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText
} from '@mui/material'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// Icon Imports
import { Search as SearchIcon, Clear as ClearIcon, Close as CloseIcon } from '@mui/icons-material'

// Third-party Imports
import classnames from 'classnames'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
  type FilterFn
} from '@tanstack/react-table'

// Define a simple filter function
const fuzzyFilter: FilterFn<any> = () => true

// Style Imports
// eslint-disable-next-line import/no-unresolved
import styles from '@core/styles/table.module.css'

// Type Imports
import type { User } from '@/types/serviceTypes'
// eslint-disable-next-line import/no-unresolved
import CustomTextField from '@/@core/components/mui/TextField'
// eslint-disable-next-line import/no-unresolved
import { EmployeeTableSkeleton } from '@/components/employees'

// Column Helper
const columnHelper = createColumnHelper<User>()

interface EmployeeTableProps {
  employees: User[]
  page: number
  rowsPerPage: number
  totalCount: number
  sortOrder: 'asc' | 'desc'
  sortField: string
  searchTerm: string
  searchLoading: boolean
  onPageChange: (event: unknown, newPage: number) => void
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onStatusToggle: (employee: User) => void
  onEditEmployee: (employee: User) => void
  onDeleteEmployee: (employee: User) => void
  onChangePassword: (employee: User) => void
  onSort: (field: string) => void
  onAddEmployee: () => void
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onClearSearch: () => void
  refreshLoading: boolean
  currentUserId?: string
}

export const EmployeeTableNew: React.FC<EmployeeTableProps> = ({
  employees,
  page,
  rowsPerPage,
  totalCount,
  sortOrder,
  sortField,
  searchTerm,
  searchLoading,
  onPageChange,
  onRowsPerPageChange,
  onStatusToggle,
  onEditEmployee,
  onDeleteEmployee,
  onChangePassword,
  onSort,
  onAddEmployee,
  onSearchChange,
  onClearSearch,
  refreshLoading,
  currentUserId
}) => {
  const [deptDialogOpen, setDeptDialogOpen] = React.useState(false)
  const [deptDialogItems, setDeptDialogItems] = React.useState<NonNullable<User['departments']> | []>([])
  const [deptDialogTitle, setDeptDialogTitle] = React.useState<string>('Departments')

  // Define columns
  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: '#',
        cell: info => {
          const rowIndex = info.row.index

          return <span>{page * rowsPerPage + rowIndex + 1}</span>
        }
      }),
      columnHelper.accessor('first_name', {
        header: 'Name',
        cell: info => {
          const row = info.row.original

          return `${row.first_name} ${row.last_name}`
        }
      }),
      columnHelper.accessor('email', {
        header: 'Email'
      }),
      columnHelper.accessor('role', {
        header: 'Role'
      }),
      columnHelper.display({
        id: 'departments',
        header: 'Departments',
        cell: info => {
          const employee = info.row.original
          const departments = employee.departments || []
          const count = departments.length

          const title = count === 0 ? 'No departments' : departments.map(dep => dep.name).join(', ')

          const handleClick = () => {
            if (count > 0) {
              setDeptDialogItems(departments)
              setDeptDialogTitle(`Departments - ${employee.first_name} ${employee.last_name}`)
              setDeptDialogOpen(true)
            }
          }

          return (
            <Tooltip title={title} arrow>
              <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
                <Typography
                  onClick={handleClick}
                  onMouseEnter={handleClick}
                  sx={{ cursor: count > 0 ? 'pointer' : 'default' }}
                >
                  {count}
                </Typography>
              </Box>
            </Tooltip>
          )
        }
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: info => {
          const employee = info.row.original
          const isCurrentUser = currentUserId === employee.id

          return (
            <Switch
              checked={info.getValue()}
              onChange={e => {
                e.stopPropagation()
                onStatusToggle(employee)
              }}
              disabled={isCurrentUser}
              color='primary'
              size='small'
            />
          )
        }
      }),
      columnHelper.accessor('created_at', {
        header: 'Created',
        cell: info => new Date(info.getValue()).toLocaleDateString()
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: info => {
          const employee = info.row.original
          const isCurrentUser = currentUserId === employee.id

          return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconButton
                onClick={() => onDeleteEmployee(employee)}
                disabled={isCurrentUser}
                title={isCurrentUser ? 'You cannot delete yourself' : 'Delete employee'}
              >
                <i className={`bx-trash ${isCurrentUser ? 'text-textDisabled' : 'text-textSecondary'}`} />
              </IconButton>
              <IconButton onClick={() => onEditEmployee(employee)}>
                <i className='bx-edit text-textSecondary' />
              </IconButton>
              <IconButton onClick={() => onChangePassword(employee)}>
                <i className='bx-lock-alt text-textSecondary' />
              </IconButton>
            </Box>
          )
        }
      })
    ],
    [page, rowsPerPage, currentUserId, onStatusToggle, onEditEmployee, onDeleteEmployee, onChangePassword]
  )

  // Initialize sorting state from props
  const sorting: SortingState = useMemo(() => {
    if (sortField) {
      return [{ id: sortField, desc: sortOrder === 'desc' }]
    }

    return []
  }, [sortField, sortOrder])

  // Create table instance
  const table = useReactTable({
    data: employees,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      sorting,
      pagination: {
        pageIndex: page,
        pageSize: rowsPerPage
      }
    },
    manualSorting: true,
    manualPagination: true,
    pageCount: Math.ceil(totalCount / rowsPerPage)
  })

  return (
    <Card>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <Typography className='text-2xl font-bold'>Employees</Typography>
        <Button
          variant='contained'
          startIcon={<i className='bx-plus' />}
          onClick={onAddEmployee}
          className='max-sm:is-full'
        >
          Add Employee
        </Button>
      </CardContent>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <Typography className='hidden sm:block'>Show</Typography>{' '}
            <CustomTextField
              select
              value={rowsPerPage}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const value = parseInt(e.target.value, 10)

                onRowsPerPageChange({ ...e, target: { ...e.target, value: value.toString() } })
              }}
              className='is-[70px]'
            >
              <MenuItem value='5'>5</MenuItem>
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='15'>15</MenuItem>
              <MenuItem value='25'>25</MenuItem>
            </CustomTextField>
          </div>
        </div>
        <div className='flex flex-col sm:flex-row max-sm:is-full items-start sm:items-center gap-4'>
          <TextField
            placeholder='Search employees...'
            value={searchTerm}
            onChange={onSearchChange}
            size='small'
            sx={{ minWidth: '250px', width: '100%' }}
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
        </div>
      </CardContent>
      <CardContent>
        {/* Table-only skeleton while loading */}
        {refreshLoading ? (
          <EmployeeTableSkeleton rowsPerPage={rowsPerPage} />
        ) : (
          <Box className='overflow-x-auto'>
            <table className={styles.table}>
              <thead>
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => {
                      // Only name, email, and status columns are sortable
                      const sortableColumns = ['first_name', 'email', 'status']
                      const isSortable = sortableColumns.includes(header.column.id)

                      // Map the column ID for sorting (use 'name' for 'first_name' sorting)
                      const columnSortField = header.column.id === 'first_name' ? 'name' : header.column.id

                      return (
                        <th key={header.id} align={header.id === 'actions' ? 'center' : 'left'}>
                          {header.isPlaceholder ? null : (
                            <div
                              className={classnames({
                                'flex items-center gap-1 cursor-pointer select-none': isSortable,
                                'cursor-default': !isSortable
                              })}
                              onClick={() => {
                                if (isSortable) {
                                  onSort(columnSortField)
                                }
                              }}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {isSortable &&
                                (() => {
                                  const isCurrentlySorted = sortField === columnSortField
                                  const sortDirection = isCurrentlySorted ? sortOrder : null

                                  return (
                                    <Box sx={{ ml: 0.5 }}>
                                      <i
                                        className={classnames('text-xl', {
                                          'bx-chevron-up': sortDirection === 'asc',
                                          'bx-chevron-down': sortDirection === 'desc',
                                          'bx-chevron-down invisible': !sortDirection
                                        })}
                                      />
                                    </Box>
                                  )
                                })()}
                            </div>
                          )}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      No employees found
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map(row => (
                    <tr key={row.id}>
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Box>
        )}
      </CardContent>
      <div className='flex justify-between items-center flex-wrap pli-6 plb-[12.5px] gap-2'>
        <Typography color='text.disabled'>
          {`Showing ${employees.length === 0 ? 0 : page * rowsPerPage + 1} to ${Math.min(
            (page + 1) * rowsPerPage,
            totalCount
          )} of ${totalCount} entries`}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            disabled={page === 0}
            onClick={() => onPageChange(null as any, 0)}
            size='small'
            sx={{ minWidth: 'auto', px: 1 }}
            className='cursor-pointer'
          >
            <i className='bx-first-page' />
          </Button>
          <Button
            disabled={page === 0}
            onClick={() => onPageChange(null as any, page - 1)}
            size='small'
            sx={{ minWidth: 'auto', px: 1 }}
            className='cursor-pointer'
          >
            <i className='bx-chevron-left' />
          </Button>
          <Typography variant='body2' sx={{ px: 1, minWidth: '50px', textAlign: 'center' }}>
            {page + 1} / {Math.ceil(totalCount / rowsPerPage)}
          </Typography>
          <Button
            disabled={page >= Math.ceil(totalCount / rowsPerPage) - 1}
            onClick={() => onPageChange(null as any, page + 1)}
            size='small'
            sx={{ minWidth: 'auto', px: 1 }}
            className='cursor-pointer'
          >
            <i className='bx-chevron-right' />
          </Button>
          <Button
            disabled={page >= Math.ceil(totalCount / rowsPerPage) - 1}
            onClick={() => onPageChange(null as any, Math.ceil(totalCount / rowsPerPage) - 1)}
            size='small'
            sx={{ minWidth: 'auto', px: 1 }}
            className='cursor-pointer'
          >
            <i className='bx-last-page' />
          </Button>
        </Box>
      </div>
      {/* Departments dialog */}
      <Dialog open={deptDialogOpen} onClose={() => setDeptDialogOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 600,
            marginBottom: 1,
            paddingBottom: 1
          }}
        >
          {deptDialogTitle}
          <IconButton
            onClick={() => setDeptDialogOpen(false)}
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
        <DialogContent sx={{ pt: 1 }}>
          {deptDialogItems.length === 0 ? (
            <Typography variant='body1' color='text.secondary'>
              No departments
            </Typography>
          ) : (
            <List>
              {deptDialogItems.map(dep => (
                <ListItem key={dep.id} disableGutters>
                  <ListItemText
                    primary={dep.name}
                    secondary={dep.description || ''}
                    primaryTypographyProps={{ fontWeight: 500 }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}
