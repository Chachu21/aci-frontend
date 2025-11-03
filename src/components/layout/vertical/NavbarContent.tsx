'use client'

// Third-party Imports
import classnames from 'classnames'

import { Typography } from '@mui/material'

// Component Imports
import ModeDropdown from '@components/layout/shared/ModeDropdown'

import UserDropdown from '@components/layout/shared/UserDropdown'

import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

import NavToggle from './NavToggle'

import { useAuth } from '@/hooks/useAuth'

// Util Imports

const NavbarContent = () => {
  const { user } = useAuth()

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <NavToggle />
        <Typography variant='h4'>welcome {user?.first_name}</Typography>
      </div>
      <div className='flex items-center gap-4'>
        <ModeDropdown />

        <UserDropdown />
      </div>
    </div>
  )
}

export default NavbarContent
