import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ContentForm } from '@/components/admin/ContentForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Nuevo contenido' }

export default async function NuevoContenidoPage({ searchParams }: { searchParams: Promise<{ producto?: string }> }) {
  const { producto } = await searchParams
  const supabase = await createClient()
  const { data: products } = await supabase.from('products').select('id, name').order('sort_order').order('name')

  return (
    <>
      <DetailHead crumbs={[{ label: 'Contenidos', href: '/admin/contenidos' }, { label: 'Nuevo contenido' }]} title="Nuevo contenido" />
      <ContentForm products={products ?? []} initialProductId={producto} />
    </>
  )
}
