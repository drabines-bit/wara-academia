'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { WarningTriangle } from 'iconoir-react'
import { StatusScreen } from '@/components/shell/StatusScreen'
import { Button, buttonLook } from '@/components/wara/Button'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const home = buttonLook({ variant: 'outlined', color: 'ink', size: 'l', height: 44 })

  return (
    <StatusScreen
      tone="danger"
      icon={<WarningTriangle width={24} height={24} />}
      title="No pudimos cargar esta página"
      code={error.digest ? `Código de error: ${error.digest}` : undefined}
      actions={
        <>
          <Link href="/" className={home.className} style={home.style}>
            <span>Ir al inicio</span>
          </Link>
          <Button height={44} onClick={reset}>
            Reintentar
          </Button>
        </>
      }
    >
      Algo falló de nuestro lado. Probá de nuevo en unos segundos
      {error.digest ? '; si sigue pasando, escribinos y pasanos el código de abajo.' : '.'}
    </StatusScreen>
  )
}
