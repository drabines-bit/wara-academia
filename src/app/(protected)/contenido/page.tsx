import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ProductGrid } from '@/components/alumno/ProductGrid'
import { ContentSearch, type SearchItem } from '@/components/alumno/ContentSearch'
import { NewsPreview } from '@/components/alumno/NewsPreview'
import { getWelcomeSettings } from '@/lib/onboarding'
import { ArrowRight, BookStack, WarningTriangle } from 'iconoir-react'
import { Chip } from '@/components/wara/Chip'
import { buttonLook } from '@/components/wara/Button'

const LEVEL_ORDER: Record<string, number> = { basico: 0, intermedio: 1, avanzado: 2 }
const LEVEL_LABEL: Record<string, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
}
const TYPE_LABEL: Record<string, string> = {
  video: 'Video',
  pdf: 'PDF',
  audio: 'Audio',
  otro: 'Descargable',
}

export const metadata: Metadata = { title: 'Inicio' }

export const dynamic = 'force-dynamic'

export default async function ContenidoPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user!.id)
    .single()

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? ''

  // Últimas novedades visibles para este usuario (RLS filtra por audiencia)
  const { data: latestNews } = await supabase
    .from('news')
    .select('*')
    .order('publish_at', { ascending: false })
    .limit(3)

  // Categorías del usuario (o por defecto)
  const { data: userCats } = await supabase
    .from('user_categories')
    .select('category_id')
    .eq('user_id', user!.id)

  let categoryIds = (userCats ?? []).map((r) => r.category_id)

  if (categoryIds.length === 0) {
    const { data: defaultCats } = await supabase
      .from('categories')
      .select('id')
      .eq('is_default', true)
    categoryIds = (defaultCats ?? []).map((c) => c.id)
  }

  // Productos visibles para el usuario
  let productsQuery = supabase
    .from('products')
    .select('*')
    .order('sort_order')
    .order('name')

  if (categoryIds.length > 0) {
    productsQuery = productsQuery.or(
      `category_id.in.(${categoryIds.join(',')}),category_id.is.null`
    )
  }

  const { data: products } = await productsQuery

  // Progreso por producto + "Continuar donde dejaste" + índice de búsqueda
  const progressByProduct: Record<string, { total: number; viewed: number }> = {}
  const searchItems: SearchItem[] = []
  let continueTarget: {
    href: string
    title: string
    productName: string
    levelLabel: string
  } | null = null

  if (products?.length && user) {
    const productIds = products.map((p) => p.id)

    const { data: allContents } = await supabase
      .from('contents')
      .select('id, product_id, title, description, type, complexity, sort_order')
      .in('product_id', productIds)

    const allContentIds = (allContents ?? []).map((c) => c.id)

    const { data: viewedRows } = allContentIds.length > 0
      ? await supabase
          .from('user_content_progress')
          .select('content_id, viewed_at')
          .eq('user_id', user.id)
          .in('content_id', allContentIds)
      : { data: [] as { content_id: string; viewed_at: string }[] }

    const viewedSet = new Set((viewedRows ?? []).map((r) => r.content_id))

    const productById = new Map(products.map((p) => [p.id, p]))

    for (const c of allContents ?? []) {
      if (!progressByProduct[c.product_id]) {
        progressByProduct[c.product_id] = { total: 0, viewed: 0 }
      }
      progressByProduct[c.product_id].total++
      if (viewedSet.has(c.id)) progressByProduct[c.product_id].viewed++

      const p = productById.get(c.product_id)
      if (p) {
        searchItems.push({
          id: c.id,
          title: c.title,
          description: c.description,
          productName: p.name,
          productSlug: p.slug,
          levelLabel: LEVEL_LABEL[c.complexity] ?? c.complexity,
          typeLabel: TYPE_LABEL[c.type] ?? c.type,
        })
      }
    }

    // Último contenido visto → siguiente pendiente del mismo curso
    const lastViewed = (viewedRows ?? [])
      .slice()
      .sort((a, b) => (a.viewed_at < b.viewed_at ? 1 : -1))[0]

    if (lastViewed) {
      const lastContent = (allContents ?? []).find((c) => c.id === lastViewed.content_id)
      const lastProduct = lastContent
        ? products.find((p) => p.id === lastContent.product_id)
        : undefined

      if (lastContent && lastProduct) {
        const nextPending = (allContents ?? [])
          .filter((c) => c.product_id === lastProduct.id && !viewedSet.has(c.id))
          .sort(
            (a, b) =>
              (LEVEL_ORDER[a.complexity] ?? 0) - (LEVEL_ORDER[b.complexity] ?? 0) ||
              a.sort_order - b.sort_order ||
              a.title.localeCompare(b.title)
          )[0]

        if (nextPending) {
          continueTarget = {
            href: `/contenido/${lastProduct.slug}/${nextPending.id}`,
            title: nextPending.title,
            productName: lastProduct.name,
            levelLabel: LEVEL_LABEL[nextPending.complexity] ?? nextPending.complexity,
          }
        }
      }
    }
  }

  if (!products?.length) {
    return (
      <>
        <PageHead
          title={firstName ? `Hola, ${firstName}` : 'Tus cursos'}
          subtitle="Acá vas a encontrar los cursos de los productos WARA que tenés contratados."
        />
        <div className="page-body">
          <div className="flex flex-col items-center gap-3 rounded-[var(--radius-l)] border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
            <BookStack width={24} height={24} aria-hidden="true" className="text-[var(--icon-muted)]" />
            <h2 className="body-xl-semibold m-0 text-[var(--text-primary)]">
              Todavía no hay cursos disponibles
            </h2>
            <p className="body-lg m-0 max-w-md text-[var(--text-secondary)]">
              Estamos preparando el material. Te avisamos por notificación apenas se publique el
              primer curso para tu cuenta.
            </p>
          </div>
        </div>
      </>
    )
  }

  // ── Gate de curso obligatorio ────────────────────────────────────────────────
  // Mientras haya un curso obligatorio con contenido sin completar al 100%,
  // el home muestra la bienvenida + ese curso, y el resto queda bloqueado.
  const mandatoryProducts = products.filter((p) => p.is_mandatory)
  const mandatoryPending =
    profile?.role !== 'admin' &&
    mandatoryProducts.some((p) => {
      const prog = progressByProduct[p.id]
      return prog && prog.total > 0 && prog.viewed < prog.total
    })

  if (mandatoryPending) {
    const welcome = await getWelcomeSettings()
    const restProducts = products.filter((p) => !p.is_mandatory)
    const welcomeTitle = firstName
      ? `${welcome.title.replace(/!$/, '')}, ${firstName}!`
      : welcome.title

    return (
      <>
        <PageHead
          title={welcomeTitle}
          subtitle="Antes de empezar, completá el curso obligatorio."
        />
        <div className="page-body" style={{ gap: 32 }}>
          {/* Texto de bienvenida (se edita en Admin › Pantalla de bienvenida) */}
          <section
            aria-label="Bienvenida"
            className="flex max-w-3xl flex-col gap-3 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-5"
          >
            {welcome.body.split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i} className="body-lg m-0 text-[var(--text-secondary)]">
                {paragraph}
              </p>
            ))}
          </section>

          {/* Curso obligatorio */}
          <section aria-labelledby="primer-paso" className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <h2 id="primer-paso" className="overline m-0">
                Tu primer paso
              </h2>
              <Chip tone="warning" icon={<WarningTriangle width={12} height={12} />}>
                Obligatorio
              </Chip>
            </div>
            <ProductGrid
              products={mandatoryProducts}
              progressByProduct={progressByProduct}
              cta="Empezar curso"
            />
          </section>

          {/* Resto bloqueado */}
          {restProducts.length > 0 && (
            <section aria-labelledby="bloqueados" className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 id="bloqueados" className="overline m-0">
                  Próximos cursos
                </h2>
                <p className="body-md m-0 text-[var(--text-secondary)]">
                  Se habilitan cuando completes el curso obligatorio.
                </p>
              </div>
              <ProductGrid products={restProducts} progressByProduct={progressByProduct} locked />
            </section>
          )}
        </div>
      </>
    )
  }

  const continueLook = buttonLook({ variant: 'fill', color: 'primary', size: 'l', height: 44 })

  return (
    <>
      <PageHead
        title={firstName ? `Hola, ${firstName}` : 'Tus cursos'}
        subtitle={
          firstName
            ? '¿Sobre qué querés aprender hoy?'
            : 'Elegí un curso para ver el material disponible.'
        }
      />
      <div className="page-body" style={{ gap: 32 }}>
        {continueTarget && (
          <Link
            href={continueTarget.href}
            className="aw-card-link flex flex-col gap-4 rounded-[var(--radius-l)] border border-[var(--primary-border)] bg-[var(--bg-surface)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="flex min-w-0 flex-col gap-1">
              <span className="overline">Continuar donde dejaste</span>
              <span className="body-xl-semibold truncate text-[var(--text-primary)]">
                {continueTarget.title}
              </span>
              <span className="body-md text-[var(--text-secondary)]">
                {continueTarget.productName} · {continueTarget.levelLabel}
              </span>
            </span>
            <span
              className={continueLook.className}
              style={{ ...continueLook.style, flexShrink: 0, alignSelf: 'flex-start' }}
            >
              <span>Continuar</span>
              <span className="icon-glyph" aria-hidden="true">
                <ArrowRight width={20} height={20} />
              </span>
            </span>
          </Link>
        )}

        {searchItems.length > 0 && <ContentSearch items={searchItems} />}

        <section aria-labelledby="mis-cursos" className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <h2 id="mis-cursos" className="overline m-0">
              Tus cursos
            </h2>
            <span className="body-md text-[var(--text-secondary)]">
              {products.length} {products.length === 1 ? 'curso' : 'cursos'}
            </span>
          </div>
          <ProductGrid products={products} progressByProduct={progressByProduct} />
        </section>

        <NewsPreview items={latestNews ?? []} />
      </div>
    </>
  )
}

/** Encabezado de página del AppShell: título 24px Bold + bajada (WARA.md §11) */
function PageHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="page-head">
      <div className="page-head-txt">
        <h1 className="page-title">{title}</h1>
        <p className="page-sub m-0">{subtitle}</p>
      </div>
    </div>
  )
}
