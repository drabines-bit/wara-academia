import type { Metadata } from 'next'
import { OdooDiagnostics } from '@/components/admin/OdooDiagnostics'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Conexión a Odoo' }

export default function OdooAdminPage() {
  return (
    <>
      <PageHead
        title="Conexión a Odoo"
        subtitle="Diagnóstico de la integración que aprueba sola a quien figura en los contactos de la empresa."
      />
      <OdooDiagnostics />
    </>
  )
}
