import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ContentForm } from '@/components/admin/ContentForm'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Editar contenido' }

export default async function EditarContenidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: content }, { data: products }] = await Promise.all([
    supabase.from('contents').select('*').eq('id', id).maybeSingle(),
    supabase.from('products').select('id, name').order('sort_order').order('name'),
  ])

  if (!content) notFound()
  const productName = products?.find((p) => p.id === content.product_id)?.name

  return (
    <>
      <DetailHead
        crumbs={[
          { label: 'Contenidos', href: '/admin/contenidos' },
          ...(productName ? [{ label: productName, href: `/admin/contenidos?producto=${content.product_id}` }] : []),
          { label: content.title },
        ]}
        title={content.title}
      />
      <ContentForm content={content} products={products ?? []} />
    </>
  )
}
