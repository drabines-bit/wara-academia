import type { ReactNode } from 'react'

/** Marco de vista previa al costado de un formulario de configuración */
export function PreviewPanel({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="aw-preview">
      <div className="flex flex-col gap-1">
        <div className="overline">Vista previa</div>
        <p className="body-md m-0 text-[var(--text-secondary)]">{caption}</p>
      </div>
      <div className="aw-preview-frame">{children}</div>
    </div>
  )
}
