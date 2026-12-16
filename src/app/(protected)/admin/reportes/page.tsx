import type { Metadata } from 'next'
import { StatsReport } from 'iconoir-react'
import { PageHead } from '@/components/wara/PageHead'
import { TableState } from '@/components/wara/List'

export const metadata: Metadata = { title: 'Reportes' }

export default function ReportesPage() {
  return (
    <>
      <PageHead title="Reportes" subtitle="Actividad, progreso de los alumnos y métricas de la academia." />
      <div className="page-body">
        <div className="aw-panel">
          <TableState icon={<StatsReport width={24} height={24} />} title="Próximamente">
            Acá vas a ver el progreso por curso, la actividad de los alumnos y los certificados emitidos.
          </TableState>
        </div>
      </div>
    </>
  )
}
