import type { CSSProperties, ReactNode } from 'react'

// Button del Wara Design System (WARA.md §10.2). El style en línea es parte
// de la API: --btn-color y --btn-fill-text no tienen default en el CSS.

export type ButtonVariant = 'fill' | 'outlined' | 'link'
export type ButtonColor = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'neutral' | 'ink'
export type ButtonSize = 'xl' | 'l' | 'm' | 's' | 'xs'

const COLOR_VAR: Record<ButtonColor, string> = {
  primary: 'var(--dg-primary)',
  secondary: 'var(--dg-secondary)',
  success: 'var(--dg-success)',
  danger: 'var(--dg-danger)',
  warning: 'var(--dg-warning)',
  neutral: 'var(--dg-neutral)',
  ink: 'var(--ink)',
}

export type ButtonLookOptions = {
  variant?: ButtonVariant
  color?: ButtonColor
  size?: ButtonSize
  /** Alturas de layout: 44 (acciones de página) o 48 (barra de guardado / formularios de acceso). Requieren size 'l'. */
  height?: 44 | 48
  fullWidth?: boolean
}

/** className + style de un botón Wara, para usar también en <Link> */
export function buttonLook({
  variant = 'fill',
  color = 'primary',
  size = 'l',
  height,
  fullWidth,
}: ButtonLookOptions = {}): { className: string; style: CSSProperties } {
  const className = ['btn', `btn-${variant}`, `btn-${size}`, height ? `btn-${height}` : '']
    .filter(Boolean)
    .join(' ')
  const style = {
    '--btn-color': COLOR_VAR[color],
    '--btn-fill-text': '#FFFFFF',
    textDecoration: 'none',
    ...(fullWidth ? { width: '100%' } : {}),
  } as CSSProperties
  return { className, style }
}

type ButtonProps = ButtonLookOptions &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> & {
    ref?: React.Ref<HTMLButtonElement>
    /** Muestra el estado ocupado: deshabilita y marca aria-busy */
    busy?: boolean
    icon?: ReactNode
    iconPosition?: 'start' | 'end'
  }

export function Button({
  variant,
  color,
  size,
  height,
  fullWidth,
  busy = false,
  disabled,
  icon,
  iconPosition = 'start',
  type = 'button',
  children,
  style,
  ...props
}: ButtonProps) {
  const look = buttonLook({ variant, color, size, height, fullWidth })
  const glyph = icon ? <span className="icon-glyph" aria-hidden="true">{icon}</span> : null

  return (
    <button
      type={type}
      className={look.className}
      style={{ ...look.style, ...style }}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {iconPosition === 'start' && glyph}
      <span>{children}</span>
      {iconPosition === 'end' && glyph}
    </button>
  )
}
