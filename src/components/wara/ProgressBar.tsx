// Barra de avance de un curso. Composición propia (el sistema no trae
// progress bar): pista --tb-skel (cambia con el tema), relleno color-primary,
// o color-success al completar. Siempre con el número a la vista.

export function ProgressBar({
  viewed,
  total,
  label = 'Avance del curso',
  size = 'sm',
}: {
  viewed: number
  total: number
  label?: string
  size?: 'sm' | 'md'
}) {
  const pct = total > 0 ? Math.round((viewed / total) * 100) : 0
  const complete = total > 0 && viewed === total

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`flex items-center justify-between text-[var(--text-secondary)] ${size === 'md' ? 'body-lg' : 'body-md'}`}
      >
        <span>
          {viewed} de {total} materiales vistos
        </span>
        <span className="font-semibold tabular-nums text-[var(--text-primary)]">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={label}
        className={`w-full overflow-hidden rounded-full bg-[var(--tb-skel)] ${size === 'md' ? 'h-2' : 'h-1.5'}`}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: complete ? 'var(--color-success)' : 'var(--color-primary)',
          }}
        />
      </div>
    </div>
  )
}
