'use client'

import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle, InfoCircle, WarningTriangle, Xmark } from 'iconoir-react'
import { Button } from './Button'

// Overlays del Wara Design System (WARA.md §10.9). El paquete solo trae el CSS:
// acá van Escape, clic en el fondo, foco atrapado, foco inicial y devolución
// del foco al disparador.

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function useOverlayBehavior(
  open: boolean,
  dialogRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocus?: () => HTMLElement | null | undefined
) {
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    if (!dialog) return

    const focusables = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
    ;(initialFocus?.() ?? focusables()[0])?.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return
      const f = focusables()
      if (f.length === 0) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
    // initialFocus se lee solo al abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, dialogRef])
}

/** Agrega `.show` un frame después de montar, para que corra la transición del paquete */
function useShowClass(open: boolean, refs: RefObject<HTMLElement | null>[]) {
  useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => refs.forEach((r) => r.current?.classList.add('show')))
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
}

export type ConfirmTone = 'danger' | 'warning' | 'info' | 'success'

const TONE: Record<ConfirmTone, { bg: string; fg: string; Icon: typeof InfoCircle }> = {
  danger: { bg: 'var(--danger-100)', fg: 'var(--danger-500)', Icon: WarningTriangle },
  warning: { bg: 'var(--warning-100)', fg: 'var(--warning-600)', Icon: WarningTriangle },
  info: { bg: 'var(--secondary-100)', fg: 'var(--secondary-600)', Icon: InfoCircle },
  success: { bg: 'var(--success-100)', fg: 'var(--success-600)', Icon: CheckCircle },
}

/**
 * Alert Dialog: confirma un sí/no antes de una acción riesgosa. El título
 * nombra el registro; el botón repite la acción ("Eliminar curso"). Foco
 * inicial en "Cancelar".
 */
export function ConfirmDialog({
  open,
  tone = 'danger',
  title,
  description,
  confirmLabel,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  tone?: ConfirmTone
  title: string
  description?: ReactNode
  confirmLabel: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descId = useId()

  useOverlayBehavior(open, cardRef, () => !busy && onCancel(), () => cancelRef.current)
  useShowClass(open, [overlayRef])

  if (!open) return null
  const t = TONE[tone]
  const buttonColor = tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : 'primary'

  return createPortal(
    <div
      ref={overlayRef}
      className="alertdialog-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
    >
      <div
        ref={cardRef}
        className="alertdialog-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        style={{ width: 424, maxWidth: 'calc(100% - 32px)' }}
      >
        <div className="alertdialog-header">
          <span className="alertdialog-close" style={{ background: t.bg, color: t.fg }} aria-hidden="true">
            <t.Icon width={20} height={20} />
          </span>
        </div>
        <div className="alertdialog-content">
          <b className="alertdialog-title" id={titleId}>
            {title}
          </b>
          {description && (
            <div className="alertdialog-desc" id={descId}>
              {description}
            </div>
          )}
        </div>
        <div className="alertdialog-footer">
          <Button ref={cancelRef} variant="outlined" color="ink" size="m" onClick={onCancel} disabled={busy}>
            Cancelar
          </Button>
          <Button color={buttonColor} size="m" onClick={onConfirm} busy={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}

/** Drawer lateral derecho: panel secundario sin salir de la página */
export function Drawer({
  open,
  title,
  onClose,
  footer,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  footer?: ReactNode
  children: ReactNode
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useOverlayBehavior(open, panelRef, onClose)
  useShowClass(open, [overlayRef, panelRef])

  if (!open) return null

  return createPortal(
    <div className="aw-drawer-host">
      <div ref={overlayRef} className="drawer-overlay" onMouseDown={onClose} />
      <div
        ref={panelRef}
        className="drawer-panel aw-drawer"
        data-placement="right"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="drawer-header">
          <b id={titleId}>{title}</b>
          <button
            type="button"
            className="icon-btn"
            aria-label="Cerrar"
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              ['--icobtn-bg' as string]: 'transparent',
              ['--icobtn-fg' as string]: 'var(--text-secondary)',
              boxShadow: 'none',
              border: 'none',
            }}
          >
            <span className="icon-glyph" style={{ width: 16, height: 16 }} aria-hidden="true">
              <Xmark width={16} height={16} />
            </span>
          </button>
        </div>
        <div className="drawer-body">{children}</div>
        {footer && <div className="drawer-footer">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}
