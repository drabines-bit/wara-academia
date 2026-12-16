'use client'

import { useState } from 'react'
import { createNews, deleteNews, updateNews } from '@/app/actions/admin'
import { AdminForm } from '@/components/admin/AdminForm'
import { NEWS_CATEGORY, NEWS_CATEGORY_ORDER } from '@/components/alumno/news-meta'
import { FormSection, InputField, RadioGroupField, SelectField, TextareaField } from '@/components/wara/FormField'
import type { News, NewsAudience, Product } from '@/types/database'

const AUDIENCE_OPTIONS: { value: NewsAudience; label: string }[] = [
  { value: 'todos', label: 'Todos los alumnos' },
  { value: 'cliente', label: 'Solo clientes' },
  { value: 'empleado', label: 'Solo empleados' },
]

/** timestamptz (UTC) → valor de <input type="datetime-local"> en hora de Argentina */
function toArInputValue(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
}

export function NewsForm({ news, products }: { news?: News; products: Pick<Product, 'id' | 'name'>[] }) {
  const [audience, setAudience] = useState<NewsAudience>(news?.audience ?? 'todos')
  const [body, setBody] = useState(news?.body ?? '')

  return (
    <AdminForm
      action={news ? updateNews : createNews}
      cancelHref="/admin/novedades"
      submitLabel={news ? 'Guardar novedad' : 'Publicar novedad'}
      details={{
        pristine: news ? 'La novedad está al día.' : 'Completá el título y el texto para publicarla.',
        dirty: news ? 'Guardá para que los alumnos vean los cambios.' : 'Se avisa a los alumnos por notificación cuando se publica.',
      }}
      destructive={
        news && {
          label: 'Eliminar novedad',
          title: `¿Eliminar la novedad «${news.title}»?`,
          description: 'Deja de verse en Novedades y en el inicio de los alumnos. No se puede deshacer.',
          toastTitle: 'Novedad eliminada',
          toastText: `Se eliminó «${news.title}».`,
          redirectTo: '/admin/novedades',
          run: async () => {
            const fd = new FormData()
            fd.append('id', news.id)
            const result = await deleteNews(fd)
            if (result.error) throw new Error(result.error)
          },
        }
      }
    >
      {news && <input type="hidden" name="id" value={news.id} />}

      <FormSection title="Contenido">
        <InputField
          label="Título"
          name="title"
          required
          wide
          maxLength={120}
          defaultValue={news?.title}
          placeholder="Ej.: Ya podés descargar tu certificado"
          autoComplete="off"
        />
        <TextareaField
          label="Texto"
          name="body"
          required
          maxLength={2000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Contá la novedad con el detalle que haga falta."
          help={`${body.length.toLocaleString('es-AR')} de 2.000 caracteres.`}
          minHeight={160}
        />
        <SelectField
          label="Categoría"
          name="category"
          defaultValue={news?.category ?? 'general'}
          options={NEWS_CATEGORY_ORDER.map((c) => ({ value: c, label: NEWS_CATEGORY[c].label }))}
        />
        <SelectField
          label="Curso relacionado"
          name="product_id"
          defaultValue={news?.product_id ?? ''}
          options={[{ value: '', label: 'Sin curso asociado' }, ...products.map((p) => ({ value: p.id, label: p.name }))]}
          help="Opcional. Suma un acceso directo al curso."
        />
      </FormSection>

      <FormSection title="Publicación">
        <RadioGroupField<NewsAudience>
          legend="Audiencia"
          name="audience"
          value={audience}
          onChange={setAudience}
          options={AUDIENCE_OPTIONS}
        />
        <InputField
          label="Fecha y hora de publicación"
          name="publish_at"
          type="datetime-local"
          defaultValue={news ? toArInputValue(news.publish_at) : ''}
          help="Hora de Argentina. Dejala vacía para publicarla ahora."
        />
      </FormSection>
    </AdminForm>
  )
}
