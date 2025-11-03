/**
 * Enhanced Loading Animation Component
 * Provides smooth loading animations for authentication transitions
 */

'use client'

import React from 'react'

import { Box, CircularProgress, Typography, Fade } from '@mui/material'

interface LoadingAnimationProps {
  message?: string
  size?: number
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'
  showMessage?: boolean
  variant?: 'spinner' | 'dots' | 'pulse' | 'wave'
}

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({
  message = 'Loading...',
  size = 60,
  color = 'primary',
  showMessage = true,
  variant = 'spinner'
}) => {
  const renderSpinner = () => (
    <Box sx={{ position: 'relative', display: 'inline-block' }}>
      {/* Outer rotating ring */}
      <CircularProgress
        size={size}
        thickness={2}
        color={color}
        sx={{
          position: 'absolute',
          animation: 'spin 1.5s linear infinite'
        }}
      />

      {/* Middle ring */}
      <CircularProgress
        size={size * 0.7}
        thickness={3}
        color={color}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          animation: 'spinReverse 2s linear infinite'
        }}
      />

      {/* Inner pulsing dot */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: size * 0.25,
          height: size * 0.25,
          borderRadius: '50%',
          backgroundColor: `${color}.main`,
          animation: 'pulse 1.2s ease-in-out infinite',
          boxShadow: `0 0 ${size * 0.1}px ${color}.main`
        }}
      />
    </Box>
  )

  const renderDots = () => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {[0, 1, 2].map(index => (
        <Box
          key={index}
          sx={{
            width: size * 0.15,
            height: size * 0.15,
            borderRadius: '50%',
            backgroundColor: `${color}.main`,
            animation: `bounceDot 1.4s ease-in-out infinite`,
            animationDelay: `${index * 0.16}s`
          }}
        />
      ))}
    </Box>
  )

  const renderPulse = () => (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: `${color}.main`,
        animation: 'pulseScale 1.5s ease-in-out infinite',
        boxShadow: `0 0 ${size * 0.2}px ${color}.main`
      }}
    />
  )

  const renderWave = () => (
    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
      {[0, 1, 2, 3, 4].map(index => (
        <Box
          key={index}
          sx={{
            width: size * 0.08,
            height: size * 0.6,
            backgroundColor: `${color}.main`,
            borderRadius: '2px',
            animation: `wave 1.2s ease-in-out infinite`,
            animationDelay: `${index * 0.1}s`
          }}
        />
      ))}
    </Box>
  )

  const renderAnimation = () => {
    switch (variant) {
      case 'dots':
        return renderDots()
      case 'pulse':
        return renderPulse()
      case 'wave':
        return renderWave()
      default:
        return renderSpinner()
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'background.default',
        gap: 3
      }}
    >
      <Fade in timeout={600}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{renderAnimation()}</Box>
      </Fade>

      {showMessage && (
        <Fade in timeout={1000}>
          <Typography
            variant='h6'
            color='text.secondary'
            sx={{
              fontWeight: 500,
              letterSpacing: '0.5px',
              animation: 'fadeInOut 2.5s ease-in-out infinite',
              textAlign: 'center'
            }}
          >
            {message}
          </Typography>
        </Fade>
      )}

      <style jsx global>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes spinReverse {
          0% {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          100% {
            transform: translate(-50%, -50%) rotate(-360deg);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 0.4;
            transform: translate(-50%, -50%) scale(0.8);
          }
          50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.3);
          }
        }

        @keyframes pulseScale {
          0% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
          100% {
            transform: scale(0.8);
            opacity: 0.5;
          }
        }

        @keyframes bounceDot {
          0%,
          80%,
          100% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          40% {
            transform: scale(1.2);
            opacity: 1;
          }
        }

        @keyframes wave {
          0%,
          40%,
          100% {
            transform: scaleY(0.4);
            opacity: 0.5;
          }
          20% {
            transform: scaleY(1);
            opacity: 1;
          }
        }

        @keyframes fadeInOut {
          0%,
          100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </Box>
  )
}

export default LoadingAnimation
