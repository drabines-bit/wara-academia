import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProductForm } from '@/components/admin/ProductForm'
import { buttonLook } from '@/components/wara/Button'
import { DetailHead } from '@/components/wara/PageHead'
import { St } from '@/components/wara/List'

export const metadata: Metadata = { title: 'Editar curso' }

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: product }, { data: categories }, { count }] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).maybeSingle(),
    supabase.from('categories').select('id, name').order('sort_order').order('name'),
    supabase.from('contents').select('id', { count: 'exact', head: true }).eq('product_id', id),
  ])

  if (!product) notFound()

  const contentsLook = buttonLook({ variant: 'outlined', height: 44 })
  const contentCount = count ?? 0

  return (
    <>
      <DetailHead
        crumbs={[{ label: 'Cursos', href: '/admin/productos' }, { label: product.name }]}
        title={product.name}
        actions={
          <Link href={`/admin/contenidos?producto=${product.id}`} className={contentsLook.className} style={contentsLook.style}>
            <span>Ver {contentCount} {contentCount === 1 ? 'contenido' : 'contenidos'}</span>
          </Link>
        }
      >
        <div className="flex flex-wrap gap-2">
          {product.is_mandatory ? <St tone="warn">Obligatorio</St> : <St tone="neutral">Opcional</St>}
        </div>
      </DetailHead>
      <ProductForm product={product} categories={categories ?? []} contentCount={contentCount} />
    </>
  )
}
