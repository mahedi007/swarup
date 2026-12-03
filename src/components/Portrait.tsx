import type { Group } from '../../shared/types'

/**
 * Original flat, faceted illustration used for well-known people when no image is uploaded.
 * It is a faceless silhouette in the site's own style, deliberately not a likeness of the person;
 * the hair outline varies by name so a row of cards does not look identical.
 */

function hash(s: string) {
  let h = 2166136261
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619)
  return h >>> 0
}

export function Portrait({ seed, g, gender = 'm', className = '' }: { seed: string; g: Group; gender?: 'm' | 'f'; className?: string }) {
  const h = hash(seed)
  const style = (h >> 9) % 3
  const treeLeft = (h >> 14) % 2 === 0
  const tx = treeLeft ? 34 : 166
  const body = g.deep
  const hair = '#000'

  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-hidden>
      {/* sky and land */}
      <rect width="200" height="240" fill={g.soft} />
      <circle cx={treeLeft ? 156 : 44} cy="48" r="18" fill="#fff" opacity="0.7" />
      <polygon points="0,150 46,112 92,140 138,100 200,138 200,240 0,240" fill={g.color} opacity="0.28" />
      <polygon points="46,112 92,140 70,150" fill={g.deep} opacity="0.12" />
      <polygon points="138,100 200,138 168,146" fill={g.deep} opacity="0.12" />
      <polygon points="0,178 60,160 120,176 200,158 200,240 0,240" fill={g.color} opacity="0.45" />
      {/* low-poly tree */}
      <g>
        <rect x={tx - 3} y="128" width="6" height="40" fill={g.deep} opacity="0.7" />
        <polygon points={`${tx},62 ${tx - 22},134 ${tx + 22},134`} fill={g.color} />
        <polygon points={`${tx},62 ${tx + 22},134 ${tx + 2},134`} fill={g.deep} opacity="0.35" />
        <polygon points={`${tx},84 ${tx - 17},116 ${tx + 4},104`} fill="#fff" opacity="0.14" />
      </g>
      <polygon points={treeLeft ? '150,204 166,186 186,194 192,212' : '8,212 16,192 36,186 50,204'} fill={g.deep} opacity="0.35" />

      {/* faceless silhouette: a placeholder, not a portrait */}
      <g fill={body}>
        {gender === 'f' && style !== 1 && <polygon points="62,86 66,58 100,40 134,58 138,86 144,170 56,170" />}
        <polygon points="40,240 46,190 74,168 100,176 126,168 154,190 160,240" />
        <polygon points="89,134 111,134 112,172 100,180 88,172" />
        <polygon points="70,92 76,66 100,56 124,66 130,92 124,124 110,140 90,140 76,124" />
        <polygon points="68,96 72,92 76,108 72,112" />
        <polygon points="132,96 128,92 124,108 128,112" />
        {gender === 'f' && style === 1 && <polygon points="88,52 100,34 112,52" />}
      </g>
      {/* hair as a slightly darker facet */}
      <g fill={hair} opacity="0.22">
        {gender === 'm' && style === 0 && <polygon points="70,92 70,68 86,52 112,50 130,64 130,90 124,74 104,70 84,74 76,86" />}
        {gender === 'm' && style === 1 && <polygon points="70,90 72,64 92,52 120,54 132,72 130,90 122,70 98,62 78,72" />}
        {gender === 'm' && style === 2 && <polygon points="72,80 82,58 118,58 128,80 118,68 82,68" />}
        {gender === 'f' && style === 0 && <polygon points="70,94 72,64 96,50 126,58 132,94 124,74 104,64 78,76" />}
        {gender === 'f' && style === 1 && (
          <>
            <polygon points="70,90 74,62 100,50 126,62 130,90 122,70 100,62 78,70" />
            <polygon points="88,52 100,34 112,52" />
          </>
        )}
        {gender === 'f' && style === 2 && <polygon points="68,112 68,66 92,50 124,54 134,72 132,112 124,80 112,66 88,72 76,88" />}
      </g>
      {/* light and shade facets */}
      <polygon points="100,56 124,66 130,92 124,124 110,140 100,140" fill="#000" opacity="0.14" />
      <polygon points="100,176 126,168 154,190 160,240 112,240" fill="#000" opacity="0.16" />
      <polygon points="74,168 100,176 100,206 52,200" fill="#fff" opacity="0.1" />
      <polygon points="76,70 100,58 96,92 74,96" fill="#fff" opacity="0.08" />
    </svg>
  )
}

/** Faceted landscape placed behind a type character. */
export function Scene({ g, className = '' }: { g: Group; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <circle cx="318" cy="70" r="26" fill="#fff" opacity="0.65" />
      <polygon points="0,200 70,130 130,176 210,104 290,168 350,128 400,160 400,300 0,300" fill={g.color} opacity="0.22" />
      <polygon points="70,130 130,176 96,184" fill={g.deep} opacity="0.1" />
      <polygon points="210,104 290,168 240,176" fill={g.deep} opacity="0.1" />
      <polygon points="0,236 90,214 190,232 290,210 400,228 400,300 0,300" fill={g.color} opacity="0.4" />
      {/* trees */}
      {[
        [236, 176, 0.7],
        [372, 140, 1.15],
        [342, 178, 0.75],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x="-3" y="58" width="6" height="34" fill={g.deep} opacity="0.6" />
          <polygon points="0,0 -24,70 24,70" fill={g.color} />
          <polygon points="0,0 24,70 2,70" fill={g.deep} opacity="0.3" />
          <polygon points="0,20 -16,52 4,42" fill="#fff" opacity="0.14" />
        </g>
      ))}
      {/* rocks */}
      <polygon points="300,270 316,244 344,250 356,276" fill={g.deep} opacity="0.32" />
      <polygon points="316,244 344,250 334,272" fill="#fff" opacity="0.12" />
      <polygon points="30,284 40,266 62,262 74,286" fill={g.deep} opacity="0.26" />
    </svg>
  )
}
