import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { NewsFeed, type NewsFeedItem } from '@/components/alumno/NewsFeed'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Novedades' }

export const dynamic = 'force-dynamic'

export default async function NovedadesPage() {
  const supabase = await createClient()

  // RLS filtra por audiencia y fecha de publicación
  const [{ data: news }, { data: products }] = await Promise.all([
    supabase.from('news').select('*').order('publish_at', { ascending: false }),
    supabase.from('products').select('id, name, slug'),
  ])

  const productById = Object.fromEntries((products ?? []).map((p) => [p.id, p]))

  const items: NewsFeedItem[] = (news ?? []).map((n) => {
    const product = n.product_id ? productById[n.product_id] : undefined
    return {
      ...n,
      productName: product?.name ?? null,
      productHref: product ? `/contenido/${product.slug}` : null,
    }
  })

  return (
    <>
      <PageHead
        title="Novedades"
        subtitle="Cursos nuevos, funciones de la plataforma y avisos para tu cuenta."
      />
      <div className="page-body" style={{ maxWidth: 1104 }}>
        <NewsFeed items={items} />
      </div>
    </>
  )
}
