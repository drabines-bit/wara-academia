import type { Metadata } from 'next'
import Link from 'next/link'
import { Import } from 'iconoir-react'
import { createClient } from '@/lib/supabase/server'
import { ContentsTable, type ContentRow } from '@/components/admin/ContentsTable'
import { buttonLook } from '@/components/wara/Button'
import { PageHead } from '@/components/wara/PageHead'
import type { Content, Product } from '@/types/database'

export const metadata: Metadata = { title: 'Contenidos' }

export const dynamic = 'force-dynamic'

type ContentWithProduct = Content & { products: Pick<Product, 'name'> | null }

export default async function ContenidosPage({
  searchParams,
}: {
  searchParams: Promise<{ producto?: string }>
}) {
  const { producto } = await searchParams
  const supabase = await createClient()

  const [{ data: products }, { data: contents }] = await Promise.all([
    supabase.from('products').select('id, name').order('sort_order').order('name'),
    supabase.from('contents').select('*, products(name)').order('sort_order'),
  ])

  const rows: ContentRow[] = ((contents ?? []) as ContentWithProduct[]).map((c) => {
    const { products: p, ...content } = c
    return { ...content, productName: p?.name ?? '—' }
  })

  const importLook = buttonLook({ variant: 'outlined', height: 44 })

  return (
    <>
      <PageHead
        title="Contenidos"
        subtitle="Videos, documentos y enlaces de cada curso, ordenados por nivel."
        actions={
          <Link href="/admin/contenidos/importar" className={importLook.className} style={importLook.style}>
            <span className="icon-glyph" style={{ width: 20, height: 20 }}>
              <Import width={20} height={20} aria-hidden="true" />
            </span>
            <span>Importar contenidos</span>
          </Link>
        }
      />
      <ContentsTable
        key={producto ?? ''}
        contents={rows}
        products={products ?? []}
        initialProductId={producto ?? ''}
      />
    </>
  )
}
