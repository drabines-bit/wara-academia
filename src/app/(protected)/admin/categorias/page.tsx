import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { CategoriesTable, type CategoryRow } from '@/components/admin/CategoriesTable'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Categorías' }

export const dynamic = 'force-dynamic'

export default async function CategoriasPage() {
  const supabase = await createClient()
  const [{ data: categories }, { data: products }, { data: userCategories }] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order').order('name'),
    supabase.from('products').select('category_id'),
    supabase.from('user_categories').select('category_id'),
  ])

  const count = (list: { category_id: string | null }[] | null) => {
    const out: Record<string, number> = {}
    for (const r of list ?? []) if (r.category_id) out[r.category_id] = (out[r.category_id] ?? 0) + 1
    return out
  }
  const productsBy = count(products)
  const usersBy = count(userCategories)

  const rows: CategoryRow[] = (categories ?? []).map((c) => ({
    ...c,
    productCount: productsBy[c.id] ?? 0,
    userCount: usersBy[c.id] ?? 0,
  }))

  return (
    <>
      <PageHead
        title="Categorías"
        subtitle="Cada alumno ve los cursos de sus categorías. Las marcadas por defecto se asignan al registrarse."
      />
      <CategoriesTable categories={rows} />
    </>
  )
}
