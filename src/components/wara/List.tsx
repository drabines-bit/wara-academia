'use client'

import { useId, useMemo, useState, type ReactNode } from 'react'
import { NavArrowDown, NavArrowLeft, NavArrowRight, Search, Xmark } from 'iconoir-react'

// Piezas de la plantilla Listado con filtros (WARA.md §10.12 y §11).

/* ── Estado en tablas: siempre .st ───────────────────────────────────────── */

export type StTone = 'info' | 'ok' | 'neutral' | 'warn' | 'danger'

export function St({ tone, children }: { tone: StTone; children: ReactNode }) {
  return (
    <span className={`st st-${tone}`}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="3" fill="currentColor" />
      </svg>
      {children}
    </span>
  )
}

/* ── Encabezado del listado ──────────────────────────────────────────────── */

export function ListHead({
  count,
  total,
  singular,
  plural,
  action,
}: {
  count: number
  total: number
  singular: string
  plural: string
  /** La acción principal: Fill de 44px "Nuevo [objeto]" */
  action?: ReactNode
}) {
  const noun = count === 1 ? singular : plural
  return (
    <div className="list-head aw-list-head">
      <div className="list-head-txt">
        <div className="overline">Listado</div>
        <div className="list-count body-lg" aria-live="polite">
          <strong>{count.toLocaleString('es-AR')}</strong> {noun}
          {count === total ? '' : ` visibles con los filtros actuales, de ${total.toLocaleString('es-AR')}`}
        </div>
      </div>
      {action && <div className="page-actions">{action}</div>}
    </div>
  )
}

/* ── Barra de filtros ────────────────────────────────────────────────────── */

export function FilterBar({
  children,
  activeCount,
  onClear,
}: {
  children: ReactNode
  activeCount: number
  onClear: () => void
}) {
  return (
    <div className="filterbar aw-filterbar" role="search" aria-label="Filtros del listado">
      <div className="filterbar-row aw-filterbar-row">{children}</div>
      <div className="filterbar-foot" style={{ minHeight: 0 }}>
        <div className="fb-chips">
          {activeCount === 0 ? (
            <span className="fb-empty body-md text-[var(--text-secondary)]">Sin filtros aplicados</span>
          ) : (
            <button type="button" className="fb-clear" onClick={onClear}>
              Limpiar filtros ({activeCount})
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function SearchFilter({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
}) {
  const id = useId()
  return (
    <div className="fb-field is-grow">
      <label className="fb-label" htmlFor={id}>
        {label}
      </label>
      <div className="fb-ctrl">
        <Search className="is-lead" width={18} height={18} aria-hidden="true" />
        <input
          id={id}
          type="search"
          className={`input-field input-outlined has-lead${value ? ' is-filled' : ''}`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onChange('')
          }}
          style={{ paddingRight: value ? 44 : undefined }}
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Limpiar ${label.toLowerCase()}`}
            className="aw-clear-btn"
          >
            <Xmark width={16} height={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}

export function SelectFilter({
  label,
  value,
  onChange,
  options,
  width = 200,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  width?: number
}) {
  const id = useId()
  return (
    <div className="fb-field aw-fb-select" style={{ width }}>
      <label className="fb-label" htmlFor={id}>
        {label}
      </label>
      <div className="fb-ctrl">
        <select
          id={id}
          className="input-field input-outlined"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <NavArrowDown className="is-trail" width={16} height={16} aria-hidden="true" />
      </div>
    </div>
  )
}

/** Control segmentado con el conteo de cada valor */
export function SegFilter<V extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: V
  onChange: (v: V) => void
  options: { value: V; label: string; count: number; dot: string }[]
}) {
  const id = useId()
  return (
    <div className="fb-field min-w-0">
      <span className="fb-label" id={id}>
        {label}
      </span>
      <div className="fb-seg aw-seg" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            <i style={{ background: o.dot }} aria-hidden="true" />
            {o.label} <small>{o.count}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── Paginación ──────────────────────────────────────────────────────────── */

const PAGE_SIZES = [10, 25, 50]

export function usePagination<T>(items: T[], initialPageSize = 25, initialPage = 1) {
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [rawPage, setPage] = useState(initialPage)
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const page = Math.min(rawPage, pageCount)
  const pageItems = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  )
  return {
    page,
    pageSize,
    pageCount,
    pageItems,
    total: items.length,
    setPage,
    setPageSize: (n: number) => {
      setPageSize(n)
      setPage(1)
    },
  }
}

function pageList(page: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const out: (number | '…')[] = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(count - 1, page + 1)
  if (start > 2) out.push('…')
  for (let i = start; i <= end; i++) out.push(i)
  if (end < count - 1) out.push('…')
  out.push(count)
  return out
}

/** Pie de tabla: "Mostrando 1–10 de 48" + filas por página + paginación */
export function TableFoot({
  page,
  pageSize,
  pageCount,
  total,
  setPage,
  setPageSize,
}: ReturnType<typeof usePagination<unknown>>) {
  const id = useId()
  if (total === 0) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <div className="tb-foot">
      <span aria-live="polite">
        Mostrando <b>{from.toLocaleString('es-AR')}–{to.toLocaleString('es-AR')}</b> de{' '}
        <b>{total.toLocaleString('es-AR')}</b>
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <label className="pp" htmlFor={id}>
          Filas por página
          <select id={id} value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {pageCount > 1 && (
          <nav className="pg" aria-label="Paginación">
            <button type="button" aria-label="Página anterior" disabled={page === 1} onClick={() => setPage(page - 1)}>
              <NavArrowLeft width={16} height={16} aria-hidden="true" />
            </button>
            {pageList(page, pageCount).map((p, i) =>
              p === '…' ? (
                <span key={`e${i}`} className="px-1" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  className={p === page ? 'is-active' : undefined}
                  aria-current={p === page ? 'page' : undefined}
                  aria-label={`Página ${p}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              )
            )}
            <button
              type="button"
              aria-label="Página siguiente"
              disabled={page === pageCount}
              onClick={() => setPage(page + 1)}
            >
              <NavArrowRight width={16} height={16} aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </div>
  )
}

/* ── Estados de la tabla ─────────────────────────────────────────────────── */

export function TableState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="tb-state">
      <span className="tb-state-ic" aria-hidden="true">
        {icon}
      </span>
      <span className="tb-state-title">{title}</span>
      {children && <span className="max-w-md">{children}</span>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

/** Celda vacía: "—" con "Sin dato" para lectores de pantalla */
export function Empty() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">Sin dato</span>
    </>
  )
}
