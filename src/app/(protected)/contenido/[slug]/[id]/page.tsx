import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'iconoir-react'
import { createClient } from '@/lib/supabase/server'
import { ContentViewer } from '@/components/alumno/ContentViewer'
import { ViewedTracker } from '@/components/alumno/ViewedTracker'
import { LEVEL_LABEL, NEXT_LEVEL, TypeIcon, typeLabel } from '@/components/alumno/content-meta'
import { DetailHead } from '@/components/wara/PageHead'
import { Chip } from '@/components/wara/Chip'
import { Alert } from '@/components/wara/Alert'
import { getMandatoryGate } from '@/lib/onboarding'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: content } = await supabase
    .from('contents')
    .select('title')
    .eq('id', id)
    .single()
  return { title: content?.title ?? 'Material' }
}

const NAV_CARD =
  'aw-card-link flex min-h-[72px] items-center gap-3 rounded-[var(--radius-l)] border bg-[var(--bg-surface)] px-4 py-3 transition-[border-color] duration-150'

export default async function ContenidoViewerPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}) {
  const { slug, id } = await params
  const supabase = await createClient()

  const [productResult, contentResult, authResult] = await Promise.all([
    supabase.from('products').select('*').eq('slug', slug).single(),
    supabase.from('contents').select('*').eq('id', id).single(),
    supabase.auth.getUser(),
  ])

  const product = productResult.data
  const content = contentResult.data
  const user = authResult.data.user

  if (!user || !product || !content || content.product_id !== product.id) notFound()

  // Curso obligatorio pendiente → solo se puede ver contenido de ese curso
  if (!product.is_mandatory) {
    const { gated } = await getMandatoryGate()
    if (gated) redirect('/contenido')
  }

  // Contenido del mismo nivel para navegación siguiente/anterior
  const { data: levelContents } = await supabase
    .from('contents')
    .select('id, title')
    .eq('product_id', product.id)
    .eq('complexity', content.complexity)
    .order('sort_order')
    .order('title')

  const currentIndex = levelContents?.findIndex((c) => c.id === content.id) ?? -1
  const nextContent =
    currentIndex >= 0 && levelContents ? (levelContents[currentIndex + 1] ?? null) : null
  const nextLevel = NEXT_LEVEL[content.complexity]
  const courseHref = `/contenido/${slug}?nivel=${content.complexity}`

  return (
    <>
      <DetailHead
        crumbs={[
          { label: 'Inicio', href: '/contenido' },
          { label: product.name, href: courseHref },
          { label: content.title },
        ]}
        title={content.title}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="neutral" icon={<TypeIcon type={content.type} size={12} />}>
            {typeLabel(content.type)}
          </Chip>
          <Chip tone="neutral">Nivel {LEVEL_LABEL[content.complexity].toLowerCase()}</Chip>
          {content.source === 'youtube' && <Chip tone="neutral">Vía YouTube</Chip>}
        </div>
        {content.description && (
          <p className="body-lg m-0 max-w-3xl text-[var(--text-secondary)]">{content.description}</p>
        )}
      </DetailHead>

      <div className="page-body" style={{ gap: 24, maxWidth: 1104 }}>
        <ContentViewer
          externalId={content.external_id}
          title={content.title}
          type={content.type}
          source={content.source}
        />

        {/* Marca como visto tras permanencia mínima; muestra la felicitación
            solo en la visita que completa el 100% del curso. La key reinicia
            el estado al pasar de un material a otro. */}
        <ViewedTracker
          key={content.id}
          contentId={content.id}
          productId={product.id}
          productName={product.name}
        />

        <nav
          aria-label="Navegación del curso"
          className="grid grid-cols-1 gap-3 border-t border-[var(--border-default)] pt-6 sm:grid-cols-2"
        >
          <Link href={courseHref} className={`${NAV_CARD} border-[var(--border-default)] hover:border-[var(--border-strong)]`}>
            <ArrowLeft width={20} height={20} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
            <span className="flex min-w-0 flex-col">
              <span className="body-md text-[var(--text-secondary)]">Volver al curso</span>
              <span className="body-lg-semibold truncate text-[var(--text-primary)]">{product.name}</span>
            </span>
          </Link>

          {nextContent || nextLevel ? (
            <Link
              href={nextContent ? `/contenido/${slug}/${nextContent.id}` : `/contenido/${slug}?nivel=${nextLevel}`}
              className={`${NAV_CARD} justify-between border-[var(--primary-border)] hover:border-[var(--color-primary)]`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="body-md aw-brand-text">{nextContent ? 'Siguiente material' : 'Siguiente nivel'}</span>
                <span className="body-lg-semibold truncate text-[var(--text-primary)]">
                  {nextContent ? nextContent.title : LEVEL_LABEL[nextLevel!]}
                </span>
              </span>
              <ArrowRight width={20} height={20} aria-hidden="true" className="shrink-0 aw-brand-text" />
            </Link>
          ) : (
            <Alert tone="success" title="Llegaste al final del curso">
              Este es el último material de {product.name}.
            </Alert>
          )}
        </nav>
      </div>
    </>
  )
}
