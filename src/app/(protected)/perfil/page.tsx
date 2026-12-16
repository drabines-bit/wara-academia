import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHead } from '@/components/wara/PageHead'
import { ProfileForm } from '@/components/alumno/ProfileForm'

export const metadata: Metadata = { title: 'Mi perfil' }

export default async function PerfilPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, preferred_theme, spotify_embed_url')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  return (
    <>
      <PageHead
        title="Mi perfil"
        subtitle="Tus datos, el tema de la interfaz y el reproductor de música."
      />
      <ProfileForm
        email={user.email ?? ''}
        currentTheme={profile.preferred_theme}
        initial={{
          full_name: profile.full_name ?? '',
          spotify_embed_url: profile.spotify_embed_url ?? '',
        }}
      />
    </>
  )
}
