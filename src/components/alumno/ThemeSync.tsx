'use client'

import { useEffect } from 'react'
import { applyThemeMode, themeModeFromPreference } from '@/lib/theme'

/** Alinea el tema del navegador con la preferencia guardada en el perfil */
export function ThemeSync({ theme }: { theme: number }) {
  useEffect(() => {
    applyThemeMode(themeModeFromPreference(theme))
  }, [theme])

  return null
}
