'use client'

import { useId, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Search, Xmark } from 'iconoir-react'

export type SearchItem = {
  id: string
  title: string
  description: string | null
  productName: string
  productSlug: string
  levelLabel: string
  typeLabel: string
}

const MAX_RESULTS = 12

// Normaliza para buscar sin distinción de acentos ni mayúsculas
function normalize(s: string) {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/** Búsqueda de contenidos del inicio: campo con label (44px) + lista de resultados */
export function ContentSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState('')
  const inputId = useId()

  const results = useMemo(() => {
    const q = normalize(query.trim())
    if (q.length < 2) return null

    const tokens = q.split(/\s+/)
    return items
      .filter((item) => {
        const haystack = normalize(`${item.title} ${item.description ?? ''} ${item.productName}`)
        return tokens.every((t) => haystack.includes(t))
      })
      .slice(0, MAX_RESULTS)
  }, [query, items])

  return (
    <section role="search" aria-label="Buscar contenido" className="flex flex-col gap-3">
      <div className="fb-field">
        <label className="fb-label" htmlFor={inputId}>
          Buscar contenido
        </label>
        <div className="fb-ctrl">
          <Search className="is-lead" width={18} height={18} aria-hidden="true" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('')
            }}
            placeholder="Título, curso o tema"
            className={`input-field input-outlined has-lead${query ? ' is-filled' : ''}`}
            style={{ paddingRight: query ? 48 : undefined }}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-[var(--radius-m)] border-0 bg-transparent text-[var(--icon-muted)] hover:text-[var(--text-primary)]"
            >
              <Xmark width={18} height={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {results !== null && (
        <div className="flex flex-col gap-2">
          <p aria-live="polite" className="body-md m-0 text-[var(--text-secondary)]">
            {results.length === 0
              ? `Sin resultados para «${query.trim()}». Probá con otra palabra o con el nombre del curso.`
              : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}
          </p>

          {results.length > 0 && (
            <ul className="m-0 list-none overflow-hidden rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-0">
              {results.map((item) => (
                <li key={item.id} className="border-b border-[var(--border-default)] last:border-b-0">
                  <Link
                    href={`/contenido/${item.productSlug}/${item.id}`}
                    className="aw-card-link flex min-h-[52px] items-center gap-3 px-4 py-3 hover:bg-[var(--bg-sunken)]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="body-lg-semibold block truncate text-[var(--text-primary)]">
                        {item.title}
                      </span>
                      <span className="body-md block truncate text-[var(--text-secondary)]">
                        {item.productName} · {item.levelLabel} · {item.typeLabel}
                      </span>
                    </span>
                    <ArrowRight width={16} height={16} aria-hidden="true" className="shrink-0 text-[var(--icon-muted)]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
