import { Check } from 'iconoir-react'

/** Steps horizontal del Wara Design System (WARA.md §10.13) */
export function Steps({ steps, current }: { steps: { title: string; description?: string }[]; current: number }) {
  return (
    <ol className="steps-horizontal aw-steps" aria-label="Pasos">
      {steps.map((s, i) => {
        const state = i < current ? 'is-finished' : i === current ? 'is-current' : 'is-waiting'
        return (
          <li key={s.title} className="step-item" aria-current={i === current ? 'step' : undefined}>
            <div className="step-item-top">
              <span className={`step-circle ${state}`}>
                {i < current ? <Check width={14} height={14} aria-hidden="true" /> : i + 1}
              </span>
              {i < steps.length - 1 && <span className={`step-line${i < current ? ' is-finished' : ''}`} />}
            </div>
            <div className="step-item-body">
              <b className="step-title">{s.title}</b>
              {s.description && <span className="step-desc">{s.description}</span>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
