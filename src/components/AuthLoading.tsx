/**
 * Auth Loading Component
 * Specialized loading component for authentication transitions
 */

'use client'

import React from 'react'

import { Box, Typography, Fade, Slide } from '@mui/material'

import LoadingAnimation from './LoadingAnimation'

interface AuthLoadingProps {
  type: 'login' | 'logout' | 'loading'
  message?: string
}

const AuthLoading: React.FC<AuthLoadingProps> = ({ type, message }) => {
  const getLoadingConfig = () => {
    switch (type) {
      case 'login':
        return {
          message: message || 'Signing you in...',
          color: 'primary' as const,
          icon: '🔐',
          variant: 'spinner' as const,
          animationDuration: '1.5s'
        }
      case 'logout':
        return {
          message: message || 'Signing you out...',
          color: 'secondary' as const,
          icon: '👋',
          variant: 'wave' as const,
          animationDuration: '1.2s'
        }
      default:
        return {
          message: message || 'Loading...',
          color: 'primary' as const,
          icon: '⏳',
          variant: 'dots' as const,
          animationDuration: '1.4s'
        }
    }
  }

  const config = getLoadingConfig()

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        backgroundColor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {/* Background animation */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle at 20% 50%, 
            ${config.color === 'primary' ? '#1976d2' : '#9c27b0'}15, 
            transparent 50%), 
            radial-gradient(circle at 80% 20%, 
            ${config.color === 'primary' ? '#1976d2' : '#9c27b0'}10, 
            transparent 50%), 
            radial-gradient(circle at 40% 80%, 
            ${config.color === 'primary' ? '#1976d2' : '#9c27b0'}08, 
            transparent 50%)`,
          animation: 'gradientShift 4s ease-in-out infinite'
        }}
      />

      {/* Floating particles */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            backgroundColor: `${config.color === 'primary' ? '#1976d2' : '#9c27b0'}`,
            opacity: 0.3,
            animation: 'float 6s ease-in-out infinite'
          },
          '&::before': {
            top: '20%',
            left: '20%',
            animationDelay: '0s'
          },
          '&::after': {
            top: '60%',
            right: '20%',
            animationDelay: '3s'
          }
        }}
      />

      {/* Main content */}
      <Slide direction='up' in timeout={600}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            zIndex: 1
          }}
        >
          {/* Icon with animation */}
          <Fade in timeout={800}>
            <Box
              sx={{
                fontSize: '4rem',
                animation: 'bounce 2s ease-in-out infinite',
                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))'
              }}
            >
              {config.icon}
            </Box>
          </Fade>

          {/* Loading animation */}
          <LoadingAnimation message={config.message} color={config.color} size={80} variant={config.variant} />

          {/* Additional context */}
          <Fade in timeout={1400}>
            <Typography
              variant='body2'
              color='text.secondary'
              sx={{
                textAlign: 'center',
                maxWidth: 300,
                opacity: 0.8
              }}
            >
              {type === 'login' && 'Please wait while we authenticate your credentials...'}
              {type === 'logout' && 'Clearing your session and redirecting...'}
              {type === 'loading' && 'Processing your request...'}
            </Typography>
          </Fade>
        </Box>
      </Slide>

      <style jsx global>{`
        @keyframes gradientShift {
          0%,
          100% {
            background-position: 0% 50%;
            opacity: 0.8;
          }
          50% {
            background-position: 100% 50%;
            opacity: 1;
          }
        }

        @keyframes bounce {
          0%,
          20%,
          50%,
          80%,
          100% {
            transform: translateY(0) scale(1);
          }
          40% {
            transform: translateY(-15px) scale(1.1);
          }
          60% {
            transform: translateY(-8px) scale(1.05);
          }
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) translateX(0px);
            opacity: 0.3;
          }
          25% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.6;
          }
          50% {
            transform: translateY(-10px) translateX(-5px);
            opacity: 0.4;
          }
          75% {
            transform: translateY(-30px) translateX(15px);
            opacity: 0.7;
          }
        }
      `}</style>
    </Box>
  )
}

export default AuthLoading
