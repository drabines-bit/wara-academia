'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { Button, buttonLook } from './Button'

export type SaveStatus = 'pristine' | 'dirty' | 'saving' | 'error' | 'saved'

const DOT: Record<SaveStatus, string> = {
  pristine: 'var(--neutral-400)',
  dirty: 'var(--color-warning)',
  saving: 'var(--neutral-400)',
  error: 'var(--color-danger)',
  saved: 'var(--color-success)',
}

const TITLE: Record<SaveStatus, string> = {
  pristine: 'Sin cambios',
  dirty: 'Cambios sin guardar',
  saving: 'Guardando',
  error: 'No se guardó',
  saved: 'Guardado',
}

/** Estado del formulario a partir de lo que se sabe en el cliente */
export function saveStatus({
  pending,
  dirty,
  error,
  saved,
}: {
  pending: boolean
  dirty: boolean
  error?: boolean
  saved?: boolean
}): SaveStatus {
  if (pending) return 'saving'
  if (error) return 'error'
  if (dirty) return 'dirty'
  if (saved) return 'saved'
  return 'pristine'
}

/**
 * Barra de guardado fija al pie (WARA.md §11, FormPage): estado con
 * aria-live, Cancelar (Outlined) + Guardar (Fill) de 48px y, solo en
 * edición, la acción destructiva a la izquierda.
 */
export function SaveBar({
  status,
  detail,
  cancelHref,
  onCancel,
  cancelLabel = 'Cancelar',
  submitLabel,
  submitDisabled,
  cancelDisabled,
  destructive,
}: {
  status: SaveStatus
  detail: string
  cancelHref?: string
  onCancel?: () => void
  cancelLabel?: string
  submitLabel: string
  submitDisabled?: boolean
  cancelDisabled?: boolean
  destructive?: ReactNode
}) {
  const cancel = buttonLook({ variant: 'outlined', color: 'neutral', height: 48 })
  return (
    <div className="savebar aw-savebar" role="region" aria-label="Acciones de guardado">
      <div className="savebar-status" aria-live="polite">
        <i aria-hidden="true" style={{ background: DOT[status] }} />
        <span className="body-md">
          <strong>{TITLE[status]}</strong> · {detail}
        </span>
      </div>
      <div className="savebar-row aw-savebar-row">
        <div className="aw-savebar-danger">{destructive}</div>
        <div className="page-actions">
          {cancelHref ? (
            <Link href={cancelHref} className={cancel.className} style={cancel.style}>
              <span>{cancelLabel}</span>
            </Link>
          ) : (
            <Button variant="outlined" color="neutral" height={48} onClick={onCancel} disabled={cancelDisabled || status === 'saving'}>
              {cancelLabel}
            </Button>
          )}
          <Button type="submit" height={48} busy={status === 'saving'} disabled={submitDisabled}>
            {status === 'saving' ? 'Guardando…' : submitLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
