'use client'

import type { ReactNode } from 'react'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles'
import { muiTheme } from '@/styles/theme'
import { LabSettingsProvider } from './LabSettingsProvider'

function MuiThemeBridge({ children }: { children: ReactNode }) {
  return (
    <MuiThemeProvider
      theme={muiTheme}
      defaultMode="system"
      modeStorageKey="theme"
      disableTransitionOnChange
    >
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  )
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LabSettingsProvider>
      <MuiThemeBridge>{children}</MuiThemeBridge>
    </LabSettingsProvider>
  )
}
