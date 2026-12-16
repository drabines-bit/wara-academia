'use client'

import { useEffect, useMemo, useState } from 'react'
import { Group, Search } from 'iconoir-react'
import {
  approveUser,
  rejectUser,
  changeUserRole,
  changeUserAudience,
  deleteUser,
  updateUserCategories,
} from '@/app/actions/admin'
import { useOptimisticRows } from '@/hooks/useOptimisticRows'
import { showToast } from '@/lib/toast'
import { matchesQuery } from '@/lib/text'
import { Button } from '@/components/wara/Button'
import { ConfirmDialog, Drawer } from '@/components/wara/Overlay'
import { RowMenu, type RowMenuItem } from '@/components/wara/RowMenu'
import { CheckboxField } from '@/components/wara/FormField'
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
  type StTone,
} from '@/components/wara/List'
import { formatDate } from '@/components/alumno/news-meta'
import type { Category, UserAudience, UserRole, UserStatus } from '@/types/database'

export type UserRow = {
  id: string
  full_name: string
  email: string
  role: UserRole
  status: UserStatus
  audience: UserAudience
  created_at: string
  categoryIds: string[]
}

const STATUS: Record<UserStatus, { label: string; tone: StTone; dot: string }> = {
  pending: { label: 'Pendiente', tone: 'warn', dot: 'var(--warning-icon)' },
  approved: { label: 'Aprobado', tone: 'ok', dot: 'var(--success-icon)' },
  rejected: { label: 'Rechazado', tone: 'danger', dot: 'var(--danger-icon)' },
}

type StatusFilter = 'all' | UserStatus

type Confirm =
  | { kind: 'reject' | 'revoke' | 'make-admin' | 'remove-admin' | 'delete'; row: UserRow }
  | null

function displayName(r: UserRow) {
  return r.full_name?.trim() || r.email || 'este usuario'
}

function fd(entries: Record<string, string>) {
  const f = new FormData()
  for (const [k, v] of Object.entries(entries)) f.append(k, v)
  return f
}

