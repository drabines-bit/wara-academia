import type { Metadata } from 'next'
import { WelcomeSettingsForm } from '@/components/admin/WelcomeSettingsForm'
import { PageHead } from '@/components/wara/PageHead'
import { getWelcomeSettings } from '@/lib/onboarding'

export const metadata: Metadata = { title: 'Bienvenida' }

export const dynamic = 'force-dynamic'

export default async function BienvenidaAdminPage() {
  const welcome = await getWelcomeSettings()

  return (
    <>
      <PageHead
        title="Pantalla de bienvenida"
        subtitle="Lo primero que ve el alumno hasta completar el curso obligatorio."
      />
      <WelcomeSettingsForm initialTitle={welcome.title} initialBody={welcome.body} />
    </>
  )
}
