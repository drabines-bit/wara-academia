// Toasts del panel de administración (Toast Light del Wara Design System).
// Se retiran solos a los 3 s; los que ofrecen "Deshacer", a los 5 s.

export type ToastTone = 'success' | 'error' | 'info'

export type ToastOptions = {
  id?: string
  /** Título corto en negrita ("Curso eliminado") */
  title: string
  /** Detalle: qué pasó y con qué */
  text?: string
  tone?: ToastTone
  actionLabel?: string
  onAction?: () => void
  duration?: number
}

export type ToastEventDetail = Required<Pick<ToastOptions, 'id' | 'title' | 'tone' | 'duration'>> &
  Pick<ToastOptions, 'text' | 'actionLabel' | 'onAction'>

export const TOAST_EVENT = 'admin-toast'
export const TOAST_DISMISS_EVENT = 'admin-toast-dismiss'

let counter = 0

export function showToast(opts: ToastOptions): string {
  const id = opts.id ?? `toast-${++counter}-${Date.now()}`
  const detail: ToastEventDetail = {
    id,
    title: opts.title,
    text: opts.text,
    tone: opts.tone ?? 'info',
    duration: opts.duration ?? (opts.actionLabel ? 5000 : 3000),
    actionLabel: opts.actionLabel,
    onAction: opts.onAction,
  }
  window.dispatchEvent(new CustomEvent<ToastEventDetail>(TOAST_EVENT, { detail }))
  return id
}

export function dismissToast(id: string) {
  window.dispatchEvent(new CustomEvent<{ id: string }>(TOAST_DISMISS_EVENT, { detail: { id } }))
}
