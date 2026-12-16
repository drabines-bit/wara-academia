import { LegacyContainer } from '@/components/shell/LegacyContainer'

// Temporal: curso y contenido se migran al Wara Design System en el sprint 2
export default function CursoLayout({ children }: { children: React.ReactNode }) {
  return <LegacyContainer>{children}</LegacyContainer>
}
