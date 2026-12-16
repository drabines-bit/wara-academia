'use client'

import { useActionState, useState } from 'react'
import { saveProfile, type ProfileFormState } from '@/app/actions/profile'
import { TextField } from '@/components/wara/TextField'
import { Button } from '@/components/wara/Button'
import { Alert } from '@/components/wara/Alert'
import { ThemeSelector } from './ThemeSelector'

type Values = { full_name: string; spotify_embed_url: string }

/**
 * Mi perfil como formulario con barra de guardado fija (WARA.md §11,
 * FormPage): estado visible, Descartar (Outlined) + Guardar (Fill) de 48px.
 * El tema se aplica al instante y no pasa por el guardado.
 */
export function ProfileForm({
  email,
  initial,
  currentTheme,
}: {
  email: string
  initial: Values
  currentTheme: number
}) {
  const [baseline, setBaseline] = useState<Values>(initial)
  const [values, setValues] = useState<Values>(initial)
  const [submitted, setSubmitted] = useState<Values | null>(null)
  const [justSaved, setJustSaved] = useState(false)

  const [state, formAction, pending] = useActionState(
    async (prev: ProfileFormState, formData: FormData) => {
      const sent: Values = {
        full_name: String(formData.get('full_name') ?? ''),
        spotify_embed_url: String(formData.get('spotify_embed_url') ?? ''),
      }
      const result = await saveProfile(prev, formData)
      setSubmitted(sent)
      if (result?.saved) {
        setBaseline(result.saved)
        setValues(result.saved)
        setJustSaved(true)
      }
      return result
    },
    undefined
  )

  const dirty =
    values.full_name !== baseline.full_name ||
    values.spotify_embed_url !== baseline.spotify_embed_url

  // El error de un campo se muestra hasta que la persona lo vuelve a editar
  const nameError =
    submitted && values.full_name === submitted.full_name ? state?.fieldErrors?.full_name : undefined
  const spotifyError =
    submitted && values.spotify_embed_url === submitted.spotify_embed_url
      ? state?.fieldErrors?.spotify_embed_url
      : undefined
  const hasErrors = Boolean(nameError || spotifyError)

  function update(field: keyof Values, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    setJustSaved(false)
  }

  let status: { dot: string; title: string; detail: string }
  if (pending) {
    status = { dot: 'var(--neutral-400)', title: 'Guardando', detail: 'Estamos actualizando tu perfil.' }
  } else if (hasErrors) {
    status = {
      dot: 'var(--color-danger)',
      title: 'No se guardó',
      detail: 'Revisá los campos marcados y probá de nuevo.',
    }
  } else if (dirty) {
    status = {
      dot: 'var(--color-warning)',
      title: 'Cambios sin guardar',
      detail: 'Guardá para aplicar tu nombre y el reproductor.',
    }
  } else if (justSaved) {
    status = { dot: 'var(--color-success)', title: 'Guardado', detail: 'Tu perfil está actualizado.' }
  } else {
    status = { dot: 'var(--neutral-400)', title: 'Sin cambios', detail: 'Tu perfil está al día.' }
  }

  return (
    <form action={formAction} className="aw-form-page" noValidate>
      <div className="page-body aw-form-body">
        {state?.error && (
          <Alert tone="danger" role="alert" title="No se guardó">
            {state.error}
          </Alert>
        )}

        <section className="form-card" aria-labelledby="perfil-cuenta">
          <div className="overline" id="perfil-cuenta">
            Datos de la cuenta
          </div>
          <div className="form-fields aw-form-fields">
            <TextField
              label="Nombre completo"
              name="full_name"
              autoComplete="name"
              required
              value={values.full_name}
              onChange={(e) => update('full_name', e.target.value)}
              placeholder="Ej.: Romina Castillo"
              help="Así aparece en el certificado de cada curso."
              error={nameError}
            />
            <div className="field" style={{ gap: 6 }}>
              <span className="field-label" id="perfil-email">
                Email
              </span>
              <p
                className="body-lg m-0 flex min-h-[47px] items-center break-all text-[var(--text-primary)]"
                aria-labelledby="perfil-email"
              >
                {email}
              </p>
              <span className="field-help" style={{ fontSize: 12, lineHeight: '18px' }}>
                Es tu usuario para ingresar. Para cambiarlo, pedíselo a un administrador.
              </span>
            </div>
          </div>
        </section>

        <section className="form-card" aria-labelledby="perfil-tema">
          <div className="flex flex-col gap-1">
            <div className="overline" id="perfil-tema">
              Apariencia
            </div>
            <p className="body-md m-0 text-[var(--text-secondary)]">
              El tema se aplica al instante y queda guardado en tu cuenta.
            </p>
          </div>
          <ThemeSelector currentTheme={currentTheme} />
        </section>

        <section className="form-card" aria-labelledby="perfil-spotify">
          <div className="flex flex-col gap-1">
            <div className="overline" id="perfil-spotify">
              Reproductor de Spotify
            </div>
            <p className="body-md m-0 text-[var(--text-secondary)]">
              Escuchá tu música mientras estudiás. En computadora aparece abajo a la derecha; en el
              celular, acá abajo.
            </p>
          </div>
          <div className="form-fields aw-form-fields">
            <div className="is-wide">
              <TextField
                label="Enlace de Spotify"
                name="spotify_embed_url"
                type="url"
                inputMode="url"
                value={values.spotify_embed_url}
                onChange={(e) => update('spotify_embed_url', e.target.value)}
                placeholder="https://open.spotify.com/playlist/…"
                help="Playlists, álbumes, canciones o podcasts. Dejalo vacío para quitar el reproductor."
                error={spotifyError}
              />
            </div>
          </div>
          {baseline.spotify_embed_url && (
            <iframe
              title="Reproductor de Spotify"
              src={baseline.spotify_embed_url}
              width="100%"
              height="80"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="block rounded-[var(--radius-m)] border-0 md:hidden"
            />
          )}
        </section>
      </div>

      <div className="savebar aw-savebar" role="region" aria-label="Acciones de guardado">
        <div className="savebar-status" aria-live="polite">
          <i aria-hidden="true" style={{ background: status.dot }} />
          <span className="body-md">
            <strong>{status.title}</strong> · {status.detail}
          </span>
        </div>
        <div className="savebar-row aw-savebar-row">
          <div className="aw-savebar-danger" />
          <div className="page-actions">
            <Button
              variant="outlined"
              color="neutral"
              height={48}
              disabled={!dirty || pending}
              onClick={() => {
                setValues(baseline)
                setSubmitted(null)
              }}
            >
              Descartar cambios
            </Button>
            <Button type="submit" height={48} busy={pending} disabled={!dirty}>
              {pending ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
