import React, { useMemo } from 'react'

import {
  Box,
  Button,
  Typography,
  Chip,
  IconButton,
  TextField,
  MenuItem,
  InputAdornment,
  CircularProgress,
  Card,
  CardContent
} from '@mui/material'
import { Search as SearchIcon, Clear as ClearIcon } from '@mui/icons-material'

import { flexRender, getCoreRowModel, useReactTable, createColumnHelper } from '@tanstack/react-table'

// Style Imports (match EmployeeTableNew styles)
import styles from '../../@core/styles/table.module.css'

// Type Imports
import type { Department } from '@/types/departmentType'
// eslint-disable-next-line import/no-unresolved
import CustomTextField from '@/@core/components/mui/TextField'
// eslint-disable-next-line import/no-unresolved
import { EmployeeTableSkeleton } from '@/components/employees'

type Props = {
  departments: Department[]
  page: number
  rowsPerPage: number
  totalCount: number
  searchTerm: string
  searchLoading?: boolean
  refreshLoading?: boolean
  onPageChange: (event: unknown, newPage: number) => void
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onClearSearch: () => void
  onEditDepartment: (dept: Department) => void
  onDeleteDepartment: (dept: Department) => void
  onAddDepartment: () => void
}

const columnHelper = createColumnHelper<Department>()

export const DepartmentTable: React.FC<Props> = ({
  departments,
  page,
  rowsPerPage,
  totalCount,
  searchTerm,
  searchLoading = false,
  refreshLoading = false,
  onPageChange,
  onRowsPerPageChange,
  onSearchChange,
  onClearSearch,
  onEditDepartment,
  onDeleteDepartment,
  onAddDepartment
}) => {
  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: '#',
        cell: info => {
          const rowIndex = info.row.index

          return <span>{page * rowsPerPage + rowIndex + 1}</span>
        }
      }),
      columnHelper.accessor('name', {
        header: 'Name',
        cell: info => {
          //   const dept = info.row.original

          return <span>{info.getValue() as string}</span>
        }
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        cell: info => {
          const description = info.getValue() ? (info.getValue() as string) : '-'

          return (
            <Box
              sx={{
                maxWidth: '350px',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                whiteSpace: 'normal',
                lineHeight: 1.5
              }}
            >
              {description}
            </Box>
          )
        }
      }),
      columnHelper.accessor('resources', {
        header: 'Resources',
        cell: info => {
          //   const dept = info.row.original
          const resources = (info.getValue() as string[]) || []

          if (!resources.length) {
            return (
              <Typography variant='body2' color='text.disabled'>
                -
              </Typography>
            )
          }

          return (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {resources.map((res, idx) => (
                <Chip key={idx} label={res} variant='outlined' size='small' sx={{ borderRadius: '9999px', px: 1 }} />
              ))}
            </Box>
          )
        }
      }),
      columnHelper.accessor('created_at', {
        header: 'Created',
        cell: info => (info.getValue() ? new Date(info.getValue() as any).toLocaleDateString() : '-')
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: info => {
          const dept = info.row.original

          return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconButton onClick={() => onDeleteDepartment(dept)} title='Delete department'>
                <i className='bx-trash text-textSecondary' />
              </IconButton>
              <IconButton onClick={() => onEditDepartment(dept)} title='Edit department'>
                <i className='bx-edit text-textSecondary' />
              </IconButton>
            </Box>
          )
        }
      })
    ],
    [onEditDepartment, onDeleteDepartment, page, rowsPerPage]
  )

  const table = useReactTable({ data: departments, columns, getCoreRowModel: getCoreRowModel() })

  return (
    <Card>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <Typography className='text-2xl font-bold'>Departments</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            onClick={onAddDepartment}
            variant='contained'
            startIcon={<i className='bx-plus' />}
            className='max-sm:is-full'
          >
            Add Department
          </Button>
        </Box>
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
            placeholder='Search departments...'
            value={searchTerm}
            onChange={onSearchChange}
            size='small'
            sx={{ minWidth: '250px', width: '100%' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  {searchTerm?.trim() && searchLoading ? <CircularProgress size={18} /> : <SearchIcon />}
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
            startIcon={refreshLoading ? <CircularProgress size={16} /> : <i className='bx-refresh' />}
            onClick={onRefresh}
            disabled={refreshLoading}
            size='small'
          >
            Refresh
          </Button> */}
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
                    {headerGroup.headers.map(header => (
                      <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {departments.length === 0 ? (
                  <tr>
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                      No departments found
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
          {`Showing ${departments.length === 0 ? 0 : page * rowsPerPage + 1} to ${Math.min(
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
    </Card>
  )
}

export default DepartmentTable
