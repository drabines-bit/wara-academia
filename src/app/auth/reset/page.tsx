import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AuthCard } from '@/components/auth/AuthCard'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'
import { AuthFrame } from '@/components/auth/AuthFrame'

export const metadata: Metadata = { title: 'Nueva contraseña' }

// El usuario llega aquí después de pasar por /auth/callback que intercambió el code.
// Si no hay sesión activa, no puede cambiar la contraseña.
export default async function ResetPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <AuthFrame>
      <AuthCard title="Contraseña nueva" subtitle="Elegí una contraseña nueva para tu cuenta.">
        <ResetPasswordForm />
      </AuthCard>
    </AuthFrame>
  )
}
