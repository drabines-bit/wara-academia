import { AlumnoShell } from '@/components/shell/AlumnoShell'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AlumnoShell>{children}</AlumnoShell>
}
