'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { EditPencil, Megaphone, Search } from 'iconoir-react'
import { deleteNews } from '@/app/actions/admin'
import { useOptimisticRows } from '@/hooks/useOptimisticRows'
import { matchesQuery } from '@/lib/text'
import { NEWS_CATEGORY, NEWS_CATEGORY_ORDER, formatDate, newsAnchor } from '@/components/alumno/news-meta'
import { Button, buttonLook } from '@/components/wara/Button'
import { Chip } from '@/components/wara/Chip'
import { ConfirmDialog } from '@/components/wara/Overlay'
import { RowMenu } from '@/components/wara/RowMenu'
import {
  Empty,
  FilterBar,
  ListHead,
  SearchFilter,
  SegFilter,
  SelectFilter,
  St,
  TableFoot,
  TableState,
  usePagination,
} from '@/components/wara/List'
import type { News, NewsAudience, NewsCategory } from '@/types/database'

export const AUDIENCE_LABEL: Record<NewsAudience, string> = {
  todos: 'Todos',
  cliente: 'Clientes',
  empleado: 'Empleados',
}

export type NewsRow = News & { productName: string | null }

type StateFilter = 'all' | 'published' | 'scheduled'

/** Hora del día en pantalla: 14:30 hs (WARA.md §13) */
function formatTime(iso: string) {
  return (
    new Date(iso).toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'America/Argentina/Buenos_Aires',
    }) + ' hs'
  )
}

