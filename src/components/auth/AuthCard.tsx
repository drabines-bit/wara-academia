import type { ReactNode } from 'react'

/**
 * Card de las pantallas de acceso (login, registro, recuperación, revisión).
 * Composición nueva sobre el Wara Design System: el sistema no define una
 * plantilla de login. Card bg-surface con borde (sin sombra), radio L,
 * marca como en el header del AppShell (logotipo 110×30 + divisor + producto).
 */
export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: ReactNode
  subtitle?: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby="auth-title"
      className="rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-8 sm:px-8"
    >
      <div className="mb-8 flex items-center gap-[14px]">
        <img src="/brand/wara-logotipo.svg" alt="WARA GPS" width={110} height={30} />
        <span aria-hidden="true" className="h-6 w-px bg-[var(--border-default)]" />
        <span className="text-[16px] font-semibold leading-6 text-[var(--text-primary)]">
          Academia
        </span>
      </div>

      <div className="mb-6 flex flex-col gap-1">
        <h1 id="auth-title" className="m-0 text-[24px] font-bold leading-8 text-[var(--text-primary)]">
          {title}
        </h1>
        {subtitle && <p className="body-lg m-0 text-[var(--text-secondary)]">{subtitle}</p>}
      </div>

      {children}
    </section>
  )
}
