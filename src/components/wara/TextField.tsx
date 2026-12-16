'use client'

import { useId, useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeClosed } from 'iconoir-react'

// Input suelto del Wara Design System, tamaño LG (WARA.md §10.5):
// label arriba, input outlined 14px con padding 12px 16px, ayuda o error debajo.
// Sincroniza is-filled / is-invalid con el estado real, como pide el contrato.

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label: string
  help?: string
  error?: string
  /** Solo para type="password": botón para mostrar u ocultar */
  revealable?: boolean
}

export function TextField({
  label,
  help,
  error,
  revealable = false,
  id,
  type = 'text',
  required,
  defaultValue,
  value,
  onChange,
  ...props
}: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? `tf-${autoId}`
  const helpId = `${inputId}-help`
  const [filledState, setFilled] = useState(Boolean(value ?? defaultValue))
  // Controlado: is-filled sigue al valor (también cuando se descarta desde afuera)
  const filled = value !== undefined ? String(value).length > 0 : filledState
  const [revealed, setRevealed] = useState(false)

  const isPassword = type === 'password'
  const withReveal = isPassword && revealable
  const message = error ?? help

  const classes = [
    'input-field',
    'input-outlined',
    filled ? 'is-filled' : '',
    error ? 'is-invalid' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="field" style={{ gap: 6 }}>
      <label className="field-label" htmlFor={inputId}>
        {label}
        {required && (
          <span className="req-mark" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="input-wrap" style={{ maxWidth: 'none' }}>
        <input
          id={inputId}
          type={withReveal && revealed ? 'text' : type}
          className={classes}
          style={{
            fontSize: 14,
            lineHeight: '21px',
            padding: withReveal ? '12px 52px 12px 16px' : '12px 16px',
          }}
          required={required}
          defaultValue={defaultValue}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? helpId : undefined}
          onChange={(e) => {
            setFilled(e.target.value.length > 0)
            onChange?.(e)
          }}
          {...props}
        />
        {withReveal && (
          <button
            type="button"
            className="ms-icon-btn"
            aria-label={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={revealed}
            onClick={() => setRevealed((r) => !r)}
            style={{
              position: 'absolute',
              right: 4,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 44,
              height: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              background: 'transparent',
              color: 'var(--icon-muted)',
              cursor: 'pointer',
              borderRadius: 'var(--radius-m)',
            }}
          >
            {revealed ? (
              <EyeClosed width={20} height={20} aria-hidden="true" />
            ) : (
              <Eye width={20} height={20} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {message && (
        <span id={helpId} className={`field-help${error ? ' is-error' : ''}`} style={{ fontSize: 12, lineHeight: '18px' }}>
          {message}
        </span>
      )}
    </div>
  )
}
