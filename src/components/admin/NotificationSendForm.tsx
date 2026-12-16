'use client'

import { useActionState, useState, useTransition } from 'react'
import { Bell } from 'iconoir-react'
import { sendCourseNotification } from '@/app/actions/admin'
import { Alert } from '@/components/wara/Alert'
import { Button } from '@/components/wara/Button'
import { FormSection, InputField, SelectField, TextareaField } from '@/components/wara/FormField'
import type { Product } from '@/types/database'

export function NotificationSendForm({ products }: { products: Pick<Product, 'id' | 'name'>[] }) {
  const [state, formAction, pending] = useActionState(sendCourseNotification, undefined)
  const [, startTransition] = useTransition()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [productId, setProductId] = useState('')
  const [formKey, setFormKey] = useState(0)

  if (state?.sent !== undefined && formKey === 0) {
    const product = products.find((p) => p.id === productId)
    return (
      <div className="page-body aw-form-body">
        <Alert tone="success" title="Notificación enviada">
          «{title}» le llegó a {state.sent.toLocaleString('es-AR')} {state.sent === 1 ? 'alumno' : 'alumnos'}
          {product ? ` con acceso a ${product.name}` : ''}. La ven en la campana del encabezado.
        </Alert>
        <div>
          <Button
            variant="outlined"
            height={44}
            onClick={() => {
              setTitle('')
              setBody('')
              setProductId('')
              setFormKey(1)
            }}
          >
            Enviar otra notificación
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form
      key={formKey}
      className="page-body aw-form-body"
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        setFormKey(0)
        startTransition(() => formAction(fd))
      }}
    >
      {state?.error && !pending && (
        <Alert tone="danger" title="No se envió" role="alert">
          {state.error}
        </Alert>
      )}

      <FormSection title="Destinatarios">
        <SelectField
          label="Quiénes la reciben"
          name="product_id"
          wide
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          options={[
            { value: '', label: 'Todos los alumnos aprobados' },
            ...products.map((p) => ({ value: p.id, label: `Alumnos con acceso a ${p.name}` })),
          ]}
          help="Con un curso elegido, llega solo a quienes lo tienen habilitado y el aviso los lleva a ese curso."
        />
      </FormSection>

      <FormSection title="Mensaje">
        <InputField
          label="Título"
          name="title"
          required
          wide
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej.: Nueva capacitación disponible"
          autoComplete="off"
        />
        <TextareaField
          label="Texto"
          name="body"
          maxLength={500}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Se muestra debajo del título."
          help={`Opcional. ${body.length.toLocaleString('es-AR')} de 500 caracteres.`}
          minHeight={96}
        />
      </FormSection>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" height={44} busy={pending} disabled={!title.trim()} icon={<Bell width={20} height={20} />}>
          {pending ? 'Enviando…' : 'Enviar notificación'}
        </Button>
        {!title.trim() && <span className="body-md text-[var(--text-secondary)]">Escribí un título para enviarla.</span>}
      </div>
    </form>
  )
}
