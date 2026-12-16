import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthCard } from '@/components/auth/AuthCard'
import { Alert } from '@/components/wara/Alert'

export const metadata: Metadata = { title: 'Revisá tu email' }

export default async function RegistroEnviadoPage({
  searchParams,
}: {
  searchParams: Promise<{ aprobado?: string }>
}) {
  const { aprobado } = await searchParams
  const autoAprobado = aprobado === '1'

  return (
    <AuthCard title="Revisá tu email" subtitle="Te enviamos un link para confirmar tu cuenta.">
      <div className="flex flex-col gap-5">
        <Alert tone="info" title="Confirmá tu email">
          Hacé clic en el link del email para activar tu cuenta.
        </Alert>
        <p className="body-lg m-0 text-[var(--text-secondary)]">
          {autoAprobado
            ? 'Tu acceso ya está habilitado: apenas confirmes el email vas a poder ingresar a la Academia.'
            : 'Cuando confirmes el email, el equipo WARA GPS revisa tu solicitud y te avisamos por email apenas tengas acceso.'}
        </p>
        <p className="body-md m-0 text-[var(--text-secondary)]">
          ¿No te llegó? Revisá la carpeta de spam o{' '}
          <Link href="/registro" className="aw-link">
            volvé a registrarte
          </Link>
          .
        </p>
      </div>
    </AuthCard>
  )
}
