import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { CertificateSettingsForm } from '@/components/admin/CertificateSettingsForm'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Certificado' }

export const dynamic = 'force-dynamic'

export default async function CertificadoAdminPage() {
  const supabase = await createClient()
  const { data: settings } = await supabase.from('certificate_settings').select('*').eq('id', true).maybeSingle()

  return (
    <>
      <PageHead
        title="Plantilla de certificado"
        subtitle="Quien completa el 100% de un curso descarga este certificado en PDF con su nombre y las firmas de acá."
      />
      <CertificateSettingsForm settings={settings} />
    </>
  )
}
