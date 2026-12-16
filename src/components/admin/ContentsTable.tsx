'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { EditPencil, MediaVideoList, Search } from 'iconoir-react'
import { deleteContent } from '@/app/actions/admin'
import { useOptimisticRows } from '@/hooks/useOptimisticRows'
import { matchesQuery } from '@/lib/text'
import { Button, buttonLook } from '@/components/wara/Button'
import { ConfirmDialog } from '@/components/wara/Overlay'
import { RowMenu } from '@/components/wara/RowMenu'
import {
  FilterBar,
  ListHead,
  SearchFilter,
  SegFilter,
  SelectFilter,
  TableFoot,
  TableState,
  usePagination,
} from '@/components/wara/List'
import type { ComplexityLevel, Content, ContentSource, ContentType, Product } from '@/types/database'

export const COMPLEXITY_LABEL: Record<ComplexityLevel, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
}

const TYPE_LABEL: Record<ContentType, string> = {
  video: 'Video',
  pdf: 'PDF',
  audio: 'Audio',
  web: 'Sitio web',
  otro: 'Otro',
}

const SOURCE_LABEL: Record<ContentSource, string> = {
  drive: 'Google Drive',
  youtube: 'YouTube',
  web: 'Enlace web',
}

export type ContentRow = Content & { productName: string }

type LevelFilter = 'all' | ComplexityLevel

export function ContentsTable({
  contents,
  products,
  initialProductId = '',
}: {
  contents: ContentRow[]
  products: Pick<Product, 'id' | 'name'>[]
  initialProductId?: string
}) {
  const router = useRouter()
  const { rows, optimisticDelete } = useOptimisticRows(contents)
  const [productFilter, setProductFilter] = useState(initialProductId)
  const [level, setLevel] = useState<LevelFilter>('all')
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState<ContentRow | null>(null)

  // El conteo por nivel respeta los demás filtros
  const base = useMemo(
    () =>
      rows.filter((c) => {
        if (productFilter && c.product_id !== productFilter) return false
        return matchesQuery(`${c.title} ${c.description ?? ''} ${c.productName}`, query)
      }),
    [rows, productFilter, query]
  )
  const filtered = useMemo(() => (level === 'all' ? base : base.filter((c) => c.complexity === level)), [base, level])
  const pagination = usePagination(filtered, 25)

  const countBy = (l: ComplexityLevel) => base.filter((c) => c.complexity === l).length
  const activeFilters = (query.trim() ? 1 : 0) + (productFilter ? 1 : 0) + (level !== 'all' ? 1 : 0)
  const clear = () => {
    setQuery('')
    setProductFilter('')
    setLevel('all')
  }

  function confirmDelete() {
    if (!toDelete) return
    const c = toDelete
    setToDelete(null)
    optimisticDelete(c, {
      title: 'Contenido eliminado',
      text: `Se eliminó «${c.title}».`,
      run: async () => {
        const fd = new FormData()
        fd.append('id', c.id)
        const result = await deleteContent(fd)
        if (result.error) throw new Error(result.error)
      },
    })
  }

  const newHref = productFilter ? `/admin/contenidos/nuevo?producto=${productFilter}` : '/admin/contenidos/nuevo'
  const newLook = buttonLook({ variant: 'fill', height: 44 })
  const newAction = (
    <Link href={newHref} className={newLook.className} style={newLook.style}>
      <span>Nuevo contenido</span>
    </Link>
  )

  return (
    <div className="page-body">
      <ListHead count={filtered.length} total={rows.length} singular="contenido" plural="contenidos" action={newAction} />

      <FilterBar activeCount={activeFilters} onClear={clear}>
        <SearchFilter label="Buscar contenido" placeholder="Título, descripción o curso" value={query} onChange={setQuery} />
        <SelectFilter
          label="Curso"
          value={productFilter}
          onChange={setProductFilter}
          width={220}
          options={[{ value: '', label: 'Todos los cursos' }, ...products.map((p) => ({ value: p.id, label: p.name }))]}
        />
        <SegFilter<LevelFilter>
          label="Nivel"
          value={level}
          onChange={setLevel}
          options={[
            { value: 'all', label: 'Todos', count: base.length, dot: 'var(--neutral-400)' },
            { value: 'basico', label: 'Básico', count: countBy('basico'), dot: 'var(--success-400)' },
            { value: 'intermedio', label: 'Intermedio', count: countBy('intermedio'), dot: 'var(--warning-400)' },
            { value: 'avanzado', label: 'Avanzado', count: countBy('avanzado'), dot: 'var(--primary-400)' },
          ]}
        />
      </FilterBar>

      <div className="tb-wrap" role="region" aria-label="Contenidos" tabIndex={0}>
        {rows.length === 0 ? (
          <TableState icon={<MediaVideoList width={24} height={24} />} title="Todavía no hay contenidos" action={newAction}>
            Cargá el primero a mano o importalos en bloque desde una carpeta de Google Drive.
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
            Probá con otro curso, otro nivel o una búsqueda distinta.
          </TableState>
        ) : (
          <table className="tb">
            <caption className="sr-only">Contenidos ordenados por orden de aparición</caption>
            <thead>
              <tr>
                <th scope="col">Contenido</th>
                <th scope="col">Curso</th>
                <th scope="col">Nivel</th>
                <th scope="col">Formato</th>
                <th scope="col" className="is-num">
                  Orden
                </th>
                <th scope="col" className="col-actions">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pagination.pageItems.map((c) => (
                <tr key={c.id}>
                  <th scope="row" className="row-h aw-cell-main">
                    <Link href={`/admin/contenidos/${c.id}`} className="tb-link block max-w-[360px] truncate" title={c.title}>
                      {c.title}
                    </Link>
                    {c.description && (
                      <span className="sub block max-w-[360px] truncate" title={c.description}>
                        {c.description}
                      </span>
                    )}
                  </th>
                  <td>
                    <span className="block max-w-[220px] truncate" title={c.productName}>
                      {c.productName}
                    </span>
                  </td>
                  <td>{COMPLEXITY_LABEL[c.complexity]}</td>
                  <td>
                    {TYPE_LABEL[c.type]}
                    <span className="sub">{SOURCE_LABEL[c.source]}</span>
                  </td>
                  <td className="is-num num">{c.sort_order}</td>
                  <td className="col-actions">
                    <div className="row-act">
                      <Link href={`/admin/contenidos/${c.id}`} className="ms-icon-btn" aria-label={`Editar ${c.title}`} title={`Editar ${c.title}`}>
                        <EditPencil width={16} height={16} aria-hidden="true" />
                      </Link>
                      <RowMenu
                        label={`Más acciones para ${c.title}`}
                        items={[
                          { label: 'Ver curso', onSelect: () => router.push(`/admin/productos/${c.product_id}`) },
                          { label: 'Filtrar por este curso', onSelect: () => setProductFilter(c.product_id) },
                          { label: 'Eliminar contenido', danger: true, separatorBefore: true, onSelect: () => setToDelete(c) },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <TableFoot {...pagination} />

      <ConfirmDialog
        open={!!toDelete}
        title={`¿Eliminar el contenido «${toDelete?.title ?? ''}»?`}
        description="Deja de verse en el curso y se pierde el progreso de los alumnos en este contenido. Vas a tener 5 segundos para deshacerlo."
        confirmLabel="Eliminar contenido"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
