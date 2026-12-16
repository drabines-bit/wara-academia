import Link from 'next/link'
import type { News, NewsCategory } from '@/types/database'
import { Chip, type ChipTone } from '@/components/wara/Chip'

const CATEGORY: Record<NewsCategory, { label: string; tone: ChipTone }> = {
  feature: { label: 'Nueva función', tone: 'primary' },
  producto: { label: 'Nuevo curso', tone: 'success' },
  empleados: { label: 'Empleados', tone: 'accent' },
  general: { label: 'Novedad', tone: 'neutral' },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function NewsPreview({ items }: { items: News[] }) {
  if (items.length === 0) return null

  return (
    <section aria-labelledby="novedades-titulo" className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <h2 id="novedades-titulo" className="overline m-0">
          Novedades
        </h2>
        <Link href="/novedades" className="aw-link body-md">
          Ver todas las novedades
        </Link>
      </div>
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
        {items.map((n) => {
          const cat = CATEGORY[n.category] ?? CATEGORY.general
          return (
            <li key={n.id}>
              <Link
                href="/novedades"
                className="aw-card-link flex h-full flex-col gap-3 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-[border-color] duration-150 hover:border-[var(--primary-border)]"
              >
                <span className="self-start">
                  <Chip tone={cat.tone}>{cat.label}</Chip>
                </span>
                <span className="body-lg-semibold line-clamp-2 text-[var(--text-primary)]">{n.title}</span>
                <span className="body-md mt-auto tabular-nums text-[var(--text-secondary)]">
                  {formatDate(n.publish_at)}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
