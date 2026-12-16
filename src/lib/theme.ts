// Tema claro/oscuro del Wara Design System.
//
// profiles.preferred_theme sigue siendo el entero de los 4 temas viejos, así
// no hace falta migrar la base: 4 era el único tema claro → 'light'; 1, 2 y 3
// eran oscuros → 'dark'. Al guardar se escribe 4 (claro) o 1 (oscuro).

export type ThemeMode = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'wara-theme'

export const LIGHT_THEME_VALUE = 4
export const DARK_THEME_VALUE = 1

export function themeModeFromPreference(value: number | null | undefined): ThemeMode {
  return value === LIGHT_THEME_VALUE ? 'light' : 'dark'
}

export function preferenceFromThemeMode(mode: ThemeMode): number {
  return mode === 'light' ? LIGHT_THEME_VALUE : DARK_THEME_VALUE
}

/** Aplica el tema en <html data-theme> y lo recuerda en localStorage */
export function applyThemeMode(mode: ThemeMode) {
  document.documentElement.setAttribute('data-theme', mode)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {}
}

/**
 * Script inline para <head>: evita el flash de tema incorrecto. Acepta los
 * valores viejos ('1'…'4') que puedan quedar guardados en el navegador.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');var m=t==='dark'||t==='1'||t==='2'||t==='3'?'dark':'light';document.documentElement.setAttribute('data-theme',m)}catch(e){}})()`
