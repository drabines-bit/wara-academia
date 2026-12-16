'use client'

import { Check, Xmark } from 'iconoir-react'

// Toast Light del Wara Design System (WARA.md §10.10). El paquete no trae
// contenedor ni temporizador: la posición y la animación van en globals.css
// (.aw-toast) y el tiempo lo maneja quien lo muestra (3 s; 5 s con "Deshacer").

export function Toast({
  open,
  title,
  message,
  onClose,
}: {
  open: boolean
  title: string
  message?: string
  onClose: () => void
}) {
  return (
    <div className="aw-toast-host" aria-live="polite">
      {open && (
        <div
          className="toast-card toast-light aw-toast"
          role="status"
          style={{
            ['--toast-accent' as string]: 'var(--success-300)',
            background: 'var(--bg-base)',
            boxShadow: 'var(--shadow-2)',
          }}
        >
          <span
            className="toast-icon-circle"
            style={{ background: 'var(--success-icon)', color: '#FFFFFF' }}
            aria-hidden="true"
          >
            <Check strokeWidth={2.5} />
          </span>
          <div className="toast-body">
            <b className="toast-title" style={{ color: 'var(--success-icon)' }}>
              {title}
            </b>
            {message && (
              <span className="toast-message" style={{ color: 'var(--text-secondary)' }}>
                {message}
              </span>
            )}
          </div>
          <button
            type="button"
            className="toast-close"
            aria-label="Cerrar aviso"
            onClick={onClose}
            style={{ color: 'var(--text-secondary)', background: 'none', border: 0, padding: 0 }}
          >
            <Xmark />
          </button>
        </div>
      )}
    </div>
  )
}
