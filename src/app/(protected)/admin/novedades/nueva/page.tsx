import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { NewsForm } from '@/components/admin/NewsForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Nueva novedad' }

export default async function NuevaNovedadPage() {
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('id, name').order('sort_order').order('name')

  return (
    <>
      <DetailHead crumbs={[{ label: 'Novedades', href: '/admin/novedades' }, { label: 'Nueva novedad' }]} title="Nueva novedad" />
      <NewsForm products={products ?? []} />
    </>
  )
}
