'use client'

import { useRef, useState } from 'react'
import { WarningTriangle } from 'iconoir-react'
import { updateWelcomeSettings } from '@/app/actions/admin'
import { AdminForm } from '@/components/admin/AdminForm'
import { PreviewPanel } from '@/components/admin/PreviewPanel'
import { Chip } from '@/components/wara/Chip'
import { FormSection, InputField, TextareaField } from '@/components/wara/FormField'

export function WelcomeSettingsForm({ initialTitle, initialBody }: { initialTitle: string; initialBody: string }) {
  const [title, setTitle] = useState(initialTitle)
  const [body, setBody] = useState(initialBody)
  const saved = useRef({ title: initialTitle, body: initialBody })

  const paragraphs = (body.trim() || 'Acá va el texto de bienvenida.').split(/\n\s*\n/)

  return (
    <AdminForm
      action={updateWelcomeSettings}
      submitLabel="Guardar bienvenida"
      details={{
        pristine: 'La bienvenida está publicada.',
        dirty: 'Los alumnos ven la versión anterior hasta que guardes.',
        saved: 'Los alumnos ya ven la bienvenida nueva.',
      }}
      onSaved={() => {
        saved.current = { title, body }
      }}
      onDiscard={() => {
        setTitle(saved.current.title)
        setBody(saved.current.body)
      }}
      preview={
        <PreviewPanel caption="Lo que ve el alumno hasta completar el curso obligatorio.">
          <div className="flex flex-col gap-1">
            <h2 className="m-0 text-[24px] font-bold leading-8 text-[var(--text-primary)]">
              {title.trim() ? `${title.trim().replace(/!$/, '')}, Romina!` : 'Título de bienvenida'}
            </h2>
            <p className="body-lg m-0 text-[var(--text-secondary)]">Antes de empezar, completá el curso obligatorio.</p>
          </div>
          <div className="aw-preview-card">
            {paragraphs.map((p, i) => (
              <p key={i} className="body-lg m-0 text-[var(--text-secondary)]">
                {p}
              </p>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="overline">Tu primer paso</span>
            <Chip tone="warning" icon={<WarningTriangle width={12} height={12} />}>
              Obligatorio
            </Chip>
          </div>
          <p className="body-md m-0 text-[var(--text-secondary)]">Debajo aparecen el curso obligatorio y el resto de los cursos, bloqueados.</p>
        </PreviewPanel>
      }
    >
      <FormSection
        title="Texto de bienvenida"
        description="Qué es WARA, el objetivo de la academia y sus limitaciones. El título suma el nombre del alumno."
      >
        <InputField
          label="Título"
          name="title"
          required
          wide
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="¡Bienvenido a la Academia WARA!"
          autoComplete="off"
        />
        <TextareaField
          label="Texto"
          name="body"
          required
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          help={`Separá los párrafos con una línea en blanco. ${body.length.toLocaleString('es-AR')} de 4.000 caracteres.`}
          minHeight={280}
        />
      </FormSection>
    </AdminForm>
  )
}