export function UsersTable({
  users,
  allCategories,
  currentUserId,
  initialStatus = 'all',
  highlightId,
}: {
  users: UserRow[]
  allCategories: Category[]
  currentUserId: string
  initialStatus?: StatusFilter
  highlightId?: string
}) {
  const { rows, update, optimisticAction, optimisticDelete } = useOptimisticRows(users)
  const [status, setStatus] = useState<StatusFilter>(initialStatus)
  const [role, setRole] = useState<'' | UserRole>('')
  const [audience, setAudience] = useState<'' | UserAudience>('')
  const [query, setQuery] = useState('')
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set())
  const [confirm, setConfirm] = useState<Confirm>(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [catsFor, setCatsFor] = useState<UserRow | null>(null)
  const [flashId, setFlashId] = useState<string | undefined>(highlightId)

  const categoryName = useMemo(
    () => Object.fromEntries(allCategories.map((c) => [c.id, c.name])),
    [allCategories]
  )

  const counts = useMemo(() => {
    const c = { all: rows.length, pending: 0, approved: 0, rejected: 0 }
    for (const r of rows) c[r.status]++
    return c
  }, [rows])

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (status !== 'all' && r.status !== status) return false
        if (role && r.role !== role) return false
        if (audience && r.audience !== audience) return false
        if (query.trim() && !matchesQuery(`${r.full_name} ${r.email}`, query)) return false
        return true
      }),
    [rows, status, role, audience, query]
  )

  const initialPage = useMemo(() => {
    if (!highlightId) return 1
    const i = filtered.findIndex((r) => r.id === highlightId)
    return i < 0 ? 1 : Math.floor(i / 25) + 1
    // solo al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const pagination = usePagination(filtered, 25, initialPage)

  // Fila destacada al llegar desde la búsqueda o el resumen
  useEffect(() => {
    if (!highlightId) return
    const el = document.getElementById(`usuario-${highlightId}`)
    el?.scrollIntoView({ block: 'center' })
    const t = setTimeout(() => setFlashId(undefined), 2400)
    return () => clearTimeout(t)
  }, [highlightId])

  const activeFilters = (status !== 'all' ? 1 : 0) + (role ? 1 : 0) + (audience ? 1 : 0) + (query.trim() ? 1 : 0)
  function clearFilters() {
    setStatus('all')
    setRole('')
    setAudience('')
    setQuery('')
  }

  async function withBusy(id: string, run: () => Promise<void>) {
    setBusyIds((s) => new Set(s).add(id))
    try {
      await run()
    } finally {
      setBusyIds((s) => {
        const n = new Set(s)
        n.delete(id)
        return n
      })
    }
  }

  function approve(row: UserRow) {
    withBusy(row.id, async () => {
      const ok = await optimisticAction(row, { status: 'approved' }, async () => {
        const result = await approveUser(fd({ id: row.id }))
        showToast(
          result.emailSent
            ? { title: 'Usuario aprobado', text: `Le avisamos por email a ${result.email}.`, tone: 'success' }
            : {
                title: 'Usuario aprobado',
                text: 'No pudimos enviarle el email de aviso. Avisale por otro medio.',
                tone: 'error',
              }
        )
      })
      if (!ok) showToast({ title: 'No se pudo aprobar', text: `${displayName(row)} sigue pendiente. Probá de nuevo.`, tone: 'error' })
    })
  }

  async function runConfirm() {
    if (!confirm) return
    const { kind, row } = confirm
    if (kind === 'delete') {
      setConfirm(null)
      optimisticDelete(row, {
        title: 'Usuario eliminado',
        text: `${displayName(row)} ya no puede ingresar a la academia.`,
        run: async () => {
          await deleteUser(fd({ id: row.id }))
        },
      })
      return
    }

    setConfirmBusy(true)
    await withBusy(row.id, async () => {
      if (kind === 'reject' || kind === 'revoke') {
        const verb = kind === 'revoke' ? 'Acceso revocado' : 'Solicitud rechazada'
        const ok = await optimisticAction(row, { status: 'rejected' }, async () => {
          const result = await rejectUser(fd({ id: row.id }))
          showToast(
            result.emailSent
              ? { title: verb, text: `Le avisamos por email a ${result.email}.`, tone: 'success' }
              : { title: verb, text: 'No pudimos enviarle el email de aviso.', tone: 'error' }
          )
        })
        if (!ok) showToast({ title: 'No se pudo actualizar', text: 'Probá de nuevo en unos segundos.', tone: 'error' })
      } else {
        const nextRole: UserRole = kind === 'make-admin' ? 'admin' : 'alumno'
        const ok = await optimisticAction(row, { role: nextRole }, async () => {
          await changeUserRole(fd({ id: row.id, role: nextRole }))
          showToast({
            title: nextRole === 'admin' ? 'Ahora es administrador' : 'Ya no es administrador',
            text: displayName(row),
            tone: 'success',
          })
        })
        if (!ok) showToast({ title: 'No se pudo cambiar el rol', text: 'Probá de nuevo en unos segundos.', tone: 'error' })
      }
    })
    setConfirmBusy(false)
    setConfirm(null)
  }

  function toggleAudience(row: UserRow) {
    const next: UserAudience = row.audience === 'empleado' ? 'cliente' : 'empleado'
    withBusy(row.id, async () => {
      const ok = await optimisticAction(row, { audience: next }, async () => {
        await changeUserAudience(fd({ id: row.id, audience: next }))
        showToast({
          title: next === 'empleado' ? 'Marcado como empleado' : 'Marcado como cliente',
          text: `${displayName(row)} ve las novedades para ${next === 'empleado' ? 'empleados' : 'clientes'}.`,
          tone: 'success',
        })
      })
      if (!ok) showToast({ title: 'No se pudo cambiar la audiencia', text: 'Probá de nuevo.', tone: 'error' })
    })
  }

  function menuItems(r: UserRow): RowMenuItem[] {
    const isSelf = r.id === currentUserId
    const items: RowMenuItem[] = []
    if (r.status === 'pending') {
      items.push({ label: 'Aprobar', onSelect: () => approve(r) })
      items.push({ label: 'Rechazar solicitud', onSelect: () => setConfirm({ kind: 'reject', row: r }) })
    } else if (r.status === 'approved') {
      items.push({ label: 'Revocar acceso', disabled: isSelf, onSelect: () => setConfirm({ kind: 'revoke', row: r }) })
    } else {
      items.push({ label: 'Aprobar', onSelect: () => approve(r) })
    }
    items.push({ label: 'Editar categorías', onSelect: () => setCatsFor(r), separatorBefore: true })
    items.push({
      label: r.audience === 'empleado' ? 'Marcar como cliente' : 'Marcar como empleado',
      onSelect: () => toggleAudience(r),
    })
    items.push(
      r.role === 'admin'
        ? { label: 'Quitar rol de administrador', disabled: isSelf, onSelect: () => setConfirm({ kind: 'remove-admin', row: r }) }
        : { label: 'Hacer administrador', onSelect: () => setConfirm({ kind: 'make-admin', row: r }) }
    )
    items.push({
      label: 'Eliminar usuario',
      danger: true,
      disabled: isSelf,
      separatorBefore: true,
      onSelect: () => setConfirm({ kind: 'delete', row: r }),
    })
    return items
  }

  const confirmCopy = confirm && {
    reject: {
      tone: 'danger' as const,
      title: `¿Rechazar la solicitud de ${displayName(confirm.row)}?`,
      description: 'No va a poder ingresar a la academia. Le avisamos por email.',
      label: 'Rechazar solicitud',
    },
    revoke: {
      tone: 'danger' as const,
      title: `¿Revocar el acceso de ${displayName(confirm.row)}?`,
      description: 'Deja de poder ingresar a la academia. Su avance se conserva por si lo volvés a aprobar.',
      label: 'Revocar acceso',
    },
    'make-admin': {
      tone: 'warning' as const,
      title: `¿Hacer administrador a ${displayName(confirm.row)}?`,
      description: 'Va a poder aprobar usuarios y editar cursos, contenidos y la configuración de la academia.',
      label: 'Hacer administrador',
    },
    'remove-admin': {
      tone: 'warning' as const,
      title: `¿Quitarle el rol de administrador a ${displayName(confirm.row)}?`,
      description: 'Sigue siendo alumno, pero deja de ver el panel de administración.',
      label: 'Quitar rol',
    },
    delete: {
      tone: 'danger' as const,
      title: `¿Eliminar a ${displayName(confirm.row)}?`,
      description: 'Se borran su cuenta, sus categorías y su avance. Vas a tener 5 segundos para deshacerlo.',
      label: 'Eliminar usuario',
    },
  }[confirm.kind]

  return (
    <div className="page-body">
      <ListHead count={filtered.length} total={rows.length} singular="usuario" plural="usuarios" />

      <FilterBar activeCount={activeFilters} onClear={clearFilters}>
        <SearchFilter label="Buscar usuario" placeholder="Nombre o email" value={query} onChange={setQuery} />
        <SegFilter<StatusFilter>
          label="Estado"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'Todos', count: counts.all, dot: 'var(--neutral-400)' },
            { value: 'pending', label: 'Pendientes', count: counts.pending, dot: STATUS.pending.dot },
            { value: 'approved', label: 'Aprobados', count: counts.approved, dot: STATUS.approved.dot },
            { value: 'rejected', label: 'Rechazados', count: counts.rejected, dot: STATUS.rejected.dot },
          ]}
        />
        <SelectFilter
          label="Rol"
          value={role}
          width={170}
          onChange={(v) => setRole(v as '' | UserRole)}
          options={[
            { value: '', label: 'Todos los roles' },
            { value: 'alumno', label: 'Alumnos' },
            { value: 'admin', label: 'Administradores' },
          ]}
        />
        <SelectFilter
          label="Audiencia"
          value={audience}
          width={170}
          onChange={(v) => setAudience(v as '' | UserAudience)}
          options={[
            { value: '', label: 'Todas' },
            { value: 'cliente', label: 'Clientes' },
            { value: 'empleado', label: 'Empleados' },
          ]}
        />
      </FilterBar>

      <div className="tb-wrap" role="region" aria-label="Usuarios" tabIndex={0}>
        {rows.length === 0 ? (
          <TableState icon={<Group width={24} height={24} />} title="Todavía no hay usuarios">
            Cuando alguien se registre en la academia, lo vas a ver acá para aprobarlo.
          </TableState>
        ) : filtered.length === 0 ? (
          <TableState
            icon={<Search width={24} height={24} />}
            title="Sin resultados para estos filtros"
            action={
              <Button variant="outlined" color="ink" size="m" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            }
          >
            Probá con otro estado, otro rol o una búsqueda distinta.
          </TableState>
        ) : (
          <table className="tb">
            <caption className="sr-only">Usuarios de la academia, del más reciente al más antiguo</caption>
            <thead>
              <tr>
                <th scope="col">Usuario</th>
                <th scope="col">Estado</th>
                <th scope="col">Rol</th>
                <th scope="col">Audiencia</th>
                <th scope="col">Categorías</th>
                <th scope="col">Alta</th>
                <th scope="col" className="col-actions" style={{ width: 'auto' }}>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pagination.pageItems.map((r) => {
                const cats = r.categoryIds.map((id) => categoryName[id]).filter(Boolean)
                const busy = busyIds.has(r.id)
                return (
                  <tr key={r.id} id={`usuario-${r.id}`} className={flashId === r.id ? 'is-selected' : undefined}>
                    <th scope="row" className="row-h aw-cell-main">
                      <span className="block max-w-[280px] truncate">{r.full_name?.trim() || 'Sin nombre'}</span>
                      <span className="sub max-w-[280px] truncate">{r.email || 'Sin email'}</span>
                    </th>
                    <td>
                      <St tone={STATUS[r.status].tone}>{STATUS[r.status].label}</St>
                    </td>
                    <td>{r.role === 'admin' ? 'Administrador' : 'Alumno'}</td>
                    <td>{r.audience === 'empleado' ? 'Empleado' : 'Cliente'}</td>
                    <td>
                      {cats.length === 0 ? (
                        <span className="text-[var(--text-secondary)]">Por defecto</span>
                      ) : (
                        <span className="block max-w-[220px] truncate" title={cats.join(', ')}>
                          {cats.join(', ')}
                        </span>
                      )}
                    </td>
                    <td className="num tabular-nums">{r.created_at ? formatDate(r.created_at) : <Empty />}</td>
                    <td className="col-actions" style={{ width: 'auto' }}>
                      <div className="row-act">
                        {r.status === 'pending' && (
                          <Button
                            variant="outlined"
                            color="success"
                            size="s"
                            busy={busy}
                            onClick={() => approve(r)}
                            aria-label={`Aprobar a ${displayName(r)}`}
                          >
                            Aprobar
                          </Button>
                        )}
                        <RowMenu label={`Más acciones para ${displayName(r)}`} items={menuItems(r)} />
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

      {confirm && confirmCopy && (
        <ConfirmDialog
          open
          tone={confirmCopy.tone}
          title={confirmCopy.title}
          description={confirmCopy.description}
          confirmLabel={confirmCopy.label}
          busy={confirmBusy}
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}

      {catsFor && (
        <UserCategoriesDrawer
          key={catsFor.id}
          user={catsFor}
          allCategories={allCategories}
          onClose={() => setCatsFor(null)}
          onSaved={(ids) => update(catsFor.id, { categoryIds: ids })}
        />
      )}
    </div>
  )
}

/** Drawer para asignar categorías (define qué cursos ve el usuario) */
function UserCategoriesDrawer({
  user,
  allCategories,
  onClose,
  onSaved,
}: {
  user: UserRow
  allCategories: Category[]
  onClose: () => void
  onSaved: (ids: string[]) => void
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set(user.categoryIds))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setSaving(true)
    setError('')
    try {
      await updateUserCategories(
        (() => {
          const f = new FormData()
          f.append('user_id', user.id)
          selected.forEach((id) => f.append('category_ids', id))
          return f
        })()
      )
      const ids = allCategories.filter((c) => selected.has(c.id)).map((c) => c.id)
      onSaved(ids)
      showToast({ title: 'Categorías guardadas', text: displayName(user), tone: 'success' })
      onClose()
    } catch {
      setError('No pudimos guardar las categorías. Probá de nuevo.')
      setSaving(false)
    }
  }

  return (
    <Drawer
      open
      title={`Categorías de ${displayName(user)}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="outlined" color="ink" size="m" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button size="m" onClick={save} busy={saving}>
            Guardar categorías
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="body-lg m-0 text-[var(--text-secondary)]">
          Definen qué cursos ve. Sin ninguna marcada, ve los de las categorías por defecto y los cursos
          sin categoría.
        </p>
        {allCategories.length === 0 ? (
          <p className="body-lg m-0 text-[var(--text-secondary)]">
            Todavía no hay categorías. Creá la primera desde Categorías.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="body-md text-[var(--text-secondary)]" aria-live="polite">
                {selected.size === 1 ? '1 seleccionada' : `${selected.size} seleccionadas`}
              </span>
              <div className="flex gap-4">
                <button
                  type="button"
                  className="aw-link body-md"
                  style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
                  onClick={() => setSelected(new Set(allCategories.map((c) => c.id)))}
                >
                  Seleccionar todas ({allCategories.length})
                </button>
                {selected.size > 0 && (
                  <button
                    type="button"
                    className="aw-link body-md"
                    style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
                    onClick={() => setSelected(new Set())}
                  >
                    Limpiar
                  </button>
                )}
              </div>
            </div>
            <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
              <legend className="sr-only">Categorías</legend>
              {allCategories.map((c) => (
                <CheckboxField
                  key={c.id}
                  label={c.name}
                  description={c.is_default ? 'Por defecto' : undefined}
                  checked={selected.has(c.id)}
                  onChange={(on) =>
                    setSelected((s) => {
                      const n = new Set(s)
                      if (on) n.add(c.id)
                      else n.delete(c.id)
                      return n
                    })
                  }
                />
              ))}
            </fieldset>
          </>
        )}
        {error && (
          <p role="alert" className="field-help is-error m-0">
            {error}
          </p>
        )}
      </div>
    </Drawer>
  )
}
