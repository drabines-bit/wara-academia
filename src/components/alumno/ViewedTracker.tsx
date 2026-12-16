'use client'

import { useEffect, useState } from 'react'
import { markContentViewed } from '@/app/actions/progress'
import { FelicitacionCurso } from '@/components/alumno/FelicitacionCurso'
import { Toast } from '@/components/wara/Toast'

// Permanencia mínima antes de marcar el contenido como visto
const DWELL_MS = 10_000
// Duración del toast de confirmación (WARA.md §8: 3 s)
const TOAST_MS = 3_000

/**
 * Marca el material como visto tras la permanencia mínima. Quien lo usa le
 * pasa `key={contentId}`: al cambiar de material se monta de cero, así que no
 * hace falta reiniciar el estado a mano.
 */
export function ViewedTracker({
  contentId,
  productId,
  productName,
}: {
  contentId: string
  productId: string
  productName: string
}) {
  const [justCompleted, setJustCompleted] = useState(false)
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    let cancelled = false
    const dwellTimer = setTimeout(async () => {
      const result = await markContentViewed(contentId)
      if (cancelled) return
      if (result.justCompleted) setJustCompleted(true)
      else setShowToast(true)
    }, DWELL_MS)

    return () => {
      cancelled = true
      clearTimeout(dwellTimer)
    }
  }, [contentId])

  useEffect(() => {
    if (!showToast) return
    const t = setTimeout(() => setShowToast(false), TOAST_MS)
    return () => clearTimeout(t)
  }, [showToast])

  return (
    <>
      <Toast
        open={showToast}
        title="Material visto"
        message="Lo sumamos a tu avance del curso."
        onClose={() => setShowToast(false)}
      />
      {justCompleted && <FelicitacionCurso productId={productId} productName={productName} />}
    </>
  )
}
