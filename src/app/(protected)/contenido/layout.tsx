import { AlumnoShell } from '@/components/shell/AlumnoShell'
import { FloatingButtons } from '@/components/alumno/FloatingButtons'

export default function ContenidoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AlumnoShell>{children}</AlumnoShell>
      <FloatingButtons />
    </>
  )
}
