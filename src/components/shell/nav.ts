// Ítems del menú lateral. El ícono va como clave (string) porque los
// componentes de ícono no se pueden pasar de server a client components.

export type NavIconKey =
  | 'home'
  | 'news'
  | 'profile'
  | 'admin'
  | 'dashboard'
  | 'users'
  | 'categories'
  | 'courses'
  | 'contents'
  | 'notifications'
  | 'welcome'
  | 'certificate'
  | 'odoo'
  | 'reports'
  | 'student'

export type NavItem = {
  href: string
  label: string
  icon: NavIconKey
  /** Texto corto para la barra inferior de mobile */
  shortLabel?: string
  /** Si aparece en la barra inferior de mobile (por defecto, sí) */
  mobile?: boolean
  /** Activo solo con la ruta exacta (p. ej. el inicio del admin) */
  exact?: boolean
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

/** Menú del panel de administración. Un solo nivel, agrupado con etiquetas. */
export function adminNavGroups(): NavGroup[] {
  return [
    {
      label: 'Gestión',
      items: [
        { href: '/admin', label: 'Resumen', icon: 'dashboard', exact: true },
        { href: '/admin/usuarios', label: 'Usuarios', icon: 'users' },
        { href: '/admin/productos', label: 'Cursos', icon: 'courses' },
        { href: '/admin/contenidos', label: 'Contenidos', icon: 'contents' },
        { href: '/admin/categorias', label: 'Categorías', icon: 'categories', mobile: false },
      ],
    },
    {
      label: 'Comunicación',
      items: [
        { href: '/admin/novedades', label: 'Novedades', icon: 'news' },
        { href: '/admin/notificaciones', label: 'Notificaciones', icon: 'notifications', mobile: false },
      ],
    },
    {
      label: 'Configuración',
      items: [
        { href: '/admin/bienvenida', label: 'Bienvenida', icon: 'welcome', mobile: false },
        { href: '/admin/certificado', label: 'Certificado', icon: 'certificate', mobile: false },
        { href: '/admin/odoo', label: 'Conexión a Odoo', icon: 'odoo', mobile: false },
        { href: '/admin/reportes', label: 'Reportes', icon: 'reports', mobile: false },
      ],
    },
    {
      label: 'Academia',
      items: [{ href: '/contenido', label: 'Ver como alumno', icon: 'student', mobile: false }],
    },
  ]
}
