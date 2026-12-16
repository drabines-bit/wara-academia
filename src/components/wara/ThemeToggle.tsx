'use client'

import { useSyncExternalStore, useTransition } from 'react'
import { HalfMoon, SunLight } from 'iconoir-react'
import { updateTheme } from '@/app/actions/profile'
import { applyThemeMode, preferenceFromThemeMode, type ThemeMode } from '@/lib/theme'

// El tema vive en <html data-theme>: se lee de ahí y se re-renderiza cuando
// cambia (desde este botón, ThemeSync o el selector de Mi perfil).
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}
function getMode(): ThemeMode {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}
function getServerMode(): ThemeMode {
  return 'light'
}

/**
 * Botón de modo claro/oscuro del header del AppShell (44×44, aria-pressed).
 * No usa [data-shell-theme] del paquete porque ese solo cambia el .shell y no
 * guarda la preferencia: este aplica el tema en <html> y lo persiste en el perfil.
 */
export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribe, getMode, getServerMode)
  const [, startTransition] = useTransition()

  function toggle() {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark'
    applyThemeMode(next)
    startTransition(() => updateTheme(preferenceFromThemeMode(next)))
  }

  const isDark = mode === 'dark'

  return (
    <button
      type="button"
      className="shell-btn is-icon"
      aria-label="Modo oscuro"
      aria-pressed={isDark}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      onClick={toggle}
    >
      {isDark ? (
        <SunLight width={22} height={22} aria-hidden="true" />
      ) : (
        <HalfMoon width={22} height={22} aria-hidden="true" />
      )}
    </button>
  )
}
