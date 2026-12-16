'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bell,
  BookStack,
  ChatBubble,
  DataTransferBoth,
  Group,
  Import,
  Label,
  Medal,
  MediaVideoList,
  Megaphone,
  PlusCircle,
  Search,
  StatsReport,
  User,
  ViewGrid,
} from 'iconoir-react'
import { getAdminSearchIndex, type AdminSearchItem } from '@/app/actions/admin'
import { matchesQuery } from '@/lib/text'

type Icon = typeof Search
type QuickAction = { label: string; href: string; Icon: Icon; group: 'Ir a' | 'Acciones' }

const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Resumen', href: '/admin', Icon: ViewGrid, group: 'Ir a' },
  { label: 'Usuarios', href: '/admin/usuarios', Icon: Group, group: 'Ir a' },
  { label: 'Cursos', href: '/admin/productos', Icon: BookStack, group: 'Ir a' },
  { label: 'Contenidos', href: '/admin/contenidos', Icon: MediaVideoList, group: 'Ir a' },
  { label: 'Categorías', href: '/admin/categorias', Icon: Label, group: 'Ir a' },
  { label: 'Novedades', href: '/admin/novedades', Icon: Megaphone, group: 'Ir a' },
  { label: 'Reportes', href: '/admin/reportes', Icon: StatsReport, group: 'Ir a' },
  { label: 'Nuevo curso', href: '/admin/productos/nuevo', Icon: PlusCircle, group: 'Acciones' },
  { label: 'Nuevo contenido', href: '/admin/contenidos/nuevo', Icon: PlusCircle, group: 'Acciones' },
  { label: 'Nueva novedad', href: '/admin/novedades/nueva', Icon: PlusCircle, group: 'Acciones' },
  { label: 'Importar contenidos', href: '/admin/contenidos/importar', Icon: Import, group: 'Acciones' },
  { label: 'Enviar notificación', href: '/admin/notificaciones', Icon: Bell, group: 'Acciones' },
  { label: 'Plantilla de certificado', href: '/admin/certificado', Icon: Medal, group: 'Acciones' },
  { label: 'Pantalla de bienvenida', href: '/admin/bienvenida', Icon: ChatBubble, group: 'Acciones' },
  { label: 'Conexión a Odoo', href: '/admin/odoo', Icon: DataTransferBoth, group: 'Acciones' },
]

const KIND: Record<AdminSearchItem['kind'], { group: string; Icon: Icon }> = {
  user: { group: 'Usuarios', Icon: User },
  product: { group: 'Cursos', Icon: BookStack },
  content: { group: 'Contenidos', Icon: MediaVideoList },
}

type Row = {
  key: string
  group: string
  Icon: Icon
  label: string
  sublabel?: string
  href: string
  showHeader: boolean
}

/**
 * Búsqueda global del admin (Ctrl/⌘ + K): ir a una sección, a una acción o
 * a un usuario, curso o contenido. Modal de un solo objetivo con <dialog>.
 */
export function CommandPalette() {
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const [index, setIndex] = useState<AdminSearchItem[] | null>(null)
  const [loading, setLoading] = useState(false)

  const open = useCallback(() => {
    setQuery('')
    setSelected(0)
    dialogRef.current?.showModal()
    if (index === null && !loading) {
      setLoading(true)
      getAdminSearchIndex()
        .then(setIndex)
        .catch(() => setIndex([]))
        .finally(() => setLoading(false))
    }
  }, [index, loading])

  const close = useCallback(() => {
    dialogRef.current?.close()
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dialogRef.current?.open) close()
        else open()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  const rows = useMemo<Row[]>(() => {
    const q = query.trim()
    type DraftRow = Omit<Row, 'showHeader'>
    const quick: DraftRow[] = QUICK_ACTIONS.filter((a) => !q || matchesQuery(a.label, q)).map((a) => ({
      key: `quick-${a.href}`,
      group: a.group,
      Icon: a.Icon,
      label: a.label,
      href: a.href,
    }))

    const entities: DraftRow[] = !q
      ? []
      : (index ?? [])
          .filter((item) => matchesQuery(`${item.title} ${item.subtitle}`, q))
          .slice(0, 30)
          .map((item) => ({
            key: `${item.kind}-${item.id}`,
            group: KIND[item.kind].group,
            Icon: KIND[item.kind].Icon,
            label: item.title,
            sublabel: item.subtitle,
            href: item.href,
          }))

    const combined = q ? [...quick, ...entities] : quick
    return combined.map((row, i) => ({ ...row, showHeader: i === 0 || row.group !== combined[i - 1].group }))
  }, [query, index])

  const clampedSelected = Math.min(selected, Math.max(rows.length - 1, 0))

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-row-index="${clampedSelected}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [clampedSelected])

  function select(row: Row) {
    close()
    router.push(row.href)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected(Math.min(clampedSelected + 1, rows.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected(Math.max(clampedSelected - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const row = rows[clampedSelected]
      if (row) select(row)
    }
  }

  const activeId = rows[clampedSelected] ? `cmdk-${rows[clampedSelected].key}` : undefined

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="shell-btn is-icon"
        aria-label="Buscar en el panel (Ctrl + K)"
        aria-keyshortcuts="Control+K"
        title="Buscar en el panel (Ctrl + K)"
        aria-haspopup="dialog"
      >
        <Search width={22} height={22} aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        className="cmdk-dialog"
        aria-label="Buscar en el panel de administración"
        onClose={() => setQuery('')}
        onClick={(e) => {
          if (e.target === dialogRef.current) close()
        }}
      >
        <div className="aw-cmdk">
          <div className="aw-cmdk-head">
            <Search width={20} height={20} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSelected(0)
              }}
              onKeyDown={handleKeyDown}
              placeholder="Usuario, curso, contenido o acción"
              aria-label="Buscar en el panel de administración"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-activedescendant={activeId}
              className="aw-cmdk-input"
            />
            <kbd className="aw-kbd">Esc</kbd>
          </div>

          <div ref={listRef} id="cmdk-list" role="listbox" aria-label="Resultados" className="aw-cmdk-list">
            {loading && query.trim() !== '' && (
              <p className="body-md m-0 px-3 py-4 text-center text-[var(--text-secondary)]">
                Buscando en usuarios, cursos y contenidos…
              </p>
            )}
            {rows.length === 0 && !loading && (
              <p className="body-md m-0 px-3 py-4 text-center text-[var(--text-secondary)]">
                Sin resultados para «{query.trim()}». Probá con un nombre, un email o el título de un curso.
              </p>
            )}
            {rows.map((row, i) => (
              <div key={row.key}>
                {row.showHeader && <p className="ms-menu-group m-0">{row.group}</p>}
                <button
                  type="button"
                  id={`cmdk-${row.key}`}
                  data-row-index={i}
                  role="option"
                  aria-selected={i === clampedSelected}
                  tabIndex={-1}
                  onMouseEnter={() => setSelected(i)}
                  onClick={() => select(row)}
                  className={`ms-menu-item aw-cmdk-item${i === clampedSelected ? ' is-selected' : ''}`}
                >
                  <row.Icon width={18} height={18} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
                  <span className="min-w-0 flex-1 truncate">{row.label}</span>
                  {row.sublabel && (
                    <span className="body-md max-w-[45%] shrink-0 truncate text-[var(--text-secondary)]">
                      {row.sublabel}
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
