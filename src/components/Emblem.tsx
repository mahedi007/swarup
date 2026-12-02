import { useContent } from '../lib/content'

/**
 * A nakshi-kantha inspired emblem generated from the four letters of a type.
 * mind  E: radiating stitch rays   | I: stitched inner ring
 * energy N: eight-point lotus star | S: diamond with a stitched cross
 * nature T: centred triangle        | F: four petals
 * tactics J: stitched corner marks   | P: running-stitch waves
 */
export function Emblem({ code, size = 120, className = '' }: { code: string; size?: number; className?: string }) {
  const { typeBy, groups } = useContent()
  const type = typeBy[code.slice(0, 4)]
  const g = groups[type?.group ?? 'thinker']
  const [m, e, n, t] = code.slice(0, 4).split('')
  const c = 60
  const stitch = { stroke: g.deep, strokeWidth: 2.2, strokeLinecap: 'round' as const, fill: 'none' }

  const star = (outer: number, inner: number, points: number) =>
    Array.from({ length: points * 2 }, (_, i) => {
      const r = i % 2 === 0 ? outer : inner
      const a = (Math.PI / points) * i - Math.PI / 2
      return `${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`
    }).join(' ')

  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label={`${type?.name ?? code} প্রতীক`}>
      <rect x="3" y="3" width="114" height="114" rx="28" fill={g.soft} />
      <rect x="11" y="11" width="98" height="98" rx="21" {...stitch} strokeDasharray="5 4.5" opacity="0.7" />

      {/* tactics */}
      {t === 'J' ? (
        <g {...stitch}>
          {[
            [22, 30, 22, 22, 30, 22],
            [90, 22, 98, 22, 98, 30],
            [22, 90, 22, 98, 30, 98],
            [90, 98, 98, 98, 98, 90],
          ].map((p, i) => (
            <polyline key={i} points={`${p[0]},${p[1]} ${p[2]},${p[3]} ${p[4]},${p[5]}`} strokeWidth="2.6" />
          ))}
        </g>
      ) : (
        <g {...stitch} strokeDasharray="4 3.5">
          <path d="M24 22 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
          <path d="M24 98 q6 5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
        </g>
      )}

      {/* mind */}
      {m === 'E' ? (
        <g {...stitch} strokeWidth="2.6">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (Math.PI / 6) * i
            return (
              <line
                key={i}
                x1={c + 31 * Math.cos(a)}
                y1={c + 31 * Math.sin(a)}
                x2={c + 39 * Math.cos(a)}
                y2={c + 39 * Math.sin(a)}
              />
            )
          })}
        </g>
      ) : (
        <circle cx={c} cy={c} r="35" {...stitch} strokeDasharray="4 3.6" strokeWidth="2.4" />
      )}

      {/* energy */}
      {e === 'N' ? (
        <polygon points={star(28, 14, 8)} fill={g.color} />
      ) : (
        <g>
          <rect x={c - 19} y={c - 19} width="38" height="38" rx="4" transform={`rotate(45 ${c} ${c})`} fill={g.color} />
          <g stroke="#fff" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" opacity="0.85">
            <line x1={c} y1={c - 22} x2={c} y2={c + 22} />
            <line x1={c - 22} y1={c} x2={c + 22} y2={c} />
          </g>
        </g>
      )}

      {/* nature */}
      {n === 'T' ? (
        <polygon points={`${c},${c - 11} ${c + 10},${c + 7} ${c - 10},${c + 7}`} fill="#fff" stroke={g.deep} strokeWidth="1.6" strokeLinejoin="round" />
      ) : (
        <g fill="#fff" stroke={g.deep} strokeWidth="1.4">
          {[0, 90, 180, 270].map((r) => (
            <ellipse key={r} cx={c} cy={c - 7} rx="4.2" ry="7" transform={`rotate(${r} ${c} ${c})`} />
          ))}
        </g>
      )}
      <circle cx={c} cy={c} r="2.6" fill={g.deep} />
    </svg>
  )
}
