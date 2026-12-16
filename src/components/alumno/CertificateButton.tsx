'use client'

import { useId, useState } from 'react'
import { Download } from 'iconoir-react'
import { getCertificateData } from '@/app/actions/progress'
import { Button } from '@/components/wara/Button'

/** Acción principal del curso completo: Fill de 44px con label (WARA.md §12) */
export function CertificateButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const errorId = useId()

  async function handleDownload() {
    setLoading(true)
    setError('')
    try {
      const result = await getCertificateData(productId)
      if ('error' in result) {
        setError(result.error)
        return
      }
      // Carga diferida: pdf-lib solo se descarga cuando se usa
      const { generateCertificatePdf, certificateFileName } = await import(
        '@/lib/certificate-pdf'
      )
      const bytes = await generateCertificatePdf(result.data)
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = certificateFileName(result.data.courseName, result.data.studentName)
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setError('No pudimos generar el certificado. Probá de nuevo en unos segundos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="fill"
        color="primary"
        size="l"
        height={44}
        icon={<Download width={20} height={20} />}
        busy={loading}
        onClick={handleDownload}
        aria-describedby={error ? errorId : undefined}
      >
        {loading ? 'Generando certificado…' : 'Descargar certificado'}
      </Button>
      {error && (
        <span id={errorId} role="alert" className="field-help is-error max-w-xs text-right">
          {error}
        </span>
      )}
    </div>
  )
}
