import type { Metadata } from 'next'
import Link from 'next/link'
import { Compass } from 'iconoir-react'
import { StatusScreen } from '@/components/shell/StatusScreen'
import { buttonLook } from '@/components/wara/Button'

export const metadata: Metadata = { title: 'Página no encontrada' }

export default function NotFound() {
  const home = buttonLook({ variant: 'fill', size: 'l', height: 44 })
  return (
    <StatusScreen
      icon={<Compass width={24} height={24} />}
      title="No encontramos esta página"
      code="Error 404"
      actions={
        <Link href="/" className={home.className} style={home.style}>
          <span>Ir al inicio</span>
        </Link>
      }
    >
      Puede que el enlace esté mal escrito o que el curso o material ya no esté disponible para tu
      cuenta.
    </StatusScreen>
  )
}
