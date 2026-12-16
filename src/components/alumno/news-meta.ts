import type { NewsCategory } from '@/types/database'
import type { ChipTone } from '@/components/wara/Chip'

/** Categorías de novedades: label y color de Chip (WARA.md §10.11) */
export const NEWS_CATEGORY: Record<NewsCategory, { label: string; tone: ChipTone }> = {
  feature: { label: 'Nueva función', tone: 'primary' },
  producto: { label: 'Nuevo curso', tone: 'success' },
  empleados: { label: 'Empleados', tone: 'accent' },
  general: { label: 'General', tone: 'neutral' },
}

export const NEWS_CATEGORY_ORDER: NewsCategory[] = ['feature', 'producto', 'empleados', 'general']

/** Fecha en pantalla: dd/mm/aaaa (WARA.md §13) */
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires',
  })
}

/** Ancla de cada novedad en /novedades */
export function newsAnchor(id: string) {
  return `novedad-${id}`
}
