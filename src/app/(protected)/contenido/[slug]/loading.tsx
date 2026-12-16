const BAR = 'rounded-[var(--radius-xs)] bg-[var(--tb-skel)]'

export default function LoadingProducto() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Cargando curso">
      <div className="form-head">
        <div className={`${BAR} h-4 w-40`} />
        <div className={`${BAR} h-9 w-72 max-w-full`} />
        <div className={`${BAR} h-4 w-96 max-w-full`} />
      </div>
      <div className="page-body" style={{ gap: 24 }}>
        <div className="flex max-w-3xl flex-col gap-3 rounded-[var(--radius-l)] border border-[var(--border-default)] px-5 py-4">
          <div className={`${BAR} h-3 w-20`} />
          <div className={`${BAR} h-2 w-full`} />
        </div>
        <div className="flex gap-4 border-b border-[var(--border-default)] pb-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className={`${BAR} h-5 w-24`} />
          ))}
        </div>
        <div className="overflow-hidden rounded-[var(--radius-l)] border border-[var(--border-default)]">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-start gap-4 border-b border-[var(--border-default)] px-5 py-4 last:border-b-0">
              <div className={`${BAR} h-10 w-10 shrink-0`} />
              <div className="flex flex-1 flex-col gap-2">
                <div className={`${BAR} h-4 w-2/3`} />
                <div className={`${BAR} h-3 w-1/3`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