export function NewsTable({ news, now }: { news: NewsRow[]; now: number }) {
  const { rows, optimisticDelete } = useOptimisticRows(news)
  const [category, setCategory] = useState<'' | NewsCategory>('')
  const [state, setState] = useState<StateFilter>('all')
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState<NewsRow | null>(null)

  const isScheduled = (n: NewsRow) => new Date(n.publish_at).getTime() > now

  const base = useMemo(
    () =>
      rows.filter((n) => {
        if (category && n.category !== category) return false
        return matchesQuery(`${n.title} ${n.body} ${n.productName ?? ''}`, query)
      }),
    [rows, category, query]
  )
  const scheduledCount = base.filter(isScheduled).length
  const filtered = useMemo(
    () =>
      state === 'all'
        ? base
        : base.filter((n) => (state === 'scheduled' ? new Date(n.publish_at).getTime() > now : new Date(n.publish_at).getTime() <= now)),
    [base, state, now]
  )
  const pagination = usePagination(filtered, 25)

  const activeFilters = (query.trim() ? 1 : 0) + (category ? 1 : 0) + (state !== 'all' ? 1 : 0)
  const clear = () => {
    setQuery('')
    setCategory('')
    setState('all')
  }

  function confirmDelete() {
    if (!toDelete) return
    const n = toDelete
    setToDelete(null)
    optimisticDelete(n, {
      title: 'Novedad eliminada',
      text: `Se eliminó «${n.title}».`,
      run: async () => {
        const fd = new FormData()
        fd.append('id', n.id)
        const result = await deleteNews(fd)
        if (result.error) throw new Error(result.error)
      },
    })
  }

  const newLook = buttonLook({ variant: 'fill', height: 44 })
  const newAction = (
    <Link href="/admin/novedades/nueva" className={newLook.className} style={newLook.style}>
      <span>Nueva novedad</span>
    </Link>
  )

  return (
    <div className="page-body">
      <ListHead count={filtered.length} total={rows.length} singular="novedad" plural="novedades" action={newAction} />

      <FilterBar activeCount={activeFilters} onClear={clear}>
        <SearchFilter label="Buscar novedad" placeholder="Título, texto o curso" value={query} onChange={setQuery} />
        <SelectFilter
          label="Categoría"
          value={category}
          onChange={(v) => setCategory(v as '' | NewsCategory)}
          width={200}
          options={[
            { value: '', label: 'Todas las categorías' },
            ...NEWS_CATEGORY_ORDER.map((c) => ({ value: c, label: NEWS_CATEGORY[c].label })),
          ]}
        />
        <SegFilter<StateFilter>
          label="Estado"
          value={state}
          onChange={setState}
          options={[
            { value: 'all', label: 'Todas', count: base.length, dot: 'var(--neutral-400)' },
            { value: 'published', label: 'Publicadas', count: base.length - scheduledCount, dot: 'var(--success-400)' },
            { value: 'scheduled', label: 'Programadas', count: scheduledCount, dot: 'var(--warning-400)' },
          ]}
        />
      </FilterBar>

      <div className="tb-wrap" role="region" aria-label="Novedades" tabIndex={0}>
        {rows.length === 0 ? (
          <TableState icon={<Megaphone width={24} height={24} />} title="Todavía no hay novedades" action={newAction}>
            Contales a los alumnos sobre cursos nuevos, funciones o avisos generales.
          </TableState>
        ) : filtered.length === 0 ? (
          <TableState
            icon={<Search width={24} height={24} />}
            title="Sin resultados para estos filtros"
            action={
              <Button variant="outlined" color="ink" size="m" onClick={clear}>
                Limpiar filtros
              </Button>
            }
          >
            Probá con otra categoría, otro estado o una búsqueda distinta.
          </TableState>
        ) : (
          <table className="tb">
            <caption className="sr-only">Novedades ordenadas por fecha de publicación, de la más reciente a la más antigua</caption>
            <thead>
              <tr>
                <th scope="col">Novedad</th>
                <th scope="col">Categoría</th>
                <th scope="col">Audiencia</th>
                <th scope="col">Curso</th>
                <th scope="col" aria-sort="descending">
                  Publicación
                </th>
                <th scope="col">Estado</th>
                <th scope="col" className="col-actions">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pagination.pageItems.map((n) => {
                const scheduled = isScheduled(n)
                return (
                  <tr key={n.id}>
                    <th scope="row" className="row-h aw-cell-main">
                      <Link href={`/admin/novedades/${n.id}`} className="tb-link block max-w-[280px] truncate" title={n.title}>
                        {n.title}
                      </Link>
                      <span className="sub block max-w-[280px] truncate">{n.body}</span>
                    </th>
                    <td>
                      <Chip tone={NEWS_CATEGORY[n.category].tone}>{NEWS_CATEGORY[n.category].label}</Chip>
                    </td>
                    <td>{AUDIENCE_LABEL[n.audience]}</td>
                    <td>
                      {n.productName ? (
                        <span className="block max-w-[200px] truncate" title={n.productName}>
                          {n.productName}
                        </span>
                      ) : (
                        <Empty />
                      )}
                    </td>
                    <td className="num">
                      {formatDate(n.publish_at)}
                      <span className="sub">{formatTime(n.publish_at)}</span>
                    </td>
                    <td>{scheduled ? <St tone="warn">Programada</St> : <St tone="ok">Publicada</St>}</td>
                    <td className="col-actions">
                      <div className="row-act">
                        <Link href={`/admin/novedades/${n.id}`} className="ms-icon-btn" aria-label={`Editar ${n.title}`} title={`Editar ${n.title}`}>
                          <EditPencil width={16} height={16} aria-hidden="true" />
                        </Link>
                        <RowMenu
                          label={`Más acciones para ${n.title}`}
                          items={[
                            {
                              label: 'Ver como alumno',
                              disabled: scheduled,
                              onSelect: () => window.open(`/novedades#${newsAnchor(n.id)}`, '_blank'),
                            },
                            { label: 'Eliminar novedad', danger: true, separatorBefore: true, onSelect: () => setToDelete(n) },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
      <TableFoot {...pagination} />

      <ConfirmDialog
        open={!!toDelete}
        title={`¿Eliminar la novedad «${toDelete?.title ?? ''}»?`}
        description="Deja de verse en Novedades y en el inicio de los alumnos. Vas a tener 5 segundos para deshacerlo."
        confirmLabel="Eliminar novedad"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
