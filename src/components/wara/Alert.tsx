import type { CSSProperties, ReactNode } from 'react'
import { CheckCircle, InfoCircle, WarningTriangle, XmarkCircle } from 'iconoir-react'

// Alert del Wara Design System (WARA.md §10.10): en línea, se separa con borde,
// ícono + color + palabra. Tratamientos Outlined y Tinted.

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

const FAMILY: Record<AlertTone, string> = {
  info: 'secondary',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
}

const ICON: Record<AlertTone, typeof InfoCircle> = {
  info: InfoCircle,
  success: CheckCircle,
  warning: WarningTriangle,
  danger: XmarkCircle,
}

export function Alert({
  tone,
  variant = 'tinted',
  title,
  children,
  role,
  style,
}: {
  tone: AlertTone
  variant?: 'tinted' | 'outlined'
  title?: string
  children?: ReactNode
  /** 'alert' solo para errores que bloquean; por defecto 'status' */
  role?: 'status' | 'alert'
  style?: CSSProperties
}) {
  const f = FAMILY[tone]
  const Icon = ICON[tone]

  const cardStyle: CSSProperties =
    variant === 'outlined'
      ? {
          background: 'var(--bg-base)',
          border: `1px solid var(--${f}-border)`,
          ['--alert-accent' as string]: `var(--${f}-border)`,
        }
      : { background: `var(--${f}-bg)`, border: 'none' }

  return (
    <div
      className={`alert-card alert-${variant}`}
      role={role ?? 'status'}
      style={{ maxWidth: 'none', ...cardStyle, ...style }}
    >
      <span className="alert-icon" style={{ color: `var(--${f}-text)` }} aria-hidden="true">
        <Icon width={20} height={20} />
      </span>
      <div className="alert-body">
        {title && (
          <b className="alert-title" style={{ color: `var(--${f}-text)` }}>
            {title}
          </b>
        )}
        {children && (
          <span className="alert-msg" style={{ color: 'var(--text-secondary)' }}>
            {children}
          </span>
        )}
      </div>
    </div>
  )
}
