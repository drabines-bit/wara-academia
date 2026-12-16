import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Check, Clock } from 'iconoir-react'
import { createClient } from '@/lib/supabase/server'
import { CertificateButton } from '@/components/alumno/CertificateButton'
import { LEVELS, LEVEL_LABEL, TypeIcon, typeLabel } from '@/components/alumno/content-meta'
import { DetailHead } from '@/components/wara/PageHead'
import { ProgressBar } from '@/components/wara/ProgressBar'
import { Chip } from '@/components/wara/Chip'
import { buttonLook } from '@/components/wara/Button'
import { getMandatoryGate } from '@/lib/onboarding'
import type { ComplexityLevel, Content } from '@/types/database'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: product } = await supabase
    .from('products')
    .select('name')
    .eq('slug', slug)
    .single()
  return { title: product?.name ?? 'Curso' }
}

export default async function ProductoPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ nivel?: string }>
}) {
  const { slug } = await params
  const { nivel } = await searchParams

  const supabase = await createClient()

  const [productResult, authResult] = await Promise.all([
    supabase.from('products').select('*').eq('slug', slug).single(),
    supabase.auth.getUser(),
  ])

  const product = productResult.data
  const user = authResult.data.user

  if (!product) notFound()

  // Curso obligatorio pendiente → solo se puede navegar ese curso
  if (!product.is_mandatory) {
    const { gated } = await getMandatoryGate()
    if (gated) redirect('/contenido')
  }

  const { data: contents } = await supabase
    .from('contents')
    .select('*')
    .eq('product_id', product.id)
    .order('sort_order')
    .order('title')

  const allContentIds = (contents ?? []).map((c) => c.id)

  // Progreso del usuario para este producto
  const { data: viewedRows } =
    allContentIds.length > 0 && user
      ? await supabase
          .from('user_content_progress')
          .select('content_id')
          .eq('user_id', user.id)
          .in('content_id', allContentIds)
      : { data: [] as { content_id: string }[] }

  const viewedIds = new Set((viewedRows ?? []).map((r) => r.content_id))
  const totalContents = allContentIds.length
  const viewedCount = viewedIds.size
  const isComplete = totalContents > 0 && viewedCount === totalContents

  const grouped: Record<ComplexityLevel, Content[]> = {
    basico: [],
    intermedio: [],
    avanzado: [],
  }
  for (const c of contents ?? []) {
    grouped[c.complexity].push(c)
  }

  // Sin ?nivel, abre el primer nivel que tenga material
  const activeLevel: ComplexityLevel = LEVELS.includes(nivel as ComplexityLevel)
    ? (nivel as ComplexityLevel)
    : (LEVELS.find((l) => grouped[l].length > 0) ?? 'basico')
  const activeContents = grouped[activeLevel]

  // Primer material pendiente, en orden de nivel: destino de "Continuar"
  const nextPending = LEVELS.flatMap((l) => grouped[l]).find((c) => !viewedIds.has(c.id))

  const actionLook = buttonLook({ variant: 'fill', color: 'primary', size: 'l', height: 44 })

  const headerAction = isComplete ? (
    <CertificateButton productId={product.id} />
  ) : nextPending ? (
    <Link href={`/contenido/${slug}/${nextPending.id}`} className={actionLook.className} style={actionLook.style}>
      <span>{viewedCount === 0 ? 'Empezar curso' : 'Continuar'}</span>
      <span className="icon-glyph" aria-hidden="true">
        <ArrowRight width={20} height={20} />
      </span>
    </Link>
  ) : null

  return (
    <>
      <DetailHead
        crumbs={[{ label: 'Inicio', href: '/contenido' }, { label: product.name }]}
        title={product.name}
        actions={headerAction}
      >
        <div className="flex flex-wrap items-center gap-2">
          {totalContents === 0 ? (
            <Chip tone="neutral" icon={<Clock width={12} height={12} />}>
              En preparación
            </Chip>
          ) : isComplete ? (
            <Chip tone="success" icon={<Check width={12} height={12} />}>
              Completado
            </Chip>
          ) : viewedCount > 0 ? (
            <Chip tone="secondary">En curso</Chip>
          ) : (
            <Chip tone="neutral">Sin empezar</Chip>
          )}
          {product.is_mandatory && <Chip tone="warning">Obligatorio</Chip>}
        </div>
        {product.description && (
          <p className="body-lg m-0 max-w-3xl text-[var(--text-secondary)]">{product.description}</p>
        )}
      </DetailHead>

      <div className="page-body" style={{ gap: 24 }}>
        {totalContents === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[var(--radius-l)] border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
            <Clock width={24} height={24} aria-hidden="true" className="text-[var(--icon-muted)]" />
            <h2 className="body-xl-semibold m-0 text-[var(--text-primary)]">
              Estamos preparando el material de este curso
            </h2>
            <p className="body-lg m-0 max-w-md text-[var(--text-secondary)]">
              Te avisamos por notificación apenas se publique el primer material.
            </p>
          </div>
        ) : (
          <>
            <section
              aria-labelledby="tu-avance"
              className="flex max-w-3xl flex-col gap-3 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4"
            >
              <h2 id="tu-avance" className="overline m-0">
                Tu avance
              </h2>
              <ProgressBar viewed={viewedCount} total={totalContents} size="md" />
              {isComplete && (
                <p className="body-md m-0 text-[var(--text-secondary)]">
                  Completaste todo el material. Descargá el certificado cuando quieras.
                </p>
              )}
            </section>

            <div className="flex flex-col gap-4">
              <nav className="tabs tabs-underline aw-level-tabs" aria-label="Niveles del curso">
                {LEVELS.map((level) => {
                  const count = grouped[level].length
                  const levelViewed = grouped[level].filter((c) => viewedIds.has(c.id)).length
                  const isActive = level === activeLevel
                  return (
                    <Link
                      key={level}
                      href={`/contenido/${slug}?nivel=${level}`}
                      className={`tab-item${isActive ? ' is-active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      scroll={false}
                    >
                      <span>{LEVEL_LABEL[level]}</span>
                      <span className="body-md tabular-nums text-[var(--text-secondary)]">
                        {count > 0 ? `${levelViewed}/${count}` : '—'}
                        <span className="sr-only">{count > 0 ? ' materiales vistos' : ' sin material'}</span>
                      </span>
                    </Link>
                  )
                })}
              </nav>

              {activeContents.length === 0 ? (
                <div className="rounded-[var(--radius-l)] border border-dashed border-[var(--border-default)] px-6 py-12 text-center">
                  <p className="body-lg m-0 text-[var(--text-secondary)]">
                    Este curso todavía no tiene material de nivel {LEVEL_LABEL[activeLevel].toLowerCase()}.
                  </p>
                </div>
              ) : (
                <ul
                  aria-label={`Materiales de nivel ${LEVEL_LABEL[activeLevel].toLowerCase()}`}
                  className="m-0 list-none overflow-hidden rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-0"
                >
                  {activeContents.map((content, i) => {
                    const isViewed = viewedIds.has(content.id)
                    return (
                      <li
                        key={content.id}
                        className={i > 0 ? 'border-t border-[var(--border-default)]' : undefined}
                      >
                        <Link
                          href={`/contenido/${slug}/${content.id}`}
                          className="aw-row-link flex items-start gap-4 px-4 py-4 sm:px-5"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-m)] bg-[var(--bg-sunken)] text-[var(--icon-muted)]">
                            <TypeIcon type={content.type} />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="body-lg-semibold text-[var(--text-primary)]">{content.title}</span>
                            {content.description && (
                              <span className="body-md line-clamp-2 text-[var(--text-secondary)]">
                                {content.description}
                              </span>
                            )}
                            <span className="mt-1 flex flex-wrap items-center gap-3">
                              <span className="body-md text-[var(--text-secondary)]">{typeLabel(content.type)}</span>
                              {isViewed && (
                                <Chip tone="success" icon={<Check width={12} height={12} />}>
                                  Visto
                                </Chip>
                              )}
                            </span>
                          </span>
                          <ArrowRight
                            width={20}
                            height={20}
                            aria-hidden="true"
                            className="shrink-0 self-center text-[var(--icon-muted)]"
                          />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
