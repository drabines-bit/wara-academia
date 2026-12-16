import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/AuthCard'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { Alert } from '@/components/wara/Alert'

export const metadata: Metadata = { title: 'Cuenta en revisión' }

export default function PendientePage() {
  return (
    <AuthCard title="Tu cuenta está en revisión">
      <div className="flex flex-col gap-5">
        <Alert tone="warning" title="Solicitud en revisión">
          Confirmaste tu email. El equipo WARA GPS está revisando tu solicitud y te
          avisamos por email cuando tengas acceso al material.
        </Alert>
        <p className="body-lg m-0 text-[var(--text-secondary)]">
          Si tenés alguna consulta, escribile al equipo WARA GPS.
        </p>
        <div className="flex justify-center">
          <LogoutButton />
        </div>
      </div>
    </AuthCard>
  )
}
