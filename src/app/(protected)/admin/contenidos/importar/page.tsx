import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { BulkImportForm } from '@/components/admin/BulkImportForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Importar contenidos' }

export default async function ImportarContenidosPage({ searchParams }: { searchParams: Promise<{ producto?: string }> }) {
  const { producto } = await searchParams
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('id, name').order('sort_order').order('name')

  return (
    <>
      <DetailHead crumbs={[{ label: 'Contenidos', href: '/admin/contenidos' }, { label: 'Importar contenidos' }]} title="Importar contenidos">
        <p className="body-lg m-0 text-[var(--text-secondary)]">Cargá varios contenidos de una vez desde links o una carpeta de Google Drive.</p>
      </DetailHead>
      <BulkImportForm products={products ?? []} driveApiEnabled={!!process.env.GOOGLE_DRIVE_API_KEY} initialProductId={producto} />
    </>
  )
}
