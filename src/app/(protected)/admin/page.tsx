import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Bell,
  ChatBubble,
  CheckCircle,
  DataTransferBoth,
  Import,
  Medal,
  PlusCircle,
} from 'iconoir-react'
import { createClient } from '@/lib/supabase/server'
import { PageHead } from '@/components/wara/PageHead'
import { buttonLook } from '@/components/wara/Button'
import { St } from '@/components/wara/List'
import { formatDate } from '@/components/alumno/news-meta'

export const metadata: Metadata = { title: 'Resumen' }

export const dynamic = 'force-dynamic'

const QUICK = [
  { href: '/admin/productos/nuevo', label: 'Nuevo curso', Icon: PlusCircle },
  { href: '/admin/contenidos/nuevo', label: 'Nuevo contenido', Icon: PlusCircle },
  { href: '/admin/contenidos/importar', label: 'Importar contenidos', Icon: Import },
  { href: '/admin/notificaciones', label: 'Enviar notificación', Icon: Bell },
  { href: '/admin/bienvenida', label: 'Pantalla de bienvenida', Icon: ChatBubble },
  { href: '/admin/certificado', label: 'Plantilla de certificado', Icon: Medal },
  { href: '/admin/odoo', label: 'Conexión a Odoo', Icon: DataTransferBoth },
]

function n(v: number | null) {
  return (v ?? 0).toLocaleString('es-AR')
}

export default async function AdminPage() {
  const supabase = await createClient()

  const [pending, approved, products, contents, pendingList] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('contents').select('id', { count: 'exact', head: true }),
    supabase
      .from('profiles')
      .select('id, full_name, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(5),
  ])

  const pendingCount = pending.count ?? 0
  const review = buttonLook({ variant: 'outlined', color: 'primary', size: 'l', height: 44 })

  const kpis = [
    {
      label: 'Solicitudes pendientes',
      value: n(pending.count),
      href: '/admin/usuarios?estado=pending',
      cta: 'Revisar solicitudes',
      status:
        pendingCount > 0 ? <St tone="warn">Requiere revisión</St> : <St tone="ok">Al día</St>,
    },
    { label: 'Alumnos aprobados', value: n(approved.count), href: '/admin/usuarios?estado=approved', cta: 'Ver usuarios' },
    { label: 'Cursos', value: n(products.count), href: '/admin/productos', cta: 'Ver cursos' },
    { label: 'Contenidos', value: n(contents.count), href: '/admin/contenidos', cta: 'Ver contenidos' },
  ]

  return (
    <>
      <PageHead
        title="Resumen"
        subtitle="Solicitudes de acceso, cursos y contenidos de la Academia WARA GPS."
      />
      <div className="page-body" style={{ gap: 24 }}>
        <section aria-label="Indicadores" className="aw-kpis">
          {kpis.map((k) => (
            <Link key={k.href} href={k.href} className="aw-card-link aw-kpi">
              <span className="body-md-semibold text-[var(--text-secondary)]">{k.label}</span>
              <span className="heading-lg tabular-nums text-[var(--text-primary)]">{k.value}</span>
              <span className="mt-auto flex flex-wrap items-center justify-between gap-2">
                {k.status ?? <span />}
                <span className="aw-brand-text body-md-semibold inline-flex items-center gap-1">
                  {k.cta}
                  <ArrowRight width={16} height={16} aria-hidden="true" />
                </span>
              </span>
            </Link>
          ))}
        </section>

        <div className="aw-dash-grid">
          <section aria-labelledby="pendientes" className="aw-panel aw-dash-main">
            <div className="flex items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 id="pendientes" className="overline m-0">
                  Solicitudes pendientes
                </h2>
                <p className="body-md m-0 text-[var(--text-secondary)]">
                  Las más antiguas primero. Al aprobar, el alumno recibe un email de aviso.
                </p>
              </div>
            </div>

            {(pendingList.data ?? []).length === 0 ? (
              <div className="tb-state" style={{ padding: '32px 16px' }}>
                <span className="tb-state-ic" aria-hidden="true">
                  <CheckCircle width={24} height={24} />
                </span>
                <span className="tb-state-title">No hay solicitudes pendientes</span>
                <span>Cuando alguien se registre y no figure en Odoo, va a aparecer acá.</span>
              </div>
            ) : (
              <ul className="m-0 flex list-none flex-col p-0">
                {(pendingList.data ?? []).map((p) => (
                  <li key={p.id} className="border-b border-[var(--border-default)] last:border-b-0">
                    <Link
                      href={`/admin/usuarios?estado=pending&highlight=${p.id}`}
                      className="aw-card-link aw-row-link flex min-h-[52px] items-center gap-3 px-2 py-2"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="body-lg-semibold block truncate text-[var(--text-primary)]">
                          {p.full_name?.trim() || 'Sin nombre'}
                        </span>
                        <span className="body-md block tabular-nums text-[var(--text-secondary)]">
                          Se registró el {formatDate(p.created_at)}
                        </span>
                      </span>
                      <St tone="warn">Pendiente</St>
                      <ArrowRight width={16} height={16} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {pendingCount > 0 && (
              <Link href="/admin/usuarios?estado=pending" className={review.className} style={{ ...review.style, alignSelf: 'flex-start' }}>
                <span>Ver las {n(pending.count)} solicitudes</span>
              </Link>
            )}
          </section>

          <section aria-labelledby="accesos" className="aw-panel aw-dash-side">
            <h2 id="accesos" className="overline m-0">
              Accesos rápidos
            </h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {QUICK.map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link href={href} className="aw-card-link aw-row-link flex min-h-11 items-center gap-3 rounded-[var(--radius-m)] px-2">
                    <Icon width={20} height={20} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
                    <span className="body-lg flex-1 text-[var(--text-primary)]">{label}</span>
                    <ArrowRight width={16} height={16} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
