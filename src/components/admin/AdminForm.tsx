'use client'

import { useActionState, useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Alert } from '@/components/wara/Alert'
import { Button } from '@/components/wara/Button'
import { ConfirmDialog } from '@/components/wara/Overlay'
import { SaveBar, saveStatus } from '@/components/wara/SaveBar'
import { showToast } from '@/lib/toast'

type FormState = { error?: string; success?: boolean } | undefined

export type DestructiveAction = {
  /** Label del botón y de la confirmación: "Eliminar curso" */
  label: string
  title: string
  description: string
  run: () => Promise<void>
  redirectTo: string
  toastTitle: string
  toastText?: string
}

/** Valores del formulario como texto, para comparar contra el estado inicial */
function serialize(form: HTMLFormElement | null) {
  if (!form) return ''
  return Array.from(new FormData(form).entries())
    .map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`)
    .join('&')
}

/**
 * Formulario de la plantilla FormPage (WARA.md §11): secciones + barra de
 * guardado fija con el estado visible ("Cambios sin guardar"), Cancelar +
 * Guardar y, en edición, la acción destructiva con Alert Dialog.
 *
 * Envía desde onSubmit (no con la prop action) para que React no vacíe los
 * campos cuando el servidor devuelve un error.
 */
export function AdminForm({
  action,
  cancelHref,
  submitLabel,
  details,
  destructive,
  children,
  preview,
  onDiscard,
  onSaved,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>
  /** Sin cancelHref, el botón secundario descarta los cambios */
  cancelHref?: string
  submitLabel: string
  details: { pristine: string; dirty: string; saved?: string }
  destructive?: DestructiveAction
  children: ReactNode
  /** Vista previa al costado del formulario (en mobile, debajo) */
  preview?: ReactNode
  /** Restablece los campos controlados al descartar */
  onDiscard?: () => void
  /** Se llama cuando el servidor confirma el guardado (acciones que no redirigen) */
  onSaved?: () => void
}) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const baseline = useRef('')
  const [dirty, setDirty] = useState(false)
  const [saved, setSaved] = useState(false)
  const [submittedAt, setSubmittedAt] = useState(0)
  const [state, formAction, pending] = useActionState(async (prev: FormState, fd: FormData) => {
    const result = await action(prev, fd)
    if (result?.success) {
      baseline.current = serialize(formRef.current)
      setDirty(false)
      setSaved(true)
      onSaved?.()
    }
    return result
  }, undefined)
  const [, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    baseline.current = serialize(formRef.current)
  }, [])

  const recompute = useCallback(() => {
    // Los campos controlados actualizan el DOM después del evento
    requestAnimationFrame(() => {
      setDirty(serialize(formRef.current) !== baseline.current)
      setSaved(false)
    })
  }, [])

  // Aviso del navegador si se sale con cambios sin guardar
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const error = state?.error
  const status = saveStatus({ pending: pending || deleting, dirty, error: Boolean(error) && !dirty, saved })
  const detail =
    status === 'saving'
      ? deleting
        ? 'Eliminando…'
        : 'Guardando los cambios.'
      : status === 'error'
        ? (error ?? 'Revisá los datos y probá de nuevo.')
        : status === 'dirty'
          ? details.dirty
          : status === 'saved'
            ? (details.saved ?? 'Los cambios están guardados.')
            : details.pristine

  function discard() {
    formRef.current?.reset()
    onDiscard?.()
    recompute()
  }

  async function runDelete() {
    if (!destructive) return
    setDeleting(true)
    try {
      await destructive.run()
      baseline.current = serialize(formRef.current)
      setDirty(false)
      showToast({ title: destructive.toastTitle, text: destructive.toastText, tone: 'success' })
      router.push(destructive.redirectTo)
    } catch (e) {
      showToast({
        title: 'No se pudo eliminar',
        text: e instanceof Error ? e.message : 'Probá de nuevo en unos segundos.',
        tone: 'error',
      })
      setDeleting(false)
    } finally {
      setConfirming(false)
    }
  }

  return (
    <form
      ref={formRef}
      className="aw-form-page"
      onChange={recompute}
      onInput={recompute}
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        setSubmittedAt(Date.now())
        startTransition(() => formAction(fd))
      }}
    >
      <div className={`page-body aw-form-body${preview ? ' is-split' : ''}`}>
        {error && !pending && (
          <Alert key={submittedAt} tone="danger" title="No se guardó" role="alert">
            {error}
          </Alert>
        )}
        {preview ? (
          <div className="aw-form-split">
            <div className="aw-form-main">{children}</div>
            <aside className="aw-form-preview" aria-label="Vista previa">
              {preview}
            </aside>
          </div>
        ) : (
          children
        )}
      </div>

      <SaveBar
        status={status}
        detail={detail}
        cancelHref={cancelHref}
        onCancel={cancelHref ? undefined : discard}
        cancelLabel={cancelHref ? undefined : 'Descartar cambios'}
        cancelDisabled={!cancelHref && !dirty}
        submitLabel={submitLabel}
        submitDisabled={deleting}
        destructive={
          destructive && (
            <Button
              variant="outlined"
              color="danger"
              height={48}
              onClick={() => setConfirming(true)}
              disabled={pending || deleting}
            >
              {destructive.label}
            </Button>
          )
        }
      />

      {destructive && (
        <ConfirmDialog
          open={confirming}
          title={destructive.title}
          description={destructive.description}
          confirmLabel={destructive.label}
          busy={deleting}
          onConfirm={runDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </form>
  )
}

/** Nombre → slug mientras la persona no edite el slug a mano */
export function useAutoSlug(initialName: string, initialSlug: string, enabled: boolean, slugify: (s: string) => string) {
  const [name, setName] = useState(initialName)
  const [slug, setSlug] = useState(initialSlug)
  const [touched, setTouched] = useState(!enabled)
  return {
    name,
    slug,
    onName: (v: string) => {
      setName(v)
      if (!touched) setSlug(slugify(v))
    },
    onSlug: (v: string) => {
      setSlug(v)
      setTouched(true)
    },
  }
}
