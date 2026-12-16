'use client'

import { useState } from 'react'
import { MusicDoubleNote, NavArrowDown } from 'iconoir-react'

/**
 * Reproductor de Spotify flotante (solo desktop; en mobile se ve en Mi perfil).
 * Panel con sombra (no borde + sombra a la vez, WARA.md §6). Minimizado queda
 * un Float Button con el ícono; el iframe sigue montado para no cortar la música.
 */
export function SpotifyWidget({ embedUrl }: { embedUrl: string }) {
  const [minimized, setMinimized] = useState(false)

  return (
    <div className="aw-spotify">
      <div className="aw-spotify-panel" hidden={minimized}>
        <div className="aw-spotify-head">
          <span className="body-md-semibold text-[var(--text-secondary)]">Spotify</span>
          <button
            type="button"
            className="icon-btn"
            aria-label="Minimizar reproductor de Spotify"
            onClick={() => setMinimized(true)}
            style={{
              width: 32,
              height: 32,
              ['--icobtn-bg' as string]: 'transparent',
              ['--icobtn-fg' as string]: 'var(--icon-muted)',
              border: 'none',
              boxShadow: 'none',
            }}
          >
            <span className="icon-glyph" style={{ width: 18, height: 18 }} aria-hidden="true">
              <NavArrowDown width={18} height={18} />
            </span>
          </button>
        </div>
        <iframe
          title="Reproductor de Spotify"
          src={embedUrl}
          width="300"
          height="80"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          style={{ display: 'block', border: 0, borderRadius: 'var(--radius-m)' }}
        />
      </div>

      {minimized && (
        <button
          type="button"
          className="float-btn aw-float"
          aria-label="Mostrar reproductor de Spotify"
          title="Mostrar reproductor de Spotify"
          onClick={() => setMinimized(false)}
        >
          <span className="float-btn-icon" aria-hidden="true">
            <MusicDoubleNote />
          </span>
        </button>
      )}
    </div>
  )
}
