import { Download, Globe, Page, Play, SoundHigh } from 'iconoir-react'
import type { ComplexityLevel, ContentType } from '@/types/database'

// Niveles y tipos de material: etiquetas e íconos compartidos por el inicio,
// la página del curso y el visor.

export const LEVELS: ComplexityLevel[] = ['basico', 'intermedio', 'avanzado']

export const LEVEL_LABEL: Record<ComplexityLevel, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
}

export const NEXT_LEVEL: Record<ComplexityLevel, ComplexityLevel | null> = {
  basico: 'intermedio',
  intermedio: 'avanzado',
  avanzado: null,
}

export const TYPE_LABEL: Record<string, string> = {
  video: 'Video',
  pdf: 'PDF',
  audio: 'Audio',
  otro: 'Descargable',
  web: 'Sitio web',
}

const TYPE_ICON: Record<string, typeof Play> = {
  video: Play,
  pdf: Page,
  audio: SoundHigh,
  otro: Download,
  web: Globe,
}

export function typeLabel(type: ContentType | string) {
  return TYPE_LABEL[type] ?? 'Material'
}

/** Ícono del tipo de material, en currentColor */
export function TypeIcon({ type, size = 20 }: { type: ContentType | string; size?: number }) {
  const Icon = TYPE_ICON[type] ?? Page
  return <Icon width={size} height={size} aria-hidden="true" />
}
