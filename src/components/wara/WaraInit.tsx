'use client'

import { usePathname } from 'next/navigation'
import { useWara } from '@waragps/design-system'

/**
 * Activa los comportamientos del Wara Design System (paneles del header,
 * plegado del menú, componentes data-*) en cada cambio de ruta.
 * El tema NO lo maneja el paquete: lo maneja ThemeToggle / ThemeSync.
 */
export function WaraInit() {
  const pathname = usePathname()
  useWara([pathname])
  return null
}
