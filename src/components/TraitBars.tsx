import { DIMENSIONS } from '../../shared/dimensions'
import type { TraitScore } from '../../shared/scoring'
import { bn } from '../../shared/site'

export function TraitBars({ traits }: { traits: TraitScore[] }) {
  return (
    <div className="space-y-8">
      {traits.map((t) => {
        const d = DIMENSIONS.find((x) => x.key === t.key)!
        const color = d.colors[0]
        const pos = 100 - t.pct0 // pole 0 sits on the left
        return (
          <div key={t.key}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-display font-semibold text-ink-soft">{d.label}</span>
              <span className="font-display font-bold text-xl" style={{ color }}>
                {bn(t.pct)}% {d.poles[t.winner].name}
              </span>
            </div>
            <div className="relative mt-3 h-3.5 rounded-full" style={{ background: `${color}1f` }}>
              <div
                className="absolute top-0 h-full rounded-full"
                style={{
                  background: color,
                  left: t.winner === 0 ? 0 : `${pos}%`,
                  right: t.winner === 0 ? `${100 - pos}%` : 0,
                }}
              />
              <div
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border-[3px] grid place-items-center"
                style={{ left: `${pos}%`, borderColor: color }}
              >
                <span className="w-2 h-2 rounded-full" style={{ background: color }} />
              </div>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className={t.winner === 0 ? 'font-semibold text-ink' : 'text-ink-soft'}>
                {d.poles[0].name} ({d.poles[0].letter})
              </span>
              <span className={t.winner === 1 ? 'font-semibold text-ink' : 'text-ink-soft'}>
                {d.poles[1].name} ({d.poles[1].letter})
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
