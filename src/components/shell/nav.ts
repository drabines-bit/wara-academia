// Ítems del menú lateral. El ícono va como clave (string) porque los
// componentes de ícono no se pueden pasar de server a client components.

export type NavIconKey = 'home' | 'news' | 'profile' | 'admin'

export type NavItem = {
  href: string
  label: string
  icon: NavIconKey
  /** Texto corto para la barra inferior de mobile */
  shortLabel?: string
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export function alumnoNavGroups(isAdmin: boolean): NavGroup[] {
  const groups: NavGroup[] = [
    {
      label: 'Capacitación',
      items: [
        { href: '/contenido', label: 'Inicio', icon: 'home' },
        { href: '/novedades', label: 'Novedades', icon: 'news' },
      ],
    },
    {
      label: 'Cuenta',
      items: [{ href: '/perfil', label: 'Mi perfil', icon: 'profile' }],
    },
  ]
  if (isAdmin) {
    groups.push({
      label: 'Administración',
      items: [{ href: '/admin', label: 'Panel de administración', shortLabel: 'Admin', icon: 'admin' }],
    })
  }
  return groups
}
