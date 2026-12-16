import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'

/**
 * Pantalla de estado a página completa (404, error inesperado): fuera del
 * AppShell porque puede mostrarse sin sesión. Marco de las pantallas de
 * acceso + estado vacío del sistema (.tb-state, WARA.md §10.12).
 */
export function StatusScreen({
  icon,
  tone = 'neutral',
  code,
  title,
  children,
  actions,
}: {
  icon: ReactNode
  tone?: 'neutral' | 'danger'
  /** Dato técnico chico debajo del texto (p. ej. "Error 404") */
  code?: string
  title: string
  children: ReactNode
  actions: ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-sunken)]">
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="flex w-full max-w-[480px] flex-col items-center gap-6">
          <img src="/brand/wara-logotipo.svg" alt="WARA GPS" width={110} height={30} />
          <section
            aria-labelledby="estado-titulo"
            className="tb-state w-full rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)]"
            style={{ padding: '40px 32px', gap: 8 }}
          >
            <span className={`tb-state-ic${tone === 'danger' ? ' is-danger' : ''}`} aria-hidden="true">
              {icon}
            </span>
            <h1 id="estado-titulo" className="tb-state-title m-0">
              {title}
            </h1>
            <div className="body-lg m-0 max-w-sm text-[var(--text-secondary)]">{children}</div>
            {code && (
              <p className="body-md m-0 tabular-nums text-[var(--text-secondary)]">{code}</p>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-3">{actions}</div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
