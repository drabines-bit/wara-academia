'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { BookStack, EditPencil, Search } from 'iconoir-react'
import { deleteProduct } from '@/app/actions/admin'
import { useOptimisticRows } from '@/hooks/useOptimisticRows'
import { matchesQuery } from '@/lib/text'
import { Button, buttonLook } from '@/components/wara/Button'
import { ConfirmDialog } from '@/components/wara/Overlay'
import { RowMenu } from '@/components/wara/RowMenu'
import {
  Empty,
  FilterBar,
  ListHead,
  SearchFilter,
  SelectFilter,
  St,
  TableFoot,
  TableState,
  usePagination,
} from '@/components/wara/List'
import type { Product } from '@/types/database'

export type ProductRow = Product & { contentCount: number }

export function ProductsTable({
  products,
  categories,
}: {
  products: ProductRow[]
  categories: { id: string; name: string }[]
}) {
  const router = useRouter()
  const { rows, optimisticDelete } = useOptimisticRows(products)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [toDelete, setToDelete] = useState<ProductRow | null>(null)

  const categoryName = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories])

  const filtered = useMemo(
    () =>
      rows.filter((p) => {
        if (category === 'none' && p.category_id) return false
        if (category && category !== 'none' && p.category_id !== category) return false
        const cat = p.category_id ? categoryName[p.category_id] ?? '' : ''
        return matchesQuery(`${p.name} ${p.slug} ${cat}`, query)
      }),
    [rows, query, category, categoryName]
  )
  const pagination = usePagination(filtered, 25)

  const activeFilters = (query.trim() ? 1 : 0) + (category ? 1 : 0)
  const clear = () => {
    setQuery('')
    setCategory('')
  }

  function confirmDelete() {
    if (!toDelete) return
    const p = toDelete
    setToDelete(null)
    optimisticDelete(p, {
      title: 'Curso eliminado',
      text: `Se eliminó «${p.name}» y sus contenidos.`,
      run: async () => {
        const fd = new FormData()
        fd.append('id', p.id)
        const result = await deleteProduct(fd)
        if (result.error) throw new Error(result.error)
      },
    })
  }

  const newLook = buttonLook({ variant: 'fill', height: 44 })

  return (
    <div className="page-body">
      <ListHead
        count={filtered.length}
        total={rows.length}
        singular="curso"
        plural="cursos"
        action={
          <Link href="/admin/productos/nuevo" className={newLook.className} style={newLook.style}>
            <span>Nuevo curso</span>
          </Link>
        }
      />

      <FilterBar activeCount={activeFilters} onClear={clear}>
        <SearchFilter label="Buscar curso" placeholder="Nombre, slug o categoría" value={query} onChange={setQuery} />
        <SelectFilter
          label="Categoría"
          value={category}
          onChange={setCategory}
          width={220}
          options={[
            { value: '', label: 'Todas las categorías' },
            { value: 'none', label: 'Sin categoría (todos)' },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
      </FilterBar>

      <div className="tb-wrap" role="region" aria-label="Cursos" tabIndex={0}>
        {rows.length === 0 ? (
          <TableState
            icon={<BookStack width={24} height={24} />}
            title="Todavía no hay cursos"
            action={
              <Link href="/admin/productos/nuevo" className={newLook.className} style={newLook.style}>
                <span>Nuevo curso</span>
              </Link>
            }
          >
            Creá el primero y después cargale contenidos por nivel.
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
            Probá con otra categoría o una búsqueda distinta.
          </TableState>
        ) : (
          <table className="tb">
            <caption className="sr-only">Cursos ordenados por orden de aparición</caption>
            <thead>
              <tr>
                <th scope="col">Curso</th>
                <th scope="col">Categoría</th>
                <th scope="col">Tipo</th>
                <th scope="col" className="is-num">
                  Contenidos
                </th>
                <th scope="col" className="is-num">
                  Orden
                </th>
                <th scope="col" className="col-actions">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pagination.pageItems.map((p) => (
                <tr key={p.id}>
                  <th scope="row" className="row-h aw-cell-main">
                    <Link href={`/admin/productos/${p.id}`} className="tb-link block max-w-[320px] truncate">
                      {p.name}
                    </Link>
                    <span className="sub">/{p.slug}</span>
                  </th>
                  <td>
                    {p.category_id ? (
                      categoryName[p.category_id] ?? <Empty />
                    ) : (
                      <span className="text-[var(--text-secondary)]">Sin categoría (todos)</span>
                    )}
                  </td>
                  <td>{p.is_mandatory ? <St tone="warn">Obligatorio</St> : <St tone="neutral">Opcional</St>}</td>
                  <td className="is-num num">
                    <Link href={`/admin/contenidos?producto=${p.id}`} className="tb-link" aria-label={`${p.contentCount} contenidos de ${p.name}`}>
                      {p.contentCount.toLocaleString('es-AR')}
                    </Link>
                  </td>
                  <td className="is-num num">{p.sort_order}</td>
                  <td className="col-actions">
                    <div className="row-act">
                      <Link href={`/admin/productos/${p.id}`} className="ms-icon-btn" aria-label={`Editar ${p.name}`} title={`Editar ${p.name}`}>
                        <EditPencil width={16} height={16} aria-hidden="true" />
                      </Link>
                      <RowMenu
                        label={`Más acciones para ${p.name}`}
                        items={[
                          { label: 'Ver contenidos', onSelect: () => router.push(`/admin/contenidos?producto=${p.id}`) },
                          { label: 'Nuevo contenido en este curso', onSelect: () => router.push(`/admin/contenidos/nuevo?producto=${p.id}`) },
                          { label: 'Ver como alumno', onSelect: () => window.open(`/contenido/${p.slug}`, '_blank') },
                          { label: 'Eliminar curso', danger: true, separatorBefore: true, onSelect: () => setToDelete(p) },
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
        title={`¿Eliminar el curso «${toDelete?.name ?? ''}»?`}
        description={
          toDelete?.contentCount
            ? `Se eliminan también sus ${toDelete.contentCount} contenidos y deja de verse para los alumnos. Vas a tener 5 segundos para deshacerlo.`
            : 'Deja de verse para los alumnos. Vas a tener 5 segundos para deshacerlo.'
        }
        confirmLabel="Eliminar curso"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
