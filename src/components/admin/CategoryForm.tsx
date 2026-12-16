'use client'

import { createCategory, deleteCategory, updateCategory } from '@/app/actions/admin'
import { AdminForm, useAutoSlug } from '@/components/admin/AdminForm'
import { CheckboxField, FormSection, InputField } from '@/components/wara/FormField'
import { slugify } from '@/lib/utils'
import type { Category } from '@/types/database'

export function CategoryForm({ category, productCount = 0 }: { category?: Category; productCount?: number }) {
  const slug = useAutoSlug(category?.name ?? '', category?.slug ?? '', !category, slugify)

  return (
    <AdminForm
      action={category ? updateCategory : createCategory}
      cancelHref="/admin/categorias"
      submitLabel={category ? 'Guardar categoría' : 'Crear categoría'}
      details={{
        pristine: category ? 'La categoría está al día.' : 'Completá el nombre para crear la categoría.',
        dirty: category ? 'Guardá para aplicar los cambios a la categoría.' : 'Completá los datos obligatorios para crear la categoría.',
      }}
      destructive={
        category && productCount === 0
          ? {
              label: 'Eliminar categoría',
              title: `¿Eliminar la categoría «${category.name}»?`,
              description: 'Se les quita a los usuarios que la tengan asignada y deja de estar disponible para los cursos.',
              toastTitle: 'Categoría eliminada',
              toastText: `Se eliminó «${category.name}».`,
              redirectTo: '/admin/categorias',
              run: async () => {
                const fd = new FormData()
                fd.append('id', category.id)
                const result = await deleteCategory(fd)
                if (result.error) throw new Error(result.error)
              },
            }
          : undefined
      }
    >
      {category && <input type="hidden" name="id" value={category.id} />}

      <FormSection title="Datos de la categoría">
        <InputField
          label="Nombre"
          name="name"
          required
          value={slug.name}
          onChange={(e) => slug.onName(e.target.value)}
          placeholder="Ej.: Sector privado"
          autoComplete="off"
        />
        <InputField
          label="Slug"
          name="slug"
          required
          value={slug.slug}
          onChange={(e) => slug.onSlug(e.target.value)}
          placeholder="sector-privado"
          help="Identificador interno: minúsculas, números y guiones."
          autoComplete="off"
          spellCheck={false}
        />
        <InputField
          label="Orden"
          name="sort_order"
          type="number"
          min={0}
          inputMode="numeric"
          defaultValue={category?.sort_order ?? 0}
          help="Las categorías se listan de menor a mayor."
        />
      </FormSection>

      <FormSection title="Asignación">
        <CheckboxField
          name="is_default"
          label="Categoría por defecto"
          description="Se asigna sola a cada alumno nuevo cuando se aprueba su acceso."
          defaultChecked={category?.is_default ?? false}
        />
        {category && productCount > 0 && (
          <p className="body-md m-0 text-[var(--text-secondary)]" style={{ gridColumn: '1 / -1' }}>
            Tiene {productCount} {productCount === 1 ? 'curso asociado' : 'cursos asociados'}: para eliminarla, reasignalos a otra categoría.
          </p>
        )}
      </FormSection>
    </AdminForm>
  )
}
