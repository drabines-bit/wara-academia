import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CategoryForm } from '@/components/admin/CategoryForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Editar categoría' }

export default async function EditarCategoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: category }, { count }] = await Promise.all([
    supabase.from('categories').select('*').eq('id', id).maybeSingle(),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('category_id', id),
  ])

  if (!category) notFound()

  return (
    <>
      <DetailHead crumbs={[{ label: 'Categorías', href: '/admin/categorias' }, { label: category.name }]} title={category.name} />
      <CategoryForm category={category} productCount={count ?? 0} />
    </>
  )
}
