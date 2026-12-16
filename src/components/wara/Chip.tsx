import type { ReactNode } from 'react'

// Chip del Wara Design System (WARA.md §10.11), tamaño M (12px · 4px 12px).
// Siempre ícono o punto + color + palabra.

export type ChipTone = 'neutral' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'accent'

const TONE: Record<ChipTone, { bg: string; border: string; text: string; dot: string }> = {
  neutral: { bg: 'var(--neutral-bg)', border: 'var(--neutral-border)', text: 'var(--neutral-text)', dot: 'var(--neutral-icon)' },
  primary: { bg: 'var(--primary-bg)', border: 'var(--primary-border)', text: 'var(--primary-text)', dot: 'var(--primary-icon)' },
  secondary: { bg: 'var(--secondary-bg)', border: 'var(--secondary-border)', text: 'var(--secondary-text)', dot: 'var(--secondary-icon)' },
  success: { bg: 'var(--success-bg)', border: 'var(--success-border)', text: 'var(--success-text)', dot: 'var(--success-icon)' },
  warning: { bg: 'var(--warning-bg)', border: 'var(--warning-border)', text: 'var(--warning-text)', dot: 'var(--warning-icon)' },
  danger: { bg: 'var(--danger-bg)', border: 'var(--danger-border)', text: 'var(--danger-text)', dot: 'var(--danger-icon)' },
  accent: { bg: 'var(--accent-50)', border: 'var(--accent-200)', text: 'var(--accent-700)', dot: 'var(--accent-600)' },
}

export function Chip({
  tone = 'neutral',
  icon,
  children,
}: {
  tone?: ChipTone
  /** Ícono de 12px; sin ícono se muestra un punto */
  icon?: ReactNode
  children: ReactNode
}) {
  const t = TONE[tone]
  return (
    <span
      className="chip"
      style={{
        background: t.bg,
        border: `1px solid ${t.border}`,
        color: t.text,
        fontSize: 12,
        padding: '4px 12px',
        gap: 4,
      }}
    >
      {icon ? (
        <span aria-hidden="true" style={{ display: 'inline-flex', color: t.dot }}>
          {icon}
        </span>
      ) : (
        <span className="badge-dot" aria-hidden="true" style={{ width: 8, height: 8, background: t.dot }} />
      )}
      <span>{children}</span>
    </span>
  )
}
