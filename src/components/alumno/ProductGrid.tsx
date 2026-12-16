import Link from 'next/link'
import { ArrowRight, Check, Clock, Lock } from 'iconoir-react'
import type { Product } from '@/types/database'
import { Chip } from '@/components/wara/Chip'
import { buttonLook } from '@/components/wara/Button'

type ProgressMap = Record<string, { total: number; viewed: number }>

const CARD =
  'flex h-full flex-col gap-4 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5'

function ProgressBar({ viewed, total, complete }: { viewed: number; total: number; complete: boolean }) {
  const pct = total > 0 ? Math.round((viewed / total) * 100) : 0
  return (
    <div className="flex flex-col gap-2">
      <div className="body-md flex items-center justify-between text-[var(--text-secondary)]">
        <span>
          {viewed} de {total} materiales vistos
        </span>
        <span className="font-semibold tabular-nums text-[var(--text-primary)]">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Avance del curso"
        className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--tb-skel)]"
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: complete ? 'var(--color-success)' : 'var(--color-primary)',
          }}
        />
      </div>
    </div>
  )
}

/**
 * Grilla de cursos del inicio del alumno.
 * - `cta`: texto del botón Fill dentro de la card (una sola acción principal
 *   por vista: usarlo solo para el curso obligatorio).
 * - `locked`: cursos bloqueados por el curso obligatorio (no son links).
 */
export function ProductGrid({
  products,
  progressByProduct,
  locked = false,
  cta,
}: {
  products: Product[]
  progressByProduct: ProgressMap
  locked?: boolean
  cta?: string
}) {
  return (
    <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2 2xl:grid-cols-3">
      {products.map((product) => {
        const prog = progressByProduct[product.id]
        const total = prog?.total ?? 0
        const viewed = prog?.viewed ?? 0
        const isComplete = total > 0 && viewed === total

        if (locked) {
          return (
            <li key={product.id}>
              <div className={CARD} aria-disabled="true">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="m-0 text-[16px] font-semibold leading-6 text-[var(--text-secondary)]">
                    {product.name}
                  </h3>
                  <Chip tone="neutral" icon={<Lock width={12} height={12} />}>
                    Bloqueado
                  </Chip>
                </div>
                {product.description && (
                  <p className="body-lg m-0 flex-1 text-[var(--text-secondary)]">{product.description}</p>
                )}
                <p className="body-md m-0 text-[var(--text-secondary)]">
                  Se habilita cuando completes el curso obligatorio.
                </p>
              </div>
            </li>
          )
        }

        const ctaLook = buttonLook({ variant: 'fill', color: 'primary', size: 'm' })

        return (
          <li key={product.id}>
            <Link
              href={`/contenido/${product.slug}`}
              className={`${CARD} aw-card-link transition-[border-color] duration-150 hover:border-[var(--primary-border)]`}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="m-0 text-[16px] font-semibold leading-6 text-[var(--text-primary)]">
                  {product.name}
                </h3>
                {isComplete && (
                  <Chip tone="success" icon={<Check width={12} height={12} strokeWidth={2.5} />}>
                    Completado
                  </Chip>
                )}
              </div>

              {product.description && (
                <p className="body-lg m-0 flex-1 text-[var(--text-secondary)]">{product.description}</p>
              )}

              {total > 0 ? (
                <ProgressBar viewed={viewed} total={total} complete={isComplete} />
              ) : (
                <p className="body-md m-0 flex items-start gap-2 rounded-[var(--radius-m)] bg-[var(--bg-sunken)] px-3 py-2.5 text-[var(--text-secondary)]">
                  <Clock width={16} height={16} aria-hidden="true" className="mt-px shrink-0" />
                  Estamos preparando el material de este curso. Te avisamos apenas esté disponible.
                </p>
              )}

              {total > 0 &&
                (cta ? (
                  <span className={ctaLook.className} style={{ ...ctaLook.style, alignSelf: 'flex-start' }}>
                    <span>{cta}</span>
                    <span className="icon-glyph" aria-hidden="true">
                      <ArrowRight width={16} height={16} />
                    </span>
                  </span>
                ) : (
                  <span className="body-lg-semibold aw-brand-text inline-flex items-center gap-1">
                    {isComplete ? 'Repasar curso' : viewed > 0 ? 'Seguir curso' : 'Ver curso'}
                    <ArrowRight width={16} height={16} aria-hidden="true" />
                  </span>
                ))}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
