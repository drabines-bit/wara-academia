'use client'

import { useState, useTransition } from 'react'
import { updateTheme } from '@/app/actions/profile'
import {
  applyThemeMode,
  preferenceFromThemeMode,
  themeModeFromPreference,
  type ThemeMode,
} from '@/lib/theme'

const OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Claro' },
  { mode: 'dark', label: 'Oscuro' },
]

/** Elección de tema en Mi perfil: Radio con efecto inmediato */
export function ThemeSelector({ currentTheme }: { currentTheme: number }) {
  const [active, setActive] = useState<ThemeMode>(themeModeFromPreference(currentTheme))
  const [, startTransition] = useTransition()

  function select(mode: ThemeMode) {
    if (mode === active) return
    setActive(mode)
    applyThemeMode(mode)
    startTransition(() => updateTheme(preferenceFromThemeMode(mode)))
  }

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="sr-only">Tema de la interfaz</legend>
      <div className="flex gap-6">
        {OPTIONS.map(({ mode, label }) => {
          const checked = active === mode
          return (
            <label key={mode} className="form-control-row" style={{ gap: 8 }}>
              <input
                type="radio"
                name="theme"
                value={mode}
                className="sr-only"
                checked={checked}
                onChange={() => select(mode)}
              />
              <span
                className={`form-control-radio${checked ? ' is-checked' : ''}`}
                style={{ width: 20, height: 20 }}
              >
                <span className="form-control-dot" />
              </span>
              <span className="form-control-label" style={{ fontSize: 14, lineHeight: '21px' }}>
                {label}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
