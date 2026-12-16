import Link from 'next/link'
import { LogOut, NavArrowDown, NavArrowLeft, ProfileCircle, Settings } from 'iconoir-react'
import { signOut } from '@/app/actions/auth'
import { Footer } from '@/components/Footer'
import { NotificationsBell } from '@/components/alumno/NotificationsBell'
import { ThemeToggle } from '@/components/wara/ThemeToggle'
import { ShellBottomNav, ShellSideNav } from './ShellNav'
import type { NavGroup } from './nav'

export type ShellUser = {
  name: string
  email: string
  roleLabel: string
  isAdmin: boolean
}

function initials(name: string, email: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return email.slice(0, 2).toUpperCase()
}

/**
 * AppShell del Wara Design System (WARA.md §10.14, §11): header de 64px y
 * menú lateral de 240/80px. Los paneles del header y el plegado los activa
 * el paquete (Wara.init() en WaraInit); el tema lo maneja ThemeToggle.
 */
export function AppShell({
  user,
  navGroups,
  homeHref,
  tools,
  children,
}: {
  user: ShellUser
  navGroups: NavGroup[]
  homeHref: string
  /** Herramientas extra del header, antes del tema (p. ej. el buscador del admin) */
  tools?: React.ReactNode
  children: React.ReactNode
}) {
  const displayName = user.name || user.email

  return (
    <div className="shell app-shell" data-shell>
      <header className="shell-header" role="banner">
        <Link href={homeHref} className="shell-brand" aria-label="Academia WARA GPS, ir al inicio">
          <img src="/brand/wara-logotipo.svg" alt="" width={110} height={30} />
          <span className="shell-brand-div" aria-hidden="true" />
          <span className="shell-product">Academia</span>
        </Link>

        <div className="shell-tools">
          {tools}
          <ThemeToggle />
          <NotificationsBell />
          <span className="shell-sep" aria-hidden="true" />

          <div className="shell-tool">
            <button
              type="button"
              className="shell-btn shell-user"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label={`Cuenta de ${displayName}`}
              data-pop-toggle="user"
            >
              <span className="shell-avatar" aria-hidden="true">
                {initials(user.name, user.email)}
              </span>
              <span className="shell-user-txt">
                <span className="shell-user-name">{displayName}</span>
                <span className="shell-user-org">{user.roleLabel}</span>
              </span>
              <NavArrowDown className="shell-user-chevron" width={16} height={16} aria-hidden="true" />
            </button>

            <div className="shell-pop is-right" data-pop="user" style={{ width: 260, top: 60 }}>
              <div className="shell-pop-role">
                <span className="block font-semibold text-[var(--text-primary)]">{displayName}</span>
                <span className="block truncate">{user.email}</span>
              </div>
              <ul className="shell-pop-list" role="menu" aria-label="Cuenta">
                <li role="none">
                  <Link href="/perfil" role="menuitem" className="shell-pop-item">
                    <ProfileCircle width={18} height={18} aria-hidden="true" />
                    Mi perfil
                  </Link>
                </li>
                {user.isAdmin && (
                  <li role="none">
                    <Link href="/admin" role="menuitem" className="shell-pop-item">
                      <Settings width={18} height={18} aria-hidden="true" />
                      Panel de administración
                    </Link>
                  </li>
                )}
                <li role="none">
                  <form action={signOut}>
                    <button type="submit" role="menuitem" className="shell-pop-item is-danger">
                      <LogOut width={18} height={18} aria-hidden="true" />
                      Cerrar sesión
                    </button>
                  </form>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </header>

      <div className="shell-body">
        <aside className="shell-side" aria-label="Menú lateral">
          <button
            type="button"
            className="shell-collapse"
            aria-label="Contraer menú"
            aria-expanded="true"
            data-shell-collapse
          >
            <NavArrowLeft width={16} height={16} aria-hidden="true" />
          </button>
          <ShellSideNav groups={navGroups} />
        </aside>

        <main className="shell-main" id="contenido-principal" tabIndex={-1}>
          <div className="app-content">{children}</div>
          <Footer />
        </main>
      </div>

      <ShellBottomNav groups={navGroups} />
    </div>
  )
}
