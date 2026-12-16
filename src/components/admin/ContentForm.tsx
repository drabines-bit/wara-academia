'use client'

import { useState } from 'react'
import { createContent, deleteContent, updateContent } from '@/app/actions/admin'
import { AdminForm } from '@/components/admin/AdminForm'
import { FormSection, InputField, RadioGroupField, SelectField, TextareaField } from '@/components/wara/FormField'
import type { Content, ContentSource, Product } from '@/types/database'

const COMPLEXITY = [
  { value: 'basico', label: 'Básico' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'avanzado', label: 'Avanzado' },
]

const TYPES = [
  { value: 'video', label: 'Video' },
  { value: 'pdf', label: 'PDF' },
  { value: 'audio', label: 'Audio' },
  { value: 'otro', label: 'Otro (descargable)' },
]

const SOURCES: { value: ContentSource; label: string }[] = [
  { value: 'drive', label: 'Google Drive' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'web', label: 'Sitio web' },
]

const mono = 'font-mono text-[11px]'

export function ContentForm({
  content,
  products,
  initialProductId,
}: {
  content?: Content
  products: Pick<Product, 'id' | 'name'>[]
  initialProductId?: string
}) {
  const [source, setSource] = useState<ContentSource>(content?.source ?? 'drive')
  const fixedType = source === 'youtube' ? 'video' : source === 'web' ? 'web' : null
  const sameSource = content?.source === source

  return (
    <AdminForm
      action={content ? updateContent : createContent}
      cancelHref={content ? `/admin/contenidos?producto=${content.product_id}` : '/admin/contenidos'}
      submitLabel={content ? 'Guardar contenido' : 'Crear contenido'}
      details={{
        pristine: content ? 'El contenido está al día.' : 'Elegí el curso y completá el título y el origen.',
        dirty: content ? 'Guardá para que los alumnos vean los cambios.' : 'Completá los datos obligatorios para crear el contenido.',
      }}
      destructive={
        content && {
          label: 'Eliminar contenido',
          title: `¿Eliminar el contenido «${content.title}»?`,
          description: 'Deja de verse en el curso y se pierde el progreso de los alumnos en este contenido. No se puede deshacer.',
          toastTitle: 'Contenido eliminado',
          toastText: `Se eliminó «${content.title}».`,
          redirectTo: `/admin/contenidos?producto=${content.product_id}`,
          run: async () => {
            const fd = new FormData()
            fd.append('id', content.id)
            const result = await deleteContent(fd)
            if (result.error) throw new Error(result.error)
          },
        }
      }
    >
      {content && <input type="hidden" name="id" value={content.id} />}
      <input type="hidden" name="source" value={source} />

      <FormSection title="Datos del contenido">
        <SelectField
          label="Curso"
          name="product_id"
          required
          defaultValue={content?.product_id ?? initialProductId ?? ''}
          options={[{ value: '', label: 'Elegí un curso' }, ...products.map((p) => ({ value: p.id, label: p.name }))]}
        />
        <SelectField
          label="Nivel"
          name="complexity"
          required
          defaultValue={content?.complexity ?? 'basico'}
          options={COMPLEXITY}
        />
        <InputField
          label="Título"
          name="title"
          required
          wide
          defaultValue={content?.title}
          placeholder="Ej.: Configuración inicial del dispositivo"
          autoComplete="off"
        />
        <TextareaField
          label="Descripción"
          name="description"
          defaultValue={content?.description ?? ''}
          placeholder="Qué se ve en este contenido."
          help="Opcional. Se muestra debajo del título."
          minHeight={96}
        />
        <InputField
          label="Orden"
          name="sort_order"
          type="number"
          min={0}
          inputMode="numeric"
          defaultValue={content?.sort_order ?? 0}
          help="Dentro de cada nivel, de menor a mayor."
        />
      </FormSection>

      <FormSection title="Origen" description="De dónde se reproduce o descarga el contenido.">
        <RadioGroupField<ContentSource> legend="Fuente" name="source_choice" value={source} onChange={setSource} options={SOURCES} />

        {fixedType ? (
          <>
            <input type="hidden" name="type" value={fixedType} />
            <SelectField
              label="Formato"
              value={fixedType}
              disabled
              onChange={() => {}}
              options={[{ value: fixedType, label: fixedType === 'video' ? 'Video' : 'Sitio web' }]}
              help={`Fijo para ${source === 'youtube' ? 'YouTube' : 'sitios web'}.`}
            />
          </>
        ) : (
          <SelectField
            label="Formato"
            name="type"
            required
            defaultValue={content && content.type !== 'web' ? content.type : 'video'}
            options={TYPES}
          />
        )}

        {source === 'youtube' ? (
          <InputField
            key="youtube"
            label="Link o ID de YouTube"
            name="external_id"
            required
            wide
            defaultValue={sameSource ? content?.external_id : ''}
            placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
            autoComplete="off"
            spellCheck={false}
            help={
              <>
                Link completo o ID de 11 caracteres. Acepta <span className={mono}>youtube.com/watch?v=</span>,{' '}
                <span className={mono}>youtu.be/</span> y <span className={mono}>youtube.com/shorts/</span>.
              </>
            }
          />
        ) : source === 'web' ? (
          <InputField
            key="web"
            label="Dirección del sitio"
            name="external_id"
            type="url"
            required
            wide
            defaultValue={sameSource ? content?.external_id : ''}
            placeholder="https://wara-docs.vercel.app/docs/auth"
            autoComplete="off"
            spellCheck={false}
            help={
              <>
                Se muestra embebido en la página del contenido: el sitio tiene que permitirlo (sin{' '}
                <span className={mono}>X-Frame-Options</span> ni <span className={mono}>frame-ancestors</span> que lo bloqueen).
              </>
            }
          />
        ) : (
          <InputField
            key="drive"
            label="ID de Google Drive"
            name="external_id"
            required
            wide
            defaultValue={sameSource ? content?.external_id : ''}
            placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
            autoComplete="off"
            spellCheck={false}
            help={
              <>
                Está en el link del archivo: <span className={mono}>drive.google.com/file/d/ID/view</span>
              </>
            }
          />
        )}
      </FormSection>
    </AdminForm>
  )
}
