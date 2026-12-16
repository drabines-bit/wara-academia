'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { EditPencil, Label, Search } from 'iconoir-react'
import { deleteCategory } from '@/app/actions/admin'
import { useOptimisticRows } from '@/hooks/useOptimisticRows'
import { matchesQuery } from '@/lib/text'
import { Button, buttonLook } from '@/components/wara/Button'
import { ConfirmDialog } from '@/components/wara/Overlay'
import { RowMenu } from '@/components/wara/RowMenu'
import { FilterBar, ListHead, SearchFilter, St, TableState } from '@/components/wara/List'
import type { Category } from '@/types/database'

export type CategoryRow = Category & { productCount: number; userCount: number }

export function CategoriesTable({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter()
  const { rows, optimisticDelete } = useOptimisticRows(categories)
  const [query, setQuery] = useState('')
  const [toDelete, setToDelete] = useState<CategoryRow | null>(null)

  const filtered = useMemo(() => rows.filter((c) => matchesQuery(`${c.name} ${c.slug}`, query)), [rows, query])

  function confirmDelete() {
    if (!toDelete) return
    const c = toDelete
    setToDelete(null)
    optimisticDelete(c, {
      title: 'Categoría eliminada',
      text: `Se eliminó «${c.name}».`,
      run: async () => {
        const fd = new FormData()
        fd.append('id', c.id)
        const result = await deleteCategory(fd)
        if (result.error) throw new Error(result.error)
      },
    })
  }

  const newLook = buttonLook({ variant: 'fill', height: 44 })
  const newAction = (
    <Link href="/admin/categorias/nuevo" className={newLook.className} style={newLook.style}>
      <span>Nueva categoría</span>
    </Link>
  )

  return (
    <div className="page-body">
      <ListHead count={filtered.length} total={rows.length} singular="categoría" plural="categorías" action={newAction} />

      {/* Catálogo chico: la búsqueda aparece desde las 10 filas (WARA.md §10.12) */}
      {rows.length >= 10 && (
        <FilterBar activeCount={query.trim() ? 1 : 0} onClear={() => setQuery('')}>
          <SearchFilter label="Buscar categoría" placeholder="Nombre o slug" value={query} onChange={setQuery} />
        </FilterBar>
      )}

      <div className="tb-wrap" role="region" aria-label="Categorías" tabIndex={0}>
        {rows.length === 0 ? (
          <TableState icon={<Label width={24} height={24} />} title="Todavía no hay categorías" action={newAction}>
            Creá la primera para decidir qué cursos ve cada grupo de alumnos.
          </TableState>
        ) : filtered.length === 0 ? (
          <TableState
            icon={<Search width={24} height={24} />}
            title="Sin resultados para esta búsqueda"
            action={
              <Button variant="outlined" color="ink" size="m" onClick={() => setQuery('')}>
                Limpiar búsqueda
              </Button>
            }
          >
            Probá con otro nombre o slug.
          </TableState>
        ) : (
          <table className="tb">
            <caption className="sr-only">Categorías ordenadas por orden de aparición</caption>
            <thead>
              <tr>
                <th scope="col">Categoría</th>
                <th scope="col">Asignación</th>
                <th scope="col" className="is-num">
                  Cursos
                </th>
                <th scope="col" className="is-num">
                  Usuarios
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
              {filtered.map((c) => (
                <tr key={c.id}>
                  <th scope="row" className="row-h aw-cell-main">
                    <Link href={`/admin/categorias/${c.id}`} className="tb-link">
                      {c.name}
                    </Link>
                    <span className="sub">/{c.slug}</span>
                  </th>
                  <td>{c.is_default ? <St tone="info">Por defecto</St> : <St tone="neutral">Manual</St>}</td>
                  <td className="is-num num">{c.productCount.toLocaleString('es-AR')}</td>
                  <td className="is-num num">{c.userCount.toLocaleString('es-AR')}</td>
                  <td className="is-num num">{c.sort_order}</td>
                  <td className="col-actions">
                    <div className="row-act">
                      <Link href={`/admin/categorias/${c.id}`} className="ms-icon-btn" aria-label={`Editar ${c.name}`} title={`Editar ${c.name}`}>
                        <EditPencil width={16} height={16} aria-hidden="true" />
                      </Link>
                      <RowMenu
                        label={`Más acciones para ${c.name}`}
                        items={[
                          { label: 'Ver cursos', onSelect: () => router.push('/admin/productos') },
                          {
                            label: 'Eliminar categoría',
                            danger: true,
                            separatorBefore: true,
                            disabled: c.productCount > 0,
                            hint: c.productCount > 0 ? `Tiene ${c.productCount} ${c.productCount === 1 ? 'curso' : 'cursos'}: reasignalos antes.` : undefined,
                            onSelect: () => setToDelete(c),
                          },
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

      <ConfirmDialog
        open={!!toDelete}
        title={`¿Eliminar la categoría «${toDelete?.name ?? ''}»?`}
        description={
          toDelete?.userCount
            ? `Se les quita a ${toDelete.userCount} ${toDelete.userCount === 1 ? 'usuario' : 'usuarios'}${toDelete.is_default ? ' y deja de asignarse a los nuevos registros' : ''}. Vas a tener 5 segundos para deshacerlo.`
            : 'Deja de estar disponible para asignar. Vas a tener 5 segundos para deshacerlo.'
        }
        confirmLabel="Eliminar categoría"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
