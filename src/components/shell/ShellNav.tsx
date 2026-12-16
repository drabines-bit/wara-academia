'use client'

import { Fragment, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HomeAlt, Megaphone, ProfileCircle, Settings } from 'iconoir-react'
import type { NavGroup, NavIconKey } from './nav'

const ICONS: Record<NavIconKey, typeof HomeAlt> = {
  home: HomeAlt,
  news: Megaphone,
  profile: ProfileCircle,
  admin: Settings,
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Menú lateral del AppShell (240px / 80px plegado) */
export function ShellSideNav({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname()

  // En tablet (768–1279px) el menú arranca plegado (WARA.md §11)
  useEffect(() => {
    const w = window.innerWidth
    if (w < 768 || w >= 1280) return
    const shell = document.querySelector('.app-shell')
    const btn = shell?.querySelector('[data-shell-collapse]')
    if (!shell || !btn || shell.classList.contains('is-collapsed')) return
    shell.classList.add('is-collapsed')
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-label', 'Expandir menú')
  }, [])

  return (
    <nav className="shell-nav" aria-label="Navegación principal">
      {groups.map((group, gi) => (
        <Fragment key={group.label}>
          <div className="shell-nav-label" style={gi > 0 ? { marginTop: 16 } : undefined}>
            {group.label}
          </div>
          {group.items.map((item) => {
            const Icon = ICONS[item.icon]
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shell-nav-item${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                title={item.label}
              >
                <Icon aria-hidden="true" />
                <span className="shell-nav-text">{item.label}</span>
              </Link>
            )
          })}
        </Fragment>
      ))}
    </nav>
  )
}

/** Barra inferior de mobile (< 768px): reemplaza al menú lateral */
export function ShellBottomNav({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname()
  const items = groups.flatMap((g) => g.items)

  return (
    <nav className="app-bottom-nav" aria-label="Navegación principal">
      {items.map((item) => {
        const Icon = ICONS[item.icon]
        const active = isActive(pathname, item.href)
        return (
          <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}>
            <Icon width={22} height={22} aria-hidden="true" />
            <span>{item.shortLabel ?? item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
