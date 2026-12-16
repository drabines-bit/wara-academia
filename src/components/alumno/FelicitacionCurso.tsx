'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Check } from 'iconoir-react'
import { CertificateButton } from '@/components/alumno/CertificateButton'
import { buttonLook } from '@/components/wara/Button'

/**
 * Se muestra en la visita que completa el 100% del curso. Sin confetti ni
 * animaciones decorativas (WARA.md §8): entra con un fundido corto.
 */
export function FelicitacionCurso({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }, [])

  const backLook = buttonLook({ variant: 'outlined', color: 'ink', size: 'l', height: 44 })

  return (
    <section
      ref={ref}
      role="status"
      aria-labelledby="felicitacion-titulo"
      className="aw-enter flex flex-col items-center gap-4 rounded-[var(--radius-l)] border border-[var(--success-border)] bg-[var(--bg-surface)] px-6 py-8 text-center"
    >
      <span
        className="flex h-14 w-14 items-center justify-center rounded-full"
        style={{ background: 'var(--success-100)', color: 'var(--success-600)' }}
        aria-hidden="true"
      >
        <Check width={28} height={28} strokeWidth={2} />
      </span>
      <div className="flex flex-col gap-2">
        <h2 id="felicitacion-titulo" className="heading-md m-0 text-[var(--text-primary)]">
          ¡Felicitaciones!
        </h2>
        <p className="body-lg m-0 max-w-md text-[var(--text-secondary)]">
          Completaste todo el material de{' '}
          <strong className="font-semibold text-[var(--text-primary)]">{productName}</strong>. Ya
          podés descargar tu certificado.
        </p>
      </div>
      <div className="flex flex-wrap items-start justify-center gap-3">
        <Link href="/contenido" className={backLook.className} style={backLook.style}>
          <span>Ver todos los cursos</span>
        </Link>
        <CertificateButton productId={productId} />
      </div>
    </section>
  )
}
