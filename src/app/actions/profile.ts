'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { toSpotifyEmbedUrl } from '@/lib/spotify'
import { DARK_THEME_VALUE, LIGHT_THEME_VALUE } from '@/lib/theme'

/** Guarda claro (4) u oscuro (1). Ver src/lib/theme.ts */
export async function updateTheme(theme: number): Promise<void> {
  if (theme !== LIGHT_THEME_VALUE && theme !== DARK_THEME_VALUE) return
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('profiles').update({ preferred_theme: theme }).eq('id', user.id)
}

export type ProfileFormState =
  | {
      /** Errores por campo, para mostrarlos debajo de cada uno */
      fieldErrors?: { full_name?: string; spotify_embed_url?: string }
      /** Error general (no atribuible a un campo) */
      error?: string
      /** Valores guardados, ya normalizados (la URL de Spotify pasa a embed) */
      saved?: { full_name: string; spotify_embed_url: string }
    }
  | undefined

/** Guarda los datos de Mi perfil: nombre y reproductor de Spotify */
export async function saveProfile(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Tu sesión venció. Volvé a ingresar para guardar los cambios.' }

  const full_name = String(formData.get('full_name') ?? '').trim()
  const spotifyRaw = String(formData.get('spotify_embed_url') ?? '').trim()

  const fieldErrors: NonNullable<ProfileFormState>['fieldErrors'] = {}
  if (!full_name) fieldErrors.full_name = 'Ingresá tu nombre y apellido.'
  else if (full_name.length > 120) fieldErrors.full_name = 'El nombre puede tener hasta 120 caracteres.'

  let spotify_embed_url: string | null = null
  if (spotifyRaw) {
    spotify_embed_url = toSpotifyEmbedUrl(spotifyRaw)
    if (!spotify_embed_url) {
      fieldErrors.spotify_embed_url =
        'No reconocemos ese enlace. Copialo desde open.spotify.com (playlist, álbum, canción o podcast).'
    }
  }

  if (fieldErrors.full_name || fieldErrors.spotify_embed_url) return { fieldErrors }

  const { error } = await supabase
    .from('profiles')
    .update({ full_name, spotify_embed_url })
    .eq('id', user.id)

  if (error) return { error: 'No pudimos guardar los cambios. Revisá la conexión y probá de nuevo.' }

  revalidatePath('/', 'layout')
  return { saved: { full_name, spotify_embed_url: spotify_embed_url ?? '' } }
}
