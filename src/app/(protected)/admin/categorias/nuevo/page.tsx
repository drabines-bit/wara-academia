import type { Metadata } from 'next'
import { CategoryForm } from '@/components/admin/CategoryForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Nueva categoría' }

export default function NuevaCategoriaPage() {
  return (
    <>
      <DetailHead crumbs={[{ label: 'Categorías', href: '/admin/categorias' }, { label: 'Nueva categoría' }]} title="Nueva categoría" />
      <CategoryForm />
    </>
  )
}
