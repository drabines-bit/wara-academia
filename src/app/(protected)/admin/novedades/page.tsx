import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { NewsTable, type NewsRow } from '@/components/admin/NewsTable'
import { PageHead } from '@/components/wara/PageHead'

export const metadata: Metadata = { title: 'Novedades' }

export const dynamic = 'force-dynamic'

export default async function NovedadesPage() {
  const supabase = await createClient()

  const [{ data: news }, { data: products }] = await Promise.all([
    supabase.from('news').select('*').order('publish_at', { ascending: false }),
    supabase.from('products').select('id, name'),
  ])

  const productNameById = Object.fromEntries((products ?? []).map((p) => [p.id, p.name]))

  const rows: NewsRow[] = (news ?? []).map((n) => ({
    ...n,
    productName: n.product_id ? (productNameById[n.product_id] ?? null) : null,
  }))

  return (
    <>
      <PageHead
        title="Novedades"
        subtitle="Avisos para los alumnos. Las programadas se publican solas en la fecha elegida."
      />
      {/* eslint-disable-next-line react-hooks/purity -- la hora de referencia se fija en el servidor */}
      <NewsTable news={rows} now={Date.now()} />
    </>
  )
}
