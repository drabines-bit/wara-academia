import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductsTable, type ProductRow } from '@/components/admin/ProductsTable'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Cursos' }

export const dynamic = 'force-dynamic'

export default async function ProductosPage() {
  const supabase = await createClient()

  const [{ data: products }, { data: categories }, { data: contents }] = await Promise.all([
    supabase.from('products').select('*').order('sort_order').order('name'),
    supabase.from('categories').select('id, name').order('sort_order').order('name'),
    supabase.from('contents').select('product_id'),
  ])

  const countByProduct: Record<string, number> = {}
  for (const c of contents ?? []) countByProduct[c.product_id] = (countByProduct[c.product_id] ?? 0) + 1

  const rows: ProductRow[] = (products ?? []).map((p) => ({ ...p, contentCount: countByProduct[p.id] ?? 0 }))

  return (
    <>
      <PageHead
        title="Cursos"
        subtitle="Cada curso agrupa contenidos por nivel. La categoría define qué alumnos lo ven."
      />
      <ProductsTable products={rows} categories={categories ?? []} />
    </>
  )
}
