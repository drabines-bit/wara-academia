import { Fragment } from 'react'
import Link from 'next/link'

export type Crumb = { label: string; href?: string }

/** Breadcrumb del Wara Design System: el último ítem es el actual y no es link */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumb" aria-label="Ruta de navegación">
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        return (
          <Fragment key={`${item.label}-${i}`}>
            {isLast || !item.href ? (
              <span
                className="crumb-item is-current min-w-0"
                aria-current={isLast ? 'page' : undefined}
              >
                <span className="truncate">{item.label}</span>
              </span>
            ) : (
              <Link href={item.href} className="crumb-item" style={{ textDecoration: 'none' }}>
                <span>{item.label}</span>
              </Link>
            )}
            {!isLast && (
              <span className="crumb-sep" aria-hidden="true">
                /
              </span>
            )}
          </Fragment>
        )
      })}
    </nav>
  )
}
