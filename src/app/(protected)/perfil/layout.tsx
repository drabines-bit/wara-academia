import { AlumnoShell } from '@/components/shell/AlumnoShell'
import { LegacyContainer } from '@/components/shell/LegacyContainer'

export default function PerfilLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AlumnoShell>
      {/* Temporal: Mi perfil se migra al Wara Design System en el sprint 3 */}
      <LegacyContainer>{children}</LegacyContainer>
    </AlumnoShell>
  )
}
