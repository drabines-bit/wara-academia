import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NewsForm } from '@/components/admin/NewsForm'
import { formatDate } from '@/components/alumno/news-meta'
import { St } from '@/components/wara/List'
import { DetailHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Editar novedad' }

export const dynamic = 'force-dynamic'

export default async function EditarNovedadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: news }, { data: products }] = await Promise.all([
    supabase.from('news').select('*').eq('id', id).maybeSingle(),
    supabase.from('products').select('id, name').order('sort_order').order('name'),
  ])

  if (!news) notFound()
  // eslint-disable-next-line react-hooks/purity -- la hora de referencia se fija en el servidor
  const scheduled = new Date(news.publish_at).getTime() > Date.now()

  return (
    <>
      <DetailHead crumbs={[{ label: 'Novedades', href: '/admin/novedades' }, { label: news.title }]} title={news.title}>
        <div className="flex flex-wrap items-center gap-2">
          {scheduled ? (
            <St tone="warn">Programada para el {formatDate(news.publish_at)}</St>
          ) : (
            <St tone="ok">Publicada el {formatDate(news.publish_at)}</St>
          )}
        </div>
      </DetailHead>
      <NewsForm news={news} products={products ?? []} />
    </>
  )
}
