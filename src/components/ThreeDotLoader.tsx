/**
 * Three Dot Loader Component
 * A reusable loading animation with three pulsing dots using primary color
 */

'use client'

import React from 'react'

import { Box } from '@mui/material'
import { useTheme } from '@mui/material/styles'

interface ThreeDotLoaderProps {
  dotSize?: number

  /**
   * Gap between dots in theme spacing units
   * @default 0.5
   */

  gap?: number

  /**
   * Custom color (if not provided, uses theme primary color)
   */
  color?: string
}

const ThreeDotLoader: React.FC<ThreeDotLoaderProps> = ({ dotSize = 16, gap = 1, color }) => {
  const theme = useTheme()
  const dotColor = color || theme.palette.primary.main

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap,
        justifyContent: 'center'
      }}
    >
      {[0, 1, 2].map(index => (
        <Box
          key={index}
          sx={{
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            backgroundColor: dotColor,
            animation: 'pulse 1.4s ease-in-out infinite',
            animationDelay: `${index * 0.2}s`,
            '@keyframes pulse': {
              '0%, 80%, 100%': {
                transform: 'scale(0.8)',
                opacity: 0.5
              },
              '40%': {
                transform: 'scale(1)',
                opacity: 1
              }
            }
          }}
        />
      ))}
    </Box>
  )
}

export default ThreeDotLoader
