import type { ReactNode } from 'react'
import { Breadcrumb, type Crumb } from './Breadcrumb'

/** Encabezado de página del AppShell: título 24px Bold + bajada (WARA.md §11) */
export function PageHead({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="page-head">
      <div className="page-head-txt min-w-0">
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub m-0">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  )
}

/**
 * Encabezado de detalle (plantilla Formulario / detalle): breadcrumb al
 * listado de origen + título 28px Bold; acción a la derecha y estado
 * (chips, descripción) debajo del título.
 */
export function DetailHead({
  crumbs,
  title,
  actions,
  children,
}: {
  crumbs: Crumb[]
  title: string
  actions?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="form-head">
      <Breadcrumb items={crumbs} />
      <div className="form-head-row aw-detail-row">
        <h1 className="form-title min-w-0">{title}</h1>
        {actions && <div className="page-actions shrink-0">{actions}</div>}
      </div>
      {children}
    </div>
  )
}
