'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, InfoCircle, WarningTriangle, Xmark } from 'iconoir-react'
import { TOAST_EVENT, TOAST_DISMISS_EVENT, type ToastEventDetail, type ToastTone } from '@/lib/toast'

// Toast Light del Wara Design System (WARA.md §10.10): se separa con sombra,
// a 24px del borde, 12px entre toasts apilados, se retira solo.

const FAMILY: Record<ToastTone, { icon: string; accent: string; Icon: typeof Check }> = {
  success: { icon: 'var(--success-icon)', accent: 'var(--success-300)', Icon: Check },
  error: { icon: 'var(--danger-icon)', accent: 'var(--danger-300)', Icon: WarningTriangle },
  info: { icon: 'var(--neutral-700)', accent: 'var(--neutral-300)', Icon: InfoCircle },
}

export function Toaster() {
  const [toasts, setToasts] = useState<ToastEventDetail[]>([])
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  const remove = useCallback((id: string) => {
    clearTimeout(timers.current[id])
    delete timers.current[id]
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    function handleAdd(e: Event) {
      const detail = (e as CustomEvent<ToastEventDetail>).detail
      setToasts((prev) => [...prev.filter((t) => t.id !== detail.id), detail].slice(-3))
      timers.current[detail.id] = setTimeout(() => remove(detail.id), detail.duration)
    }
    function handleDismiss(e: Event) {
      remove((e as CustomEvent<{ id: string }>).detail.id)
    }
    window.addEventListener(TOAST_EVENT, handleAdd)
    window.addEventListener(TOAST_DISMISS_EVENT, handleDismiss)
    const timersAtMount = timers.current
    return () => {
      window.removeEventListener(TOAST_EVENT, handleAdd)
      window.removeEventListener(TOAST_DISMISS_EVENT, handleDismiss)
      Object.values(timersAtMount).forEach(clearTimeout)
    }
  }, [remove])

  return (
    <div className="aw-toast-host" aria-live="polite">
      {toasts.map((t) => {
        const f = FAMILY[t.tone]
        return (
          <div
            key={t.id}
            className="toast-card toast-light aw-toast"
            role={t.tone === 'error' ? 'alert' : 'status'}
            onMouseEnter={() => clearTimeout(timers.current[t.id])}
            onMouseLeave={() => {
              timers.current[t.id] = setTimeout(() => remove(t.id), 2000)
            }}
            style={{
              ['--toast-accent' as string]: f.accent,
              background: 'var(--bg-base)',
              boxShadow: 'var(--shadow-2)',
            }}
          >
            <span className="toast-icon-circle" style={{ background: f.icon, color: '#FFFFFF' }} aria-hidden="true">
              <f.Icon strokeWidth={2} />
            </span>
            <div className="toast-body">
              <b className="toast-title" style={{ color: f.icon }}>
                {t.title}
              </b>
              {t.text && (
                <span className="toast-message" style={{ color: 'var(--text-secondary)' }}>
                  {t.text}
                </span>
              )}
              {t.actionLabel && t.onAction && (
                <button
                  type="button"
                  className="aw-toast-action"
                  onClick={() => {
                    t.onAction?.()
                    remove(t.id)
                  }}
                >
                  {t.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              className="toast-close"
              aria-label="Cerrar aviso"
              onClick={() => remove(t.id)}
              style={{ color: 'var(--text-secondary)', background: 'none', border: 0, padding: 0 }}
            >
              <Xmark />
            </button>
          </div>
        )
      })}
    </div>
  )
}
