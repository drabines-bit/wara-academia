'use client'

import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { NavArrowDown } from 'iconoir-react'

// Campos de formulario de la plantilla FormPage (WARA.md §10.5): label
// arriba, control de 44px, ayuda o error debajo vinculados con aria-describedby.

type FieldShell = {
  label: string
  help?: ReactNode
  error?: string
  required?: boolean
  /** Ocupa las dos columnas de form-fields */
  wide?: boolean
}

function Field({
  id,
  label,
  help,
  error,
  required,
  wide,
  children,
}: FieldShell & { id: string; children: ReactNode }) {
  const msg = error ?? help
  return (
    <div className={`fb-field${wide ? ' is-wide' : ''}`}>
      <label className="fb-label" htmlFor={id}>
        {label}
        {required && (
          <span className="req-mark" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {msg && (
        <span
          id={`${id}-msg`}
          className={`field-help${error ? ' is-error' : ''}`}
          style={{ fontSize: 12, lineHeight: '18px' }}
        >
          {msg}
        </span>
      )}
    </div>
  )
}

function controlProps(id: string, f: FieldShell) {
  return {
    id,
    required: f.required,
    'aria-invalid': f.error ? true : undefined,
    'aria-describedby': f.error || f.help ? `${id}-msg` : undefined,
  }
}

export function InputField({
  label,
  help,
  error,
  required,
  wide,
  id: idProp,
  className,
  ...props
}: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  const autoId = useId()
  const id = idProp ?? autoId
  const shell = { label, help, error, required, wide }
  return (
    <Field id={id} {...shell}>
      <div className="fb-ctrl">
        <input
          {...props}
          {...controlProps(id, shell)}
          className={`input-field input-outlined${error ? ' is-invalid' : ''} ${className ?? ''}`}
        />
      </div>
    </Field>
  )
}

export function SelectField({
  label,
  help,
  error,
  required,
  wide,
  id: idProp,
  options,
  ...props
}: FieldShell &
  SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  const autoId = useId()
  const id = idProp ?? autoId
  const shell = { label, help, error, required, wide }
  return (
    <Field id={id} {...shell}>
      <div className="fb-ctrl">
        <select
          {...props}
          {...controlProps(id, shell)}
          className={`input-field input-outlined${error ? ' is-invalid' : ''}`}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <NavArrowDown className="is-trail" width={16} height={16} aria-hidden="true" />
      </div>
    </Field>
  )
}

export function TextareaField({
  label,
  help,
  error,
  required,
  wide = true,
  id: idProp,
  minHeight = 120,
  ...props
}: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement> & { minHeight?: number }) {
  const autoId = useId()
  const id = idProp ?? autoId
  const shell = { label, help, error, required, wide }
  return (
    <Field id={id} {...shell}>
      <textarea
        {...props}
        {...controlProps(id, shell)}
        className={`input-field textarea-field input-outlined${error ? ' is-invalid' : ''}`}
        style={{ fontSize: 14, lineHeight: '21px', padding: '12px', minHeight, borderRadius: 10, width: '100%' }}
      />
    </Field>
  )
}

/** Checkbox que se guarda con el formulario (WARA.md §10.7), tamaño M */
export function CheckboxField({
  name,
  label,
  description,
  defaultChecked = false,
  checked: checkedProp,
  onChange,
  wide = true,
}: {
  name?: string
  label: string
  description?: ReactNode
  defaultChecked?: boolean
  checked?: boolean
  onChange?: (checked: boolean) => void
  wide?: boolean
}) {
  const [inner, setInner] = useState(defaultChecked)
  const checked = checkedProp ?? inner
  const descId = useId()
  return (
    <label
      className={`form-control-row aw-check${wide ? ' is-wide' : ''}`}
      style={{ gap: 10, alignItems: 'flex-start' }}
    >
      <input
        type="checkbox"
        name={name}
        className="sr-only"
        checked={checked}
        aria-describedby={description ? descId : undefined}
        onChange={(e) => {
          setInner(e.target.checked)
          onChange?.(e.target.checked)
        }}
      />
      <span
        className={`form-control-checkbox${checked ? ' is-checked' : ''}`}
        style={{ width: 20, height: 20, marginTop: 1 }}
      >
        <span className="form-control-check">
          <svg className="icon-svg" strokeWidth="2.5" viewBox="3 3 18 18" fill="none" aria-hidden="true">
            <path d="M5 13L9 17L19 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="form-control-label" style={{ fontSize: 14, lineHeight: '21px' }}>
          {label}
        </span>
        {description && (
          <span id={descId} className="body-md text-[var(--text-secondary)]">
            {description}
          </span>
        )}
      </span>
    </label>
  )
}

/** Grupo de Radio en fieldset + legend (opciones excluyentes visibles) */
export function RadioGroupField<V extends string>({
  legend,
  name,
  value,
  onChange,
  options,
  help,
  wide = true,
}: {
  legend: string
  name: string
  value: V
  onChange: (v: V) => void
  options: { value: V; label: string }[]
  help?: ReactNode
  wide?: boolean
}) {
  return (
    <fieldset className={`m-0 flex flex-col gap-2 border-0 p-0${wide ? ' is-wide' : ''}`} style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <legend className="fb-label mb-2 p-0">{legend}</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {options.map((o) => {
          const checked = o.value === value
          return (
            <label key={o.value} className="form-control-row" style={{ gap: 8 }}>
              <input
                type="radio"
                name={name}
                value={o.value}
                className="sr-only"
                checked={checked}
                onChange={() => onChange(o.value)}
              />
              <span className={`form-control-radio${checked ? ' is-checked' : ''}`} style={{ width: 20, height: 20 }}>
                <span className="form-control-dot" />
              </span>
              <span className="form-control-label" style={{ fontSize: 14, lineHeight: '21px' }}>
                {o.label}
              </span>
            </label>
          )
        })}
      </div>
      {help && (
        <span className="field-help" style={{ fontSize: 12, lineHeight: '18px' }}>
          {help}
        </span>
      )}
    </fieldset>
  )
}

/** Sección de formulario: form-card con título en overline */
export function FormSection({
  title,
  description,
  children,
  aside,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
  /** Contenido extra fuera de la grilla de 2 columnas */
  aside?: ReactNode
}) {
  const id = useId()
  return (
    <section className="form-card" aria-labelledby={id}>
      <div className="flex flex-col gap-1">
        <div className="overline" id={id}>
          {title}
        </div>
        {description && <p className="body-md m-0 text-[var(--text-secondary)]">{description}</p>}
      </div>
      {children && <div className="form-fields aw-form-fields">{children}</div>}
      {aside}
    </section>
  )
}
