'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Megaphone } from 'iconoir-react'
import type { News, NewsCategory } from '@/types/database'
import { Chip } from '@/components/wara/Chip'
import { NEWS_CATEGORY, NEWS_CATEGORY_ORDER, formatDate, newsAnchor } from './news-meta'

export type NewsFeedItem = News & { productName: string | null; productHref: string | null }

type Filter = 'all' | NewsCategory

/**
 * Listado de novedades. El filtro por categoría va arriba del listado como
 * control segmentado con el conteo de cada valor (WARA.md §11, normativa de
 * filtros); se filtra al instante.
 */
export function NewsFeed({ items }: { items: NewsFeedItem[] }) {
  const [filter, setFilter] = useState<Filter>('all')

  const counts = useMemo(() => {
    const c: Partial<Record<NewsCategory, number>> = {}
    for (const n of items) c[n.category] = (c[n.category] ?? 0) + 1
    return c
  }, [items])

  const present = NEWS_CATEGORY_ORDER.filter((c) => counts[c])

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter((n) => n.category === filter)),
    [items, filter]
  )

  if (items.length === 0) {
    return (
      <div className="tb-state rounded-[var(--radius-l)] border border-dashed border-[var(--border-default)]">
        <span className="tb-state-ic" aria-hidden="true">
          <Megaphone width={24} height={24} />
        </span>
        <span className="tb-state-title">Todavía no hay novedades</span>
        <span className="max-w-md">
          Cuando publiquemos cursos nuevos, funciones o avisos de la plataforma, los vas a ver acá y
          en tus notificaciones.
        </span>
      </div>
    )
  }

  const noun = filtered.length === 1 ? 'novedad' : 'novedades'

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        {present.length > 1 ? (
          <div className="fb-field min-w-0">
            <span className="fb-label" id="filtro-categoria">
              Categoría
            </span>
            <div className="fb-seg aw-seg" role="group" aria-labelledby="filtro-categoria">
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
              >
                <i style={{ background: 'var(--neutral-400)' }} aria-hidden="true" />
                Todas <small>{items.length}</small>
              </button>
              {present.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                >
                  <i style={{ background: `var(--${toneDot(c)})` }} aria-hidden="true" />
                  {NEWS_CATEGORY[c].label} <small>{counts[c]}</small>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <span />
        )}
        <p className="body-md m-0 text-[var(--text-secondary)]" aria-live="polite">
          <strong className="text-[var(--text-primary)]">{filtered.length}</strong> {noun}
          {filter === 'all' ? '' : ` de ${NEWS_CATEGORY[filter].label.toLowerCase()}`}
        </p>
      </div>

      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {filtered.map((n) => {
          const cat = NEWS_CATEGORY[n.category] ?? NEWS_CATEGORY.general
          return (
            <li key={n.id}>
              <article
                id={newsAnchor(n.id)}
                aria-labelledby={`${newsAnchor(n.id)}-t`}
                className="aw-news flex flex-col gap-3 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 md:px-6 md:py-5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Chip tone={cat.tone}>{cat.label}</Chip>
                  <time
                    dateTime={n.publish_at}
                    className="body-md tabular-nums text-[var(--text-secondary)]"
                  >
                    {formatDate(n.publish_at)}
                  </time>
                </div>

                <h2 id={`${newsAnchor(n.id)}-t`} className="heading-xs m-0 text-[var(--text-primary)]">
                  {n.title}
                </h2>

                <div className="flex max-w-3xl flex-col gap-3">
                  {n.body.split(/\n\s*\n/).map((paragraph, i) => (
                    <p key={i} className="body-lg m-0 whitespace-pre-line text-[var(--text-secondary)]">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {n.productName && n.productHref && (
                  <Link
                    href={n.productHref}
                    className="aw-link body-lg-semibold inline-flex w-fit items-center gap-1"
                  >
                    Ver el curso {n.productName}
                    <ArrowRight width={16} height={16} aria-hidden="true" />
                  </Link>
                )}
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Color del punto del segmento: el mismo del Chip de la categoría */
function toneDot(c: NewsCategory) {
  const tone = NEWS_CATEGORY[c].tone
  return tone === 'accent' ? 'accent-600' : `${tone}-icon`
}
