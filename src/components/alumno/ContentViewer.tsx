'use client'

import { useState } from 'react'
import { Download, Globe, OpenNewWindow } from 'iconoir-react'
import { buttonLook } from '@/components/wara/Button'
import type { ContentSource, ContentType } from '@/types/database'

const FRAME =
  'relative w-full overflow-hidden rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-sunken)]'

/** Estado de carga del iframe: texto, sin spinner (WARA.md §8) */
function Loading({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <p className="body-md m-0 animate-pulse text-[var(--text-secondary)]">{label}</p>
    </div>
  )
}

function Frame({
  src,
  title,
  loadingLabel,
  allow,
}: {
  src: string
  title: string
  loadingLabel: string
  allow?: string
}) {
  const [loaded, setLoaded] = useState(false)
  return (
    <>
      {!loaded && <Loading label={loadingLabel} />}
      <iframe
        src={src}
        title={title}
        allow={allow}
        allowFullScreen
        onLoad={() => setLoaded(true)}
        className={`relative h-full w-full border-0 transition-opacity duration-150 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  )
}

export function ContentViewer({
  externalId,
  title,
  type,
  source,
}: {
  externalId: string
  title: string
  type: ContentType
  source: ContentSource
}) {
  if (source === 'youtube') {
    const embedSrc = `https://www.youtube-nocookie.com/embed/${externalId}?rel=0`
    const watchUrl = `https://www.youtube.com/watch?v=${externalId}`

    return (
      <div className="flex flex-col gap-2">
        <div className={`${FRAME} aspect-video`}>
          <Frame
            src={embedSrc}
            title={title}
            loadingLabel="Cargando video…"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          />
        </div>
        <p className="body-md m-0 text-[var(--text-secondary)]">
          ¿No carga el video?{' '}
          <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="aw-link">
            Abrilo en YouTube
          </a>
          .
        </p>
      </div>
    )
  }

  if (source === 'web') {
    let hostname = externalId
    try {
      hostname = new URL(externalId).hostname
    } catch {
      // externalId sin formato de URL válido; mostramos el valor tal cual
    }

    return (
      <div className="flex flex-col overflow-hidden rounded-[var(--radius-l)] border border-[var(--border-default)]">
        <div className="flex min-h-11 items-center justify-between gap-3 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2">
          <span className="body-md flex min-w-0 items-center gap-2 text-[var(--text-secondary)]">
            <Globe width={16} height={16} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{hostname}</span>
          </span>
          <a
            href={externalId}
            target="_blank"
            rel="noopener noreferrer"
            className="aw-link body-md inline-flex shrink-0 items-center gap-1"
          >
            Abrir en otra pestaña
            <OpenNewWindow width={16} height={16} aria-hidden="true" />
          </a>
        </div>
        <div className="relative h-[75vh] min-h-[520px] w-full bg-[var(--bg-sunken)]">
          <Frame src={externalId} title={title} loadingLabel="Cargando sitio…" />
        </div>
      </div>
    )
  }

  const previewSrc = `https://drive.google.com/file/d/${externalId}/preview`
  const viewUrl = `https://drive.google.com/file/d/${externalId}/view`
  const downloadUrl = `https://drive.google.com/uc?export=download&id=${externalId}`

  // Archivos descargables: sin iframe, solo acciones
  if (type === 'otro') {
    const downloadLook = buttonLook({ variant: 'fill', color: 'primary', size: 'l', height: 44 })
    const viewLook = buttonLook({ variant: 'outlined', color: 'ink', size: 'l', height: 44 })
    return (
      <div className="flex flex-col items-center gap-5 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-sunken)] text-[var(--icon-muted)]">
          <Download width={24} height={24} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="body-xl-semibold m-0 text-[var(--text-primary)]">{title}</p>
          <p className="body-md m-0 text-[var(--text-secondary)]">
            Archivo descargable. Se abre en Google Drive.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={viewUrl} target="_blank" rel="noopener noreferrer" className={viewLook.className} style={viewLook.style}>
            <span>Ver en Drive</span>
          </a>
          <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className={downloadLook.className} style={downloadLook.style}>
            <span className="icon-glyph" aria-hidden="true">
              <Download width={20} height={20} />
            </span>
            <span>Descargar</span>
          </a>
        </div>
      </div>
    )
  }

  const sizeClass =
    type === 'video' ? 'aspect-video' : type === 'audio' ? 'h-[180px]' : 'aspect-[3/4] md:aspect-[4/3]'

  return (
    <div className="flex flex-col gap-2">
      <div className={`${FRAME} ${sizeClass}`}>
        <Frame
          src={previewSrc}
          title={title}
          loadingLabel={type === 'pdf' ? 'Cargando documento…' : 'Cargando material…'}
          allow="autoplay; fullscreen"
        />
      </div>
      <p className="body-md m-0 text-[var(--text-secondary)]">
        ¿No se ve bien?{' '}
        <a href={viewUrl} target="_blank" rel="noopener noreferrer" className="aw-link">
          Abrilo en Google Drive
        </a>
        .
      </p>
    </div>
  )
}
