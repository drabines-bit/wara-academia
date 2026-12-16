import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductForm } from '@/components/admin/ProductForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Nuevo curso' }

export default async function NuevoProductoPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase.from('categories').select('id, name').order('sort_order').order('name')

  return (
    <>
      <DetailHead crumbs={[{ label: 'Cursos', href: '/admin/productos' }, { label: 'Nuevo curso' }]} title="Nuevo curso" />
      <ProductForm categories={categories ?? []} />
    </>
  )
}
