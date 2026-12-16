// Esqueleto del inicio del alumno: misma estructura que page.tsx
// (encabezado de página + cuerpo). Respeta prefers-reduced-motion vía globals.css.
export default function LoadingInicio() {
  const bar = 'rounded-[var(--radius-xs)] bg-[var(--tb-skel)]'
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando tus cursos…</span>
      <div className="page-head">
        <div className="page-head-txt animate-pulse">
          <div className={`h-7 w-48 ${bar}`} />
          <div className={`h-4 w-72 max-w-full ${bar}`} />
        </div>
      </div>
      <div className="page-body animate-pulse" style={{ gap: 32 }}>
        <div className={`h-11 w-full ${bar}`} />
        <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex h-44 flex-col gap-4 rounded-[var(--radius-l)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5"
            >
              <div className={`h-5 w-2/3 ${bar}`} />
              <div className={`h-4 w-full ${bar}`} />
              <div className={`mt-auto h-1.5 w-full rounded-full bg-[var(--tb-skel)]`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
