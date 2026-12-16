import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/AuthCard'
import { OlvideMiContraseniaForm } from '@/components/auth/OlvideMiContraseniaForm'

export const metadata: Metadata = { title: 'Recuperar contraseña' }

export default function OlvideContrasenaPage() {
  return (
    <AuthCard
      title="Recuperar contraseña"
      subtitle="Ingresá tu email y te enviamos un link para elegir una contraseña nueva."
    >
      <OlvideMiContraseniaForm />
    </AuthCard>
  )
}
