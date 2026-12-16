'use client'

import { useEffect, useState } from 'react'
import { ArrowUp, Whatsapp } from 'iconoir-react'
import { footerConfig } from '@/config/footer'

/**
 * Float Buttons del alumno (WARA.md §10.4): 64×64, a 24px del borde,
 * apilados a 16px. Default (bg-base + borde): ninguno es la acción principal
 * de la pantalla. "Volver arriba" aparece recién después de bajar 300px.
 * La posición la coordina globals.css con el widget de Spotify, el toast y
 * la barra de guardado (.aw-floats).
 */
export function FloatingButtons() {
  const [showTop, setShowTop] = useState(false)
  const waNumber = footerConfig.whatsapp

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function scrollToTop() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    document.getElementById('contenido-principal')?.focus({ preventScroll: true })
  }

  return (
    <div className="aw-floats">
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Volver arriba"
        title="Volver arriba"
        aria-hidden={!showTop}
        tabIndex={showTop ? 0 : -1}
        className={`float-btn aw-float${showTop ? '' : ' is-away'}`}
      >
        <span className="float-btn-icon" aria-hidden="true">
          <ArrowUp />
        </span>
      </button>

      {waNumber && (
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribinos por WhatsApp (se abre en otra pestaña)"
          title="Escribinos por WhatsApp"
          className="float-btn aw-float"
        >
          <span className="float-btn-icon" aria-hidden="true">
            <Whatsapp />
          </span>
        </a>
      )}
    </div>
  )
}
