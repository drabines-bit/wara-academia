'use client'

import { createProduct, deleteProduct, updateProduct } from '@/app/actions/admin'
import { AdminForm, useAutoSlug } from '@/components/admin/AdminForm'
import { CheckboxField, FormSection, InputField, SelectField, TextareaField } from '@/components/wara/FormField'
import { slugify } from '@/lib/utils'
import type { Category, Product } from '@/types/database'

export function ProductForm({
  product,
  categories,
  contentCount = 0,
}: {
  product?: Product
  categories: Pick<Category, 'id' | 'name'>[]
  contentCount?: number
}) {
  const slug = useAutoSlug(product?.name ?? '', product?.slug ?? '', !product, slugify)

  return (
    <AdminForm
      action={product ? updateProduct : createProduct}
      cancelHref="/admin/productos"
      submitLabel={product ? 'Guardar curso' : 'Crear curso'}
      details={{
        pristine: product ? 'El curso está al día.' : 'Completá el nombre para crear el curso.',
        dirty: product ? 'Guardá para que los alumnos vean los cambios.' : 'Completá los datos obligatorios para crear el curso.',
      }}
      destructive={
        product && {
          label: 'Eliminar curso',
          title: `¿Eliminar el curso «${product.name}»?`,
          description: contentCount
            ? `Se eliminan también sus ${contentCount} contenidos y el progreso de los alumnos. No se puede deshacer.`
            : 'Deja de verse para los alumnos. No se puede deshacer.',
          toastTitle: 'Curso eliminado',
          toastText: `Se eliminó «${product.name}».`,
          redirectTo: '/admin/productos',
          run: async () => {
            const fd = new FormData()
            fd.append('id', product.id)
            const result = await deleteProduct(fd)
            if (result.error) throw new Error(result.error)
          },
        }
      }
    >
      {product && <input type="hidden" name="id" value={product.id} />}

      <FormSection title="Datos del curso">
        <InputField
          label="Nombre"
          name="name"
          required
          value={slug.name}
          onChange={(e) => slug.onName(e.target.value)}
          placeholder="Ej.: Rastreo vehicular"
          autoComplete="off"
        />
        <InputField
          label="Slug"
          name="slug"
          required
          value={slug.slug}
          onChange={(e) => slug.onSlug(e.target.value)}
          placeholder="rastreo-vehicular"
          help={`Se usa en la dirección: /contenido/${slug.slug || 'rastreo-vehicular'}`}
          autoComplete="off"
          spellCheck={false}
        />
        <TextareaField
          label="Descripción"
          name="description"
          defaultValue={product?.description ?? ''}
          placeholder="Qué aprende el alumno en este curso."
          help="Opcional. Se muestra en la tarjeta del curso."
          minHeight={96}
        />
      </FormSection>

      <FormSection title="Visibilidad">
        <SelectField
          label="Categoría"
          name="category_id"
          defaultValue={product?.category_id ?? ''}
          options={[{ value: '', label: 'Sin categoría (lo ven todos)' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
          help="Solo lo ven los alumnos que tienen esta categoría."
        />
        <InputField
          label="Orden"
          name="sort_order"
          type="number"
          min={0}
          inputMode="numeric"
          defaultValue={product?.sort_order ?? 0}
          help="Los cursos se muestran de menor a mayor."
        />
        <CheckboxField
          name="is_mandatory"
          label="Curso obligatorio"
          description="El alumno tiene que completarlo al 100% antes de acceder al resto. Conviene dejarlo sin categoría para que lo vean todos."
          defaultChecked={product?.is_mandatory ?? false}
        />
      </FormSection>
    </AdminForm>
  )
}
