'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { Bell } from 'iconoir-react'
import {
  getMyNotifications,
  markAllNotificationsRead,
} from '@/app/actions/notifications'
import type { Notification } from '@/types/database'

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diffMs / 60_000)
  if (min < 1) return 'recién'
  if (min < 60) return `hace ${min} min`
  const hs = Math.floor(min / 60)
  if (hs < 24) return `hace ${hs} h`
  const days = Math.floor(hs / 24)
  if (days === 1) return 'ayer'
  if (days < 30) return `hace ${days} días`
  return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/**
 * Notificaciones del header del AppShell. Abrir/cerrar, Escape y clic afuera
 * los maneja el paquete Wara ([data-pop-toggle="notif"]); acá solo se cargan
 * los datos y se marcan como leídas al abrir.
 */
export function NotificationsBell() {
  const [items, setItems] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [, startTransition] = useTransition()

  useEffect(() => {
    let cancelled = false
    getMyNotifications().then((res) => {
      if (cancelled) return
      setItems(res.items)
      setUnread(res.unread)
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  function handleOpen() {
    if (unread > 0) {
      // Los puntos de "sin leer" del panel quedan hasta la próxima carga,
      // así se distinguen las nuevas.
      setUnread(0)
      startTransition(() => markAllNotificationsRead())
    }
  }

  const badge = unread > 99 ? '99+' : String(unread)

  return (
    <div className="shell-tool">
      <button
        type="button"
        className="shell-btn is-icon"
        aria-haspopup="true"
        aria-expanded="false"
        aria-label={unread > 0 ? `Notificaciones, ${unread} sin leer` : 'Notificaciones'}
        data-pop-toggle="notif"
        onClick={handleOpen}
      >
        <Bell width={22} height={22} aria-hidden="true" />
        {unread > 0 && (
          <span className="shell-badge" aria-hidden="true">
            {badge}
          </span>
        )}
      </button>

      <div
        className="shell-pop is-right"
        data-pop="notif"
        role="dialog"
        aria-label="Notificaciones"
        style={{ width: 360 }}
      >
        <div className="shell-pop-head">
          <strong>Notificaciones</strong>
          {items.some((n) => !n.read_at) && (
            <span>{items.filter((n) => !n.read_at).length} sin leer</span>
          )}
        </div>

        {!loaded ? (
          <p className="body-md m-0 px-[10px] py-6 text-center text-[var(--text-secondary)]">
            Cargando notificaciones…
          </p>
        ) : items.length === 0 ? (
          <p className="body-md m-0 px-[10px] py-6 text-center text-[var(--text-secondary)]">
            Todavía no tenés notificaciones. Te avisamos acá cuando haya cursos o materiales nuevos.
          </p>
        ) : (
          <ul className="shell-pop-list" style={{ maxHeight: 360, overflowY: 'auto' }}>
            {items.map((n) => {
              const content = (
                <>
                  <span
                    aria-hidden="true"
                    className="mt-[7px] h-2 w-2 shrink-0 self-start rounded-full"
                    style={{ background: n.read_at ? 'transparent' : 'var(--color-primary)' }}
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold">
                      {!n.read_at && <span className="sr-only">Sin leer: </span>}
                      {n.title}
                    </span>
                    {n.body && <small>{n.body}</small>}
                    <small>{timeAgo(n.created_at)}</small>
                  </span>
                </>
              )
              return (
                <li key={n.id}>
                  {n.href ? (
                    <Link href={n.href} className="shell-pop-item" style={{ alignItems: 'flex-start' }}>
                      {content}
                    </Link>
                  ) : (
                    <div className="shell-pop-item" style={{ alignItems: 'flex-start', cursor: 'default' }}>
                      {content}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
