'use client'

import { useId, useRef, useState } from 'react'
import { updateCertificateSettings } from '@/app/actions/admin'
import { AdminForm } from '@/components/admin/AdminForm'
import { PreviewPanel } from '@/components/admin/PreviewPanel'
import { buttonLook } from '@/components/wara/Button'
import { FormSection, InputField } from '@/components/wara/FormField'
import type { CertificateSettings } from '@/types/database'

type Signer = { name: string; title: string }

/** Campo de firma: PNG con vista previa del archivo elegido o de la firma actual */
function SignatureField({
  name,
  label,
  currentUrl,
  onPreview,
}: {
  name: string
  label: string
  currentUrl: string | null
  onPreview: (url: string | null) => void
}) {
  const id = useId()
  const [fileName, setFileName] = useState<string | null>(null)
  const pick = buttonLook({ variant: 'outlined', size: 'm' })

  return (
    <div className="fb-field is-wide">
      <span className="fb-label" id={`${id}-label`}>
        {label}
      </span>
      <div className="aw-file">
        <input
          id={id}
          type="file"
          name={name}
          accept="image/png"
          className="sr-only"
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-msg`}
          onChange={(e) => {
            const file = e.target.files?.[0]
            setFileName(file?.name ?? null)
            onPreview(file ? URL.createObjectURL(file) : null)
          }}
        />
        <label htmlFor={id} className={pick.className} style={pick.style}>
          <span>{fileName ? 'Elegir otro archivo' : 'Elegir archivo'}</span>
        </label>
        <span className="body-md min-w-0 truncate text-[var(--text-secondary)]">{fileName ?? 'Ningún archivo elegido'}</span>
        {currentUrl && !fileName && (
          <span className="aw-file-current">
            {/* Fondo blanco: las firmas suelen ser tinta oscura sobre transparente */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={currentUrl} alt={`Firma actual de ${label.toLowerCase()}`} />
          </span>
        )}
      </div>
      <span id={`${id}-msg`} className="field-help" style={{ fontSize: 12, lineHeight: '18px' }}>
        {fileName
          ? 'Se sube al guardar. PNG con fondo transparente, hasta 1 MB.'
          : currentUrl
            ? 'PNG con fondo transparente, hasta 1 MB. Elegí otro archivo para reemplazar la firma actual.'
            : 'PNG con fondo transparente, hasta 1 MB. Sin firma, el certificado deja la línea para firmar a mano.'}
      </span>
    </div>
  )
}

export function CertificateSettingsForm({ settings }: { settings: CertificateSettings | null }) {
  const initial = {
    disertante: { name: settings?.disertante_name ?? '', title: settings?.disertante_title ?? 'Disertante' },
    presidente: { name: settings?.presidente_name ?? '', title: settings?.presidente_title ?? 'Presidente' },
  }
  const [disertante, setDisertante] = useState<Signer>(initial.disertante)
  const [presidente, setPresidente] = useState<Signer>(initial.presidente)
  const [pending, setPending] = useState<{ disertante: string | null; presidente: string | null }>({
    disertante: null,
    presidente: null,
  })
  const [resetKey, setResetKey] = useState(0)
  const saved = useRef(initial)

  const signers = [
    { ...disertante, fallback: 'Nombre del disertante', url: pending.disertante ?? settings?.disertante_signature_url },
    { ...presidente, fallback: 'Nombre del presidente', url: pending.presidente ?? settings?.presidente_signature_url },
  ]

  return (
    <AdminForm
      action={updateCertificateSettings}
      submitLabel="Guardar plantilla"
      details={{
        pristine: 'La plantilla está publicada.',
        dirty: 'Los certificados nuevos usan la versión anterior hasta que guardes.',
        saved: 'Los certificados nuevos ya usan esta plantilla.',
      }}
      onSaved={() => {
        saved.current = { disertante, presidente }
      }}
      onDiscard={() => {
        setDisertante(saved.current.disertante)
        setPresidente(saved.current.presidente)
        setPending({ disertante: null, presidente: null })
        setResetKey((k) => k + 1)
      }}
      preview={
        <PreviewPanel caption="Representación aproximada del PDF A4 apaisado que descarga el alumno.">
          {/* Los colores son los del PDF, no los de la interfaz */}
          <div className="aw-cert" aria-hidden="true">
            <div className="flex h-full flex-col items-center border-2 border-[#1a2030] p-[2%]">
              <div className="flex h-full w-full flex-col items-center justify-between border border-[#b91c1c] px-[4%] py-[3%] text-center">
                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo.svg" alt="" className="h-[6cqw] w-auto" />
                  <p className="m-0 mt-[1.5%] text-[2.2cqw] font-bold tracking-[0.3em] text-[#b91c1c]">ACADEMIA WARA</p>
                  <p className="m-0 mt-[1.5%] font-serif text-[4.6cqw] font-bold text-[#1a2030]">CERTIFICADO DE FINALIZACIÓN</p>
                  <div className="mx-auto mt-1 h-px w-[20%] bg-[#b91c1c]" />
                </div>
                <div>
                  <p className="m-0 font-serif text-[2.4cqw] text-[#6b7280]">Se certifica que</p>
                  <p className="m-0 mt-1 font-serif text-[4.4cqw] italic text-[#1a2030]">Romina Castillo</p>
                  <div className="mx-auto mt-0.5 h-px w-[45%] bg-[#8b909a]" />
                  <p className="m-0 mt-2 font-serif text-[2.4cqw] text-[#6b7280]">completó satisfactoriamente la capacitación</p>
                  <p className="m-0 mt-1 font-serif text-[3.4cqw] font-bold text-[#1a2030]">Rastreo vehicular</p>
                  <p className="m-0 mt-1.5 font-serif text-[2cqw] text-[#6b7280]">Emitido el 16 de diciembre de 2026</p>
                </div>
                <div className="flex w-full justify-around">
                  {signers.map((s, i) => (
                    <div key={i} className="flex w-[36%] flex-col items-center">
                      <div className="flex h-[8cqw] items-end justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {s.url && <img src={s.url} alt="" className="max-h-[8cqw] w-auto" />}
                      </div>
                      <div className="w-full border-t border-[#1a2030] pt-1">
                        <p className="m-0 text-[2cqw] font-semibold text-[#1a2030]">{s.name || s.fallback}</p>
                        <p className="m-0 text-[1.8cqw] text-[#6b7280]">{s.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </PreviewPanel>
      }
    >
      <FormSection title="Disertante">
        <InputField
          label="Nombre"
          name="disertante_name"
          required
          value={disertante.name}
          onChange={(e) => setDisertante((s) => ({ ...s, name: e.target.value }))}
          placeholder="Ej.: Ing. Juan Pérez"
          autoComplete="off"
        />
        <InputField
          label="Cargo"
          name="disertante_title"
          value={disertante.title}
          onChange={(e) => setDisertante((s) => ({ ...s, title: e.target.value }))}
          placeholder="Disertante"
          autoComplete="off"
        />
        <SignatureField
          key={`disertante_signature-${resetKey}`}
          name="disertante_signature"
          label="Firma"
          currentUrl={settings?.disertante_signature_url ?? null}
          onPreview={(url) => setPending((p) => ({ ...p, disertante: url }))}
        />
      </FormSection>

      <FormSection title="Presidente">
        <InputField
          label="Nombre"
          name="presidente_name"
          required
          value={presidente.name}
          onChange={(e) => setPresidente((s) => ({ ...s, name: e.target.value }))}
          placeholder="Ej.: Lic. María González"
          autoComplete="off"
        />
        <InputField
          label="Cargo"
          name="presidente_title"
          value={presidente.title}
          onChange={(e) => setPresidente((s) => ({ ...s, title: e.target.value }))}
          placeholder="Presidente"
          autoComplete="off"
        />
        <SignatureField
          key={`presidente_signature-${resetKey}`}
          name="presidente_signature"
          label="Firma"
          currentUrl={settings?.presidente_signature_url ?? null}
          onPreview={(url) => setPending((p) => ({ ...p, presidente: url }))}
        />
      </FormSection>
    </AdminForm>
  )
}
