import { useContent } from '../lib/content'

type Hair = 'short' | 'side' | 'messy' | 'spiky' | 'curly' | 'long' | 'bun' | 'bob' | 'braid' | 'cap' | 'beanie' | 'hijab'
type Outfit = 'suit' | 'blazer' | 'labcoat' | 'cardigan' | 'vest' | 'apron' | 'jacket' | 'stage' | 'kurta'
type Under = 'tee' | 'turtle' | 'shirt' | 'tie' | 'blouse'
type Face = 'calm' | 'smile' | 'grin' | 'smirk'
type Prop = 'pawn' | 'bulb' | 'flag' | 'bubble' | 'moon' | 'pen' | 'heart' | 'sparkle' | 'clipboard' | 'cup' | 'check' | 'gift' | 'wrench' | 'brush' | 'bolt' | 'note'

interface Look {
  skin: number
  hair: Hair
  hairColor?: string
  outfit: Outfit
  /** what shows at the neck under the outer layer */
  under?: Under
  /** small work details: stethoscope, paint, scarf, badge */
  extra?: 'stethoscope' | 'paint' | 'scarf' | 'badge' | 'pen'
  face: Face
  prop: Prop
  glasses?: 'round' | 'square' | 'shades'
  flower?: boolean
}

// Original characters, one per type
const LOOKS: Record<string, Look> = {
  INTJ: { skin: 0, hair: 'side', outfit: 'blazer', under: 'turtle', face: 'calm', prop: 'pawn', glasses: 'square' },
  INTP: { skin: 1, hair: 'messy', outfit: 'labcoat', under: 'tee', extra: 'pen', face: 'calm', prop: 'bulb', glasses: 'round' },
  ENTJ: { skin: 2, hair: 'bob', outfit: 'suit', under: 'blouse', face: 'smile', prop: 'flag' },
  ENTP: { skin: 1, hair: 'curly', outfit: 'blazer', under: 'tee', face: 'smirk', prop: 'bubble' },
  INFJ: { skin: 0, hair: 'long', outfit: 'cardigan', under: 'blouse', face: 'calm', prop: 'moon' },
  INFP: { skin: 2, hair: 'long', hairColor: '#4a2c20', outfit: 'cardigan', under: 'tee', extra: 'scarf', face: 'smile', prop: 'pen', flower: true },
  ENFJ: { skin: 1, hair: 'bun', outfit: 'blazer', under: 'blouse', extra: 'badge', face: 'grin', prop: 'heart' },
  ENFP: { skin: 3, hair: 'curly', hairColor: '#3b2219', outfit: 'jacket', under: 'tee', face: 'grin', prop: 'sparkle', flower: true },
  ISTJ: { skin: 2, hair: 'short', outfit: 'vest', under: 'tie', face: 'calm', prop: 'clipboard' },
  ISFJ: { skin: 0, hair: 'hijab', outfit: 'labcoat', under: 'blouse', extra: 'stethoscope', face: 'smile', prop: 'cup' },
  ESTJ: { skin: 3, hair: 'side', outfit: 'suit', under: 'tie', face: 'smile', prop: 'check' },
  ESFJ: { skin: 1, hair: 'braid', outfit: 'kurta', extra: 'badge', face: 'grin', prop: 'gift' },
  ISTP: { skin: 2, hair: 'cap', outfit: 'apron', under: 'tee', face: 'calm', prop: 'wrench' },
  ISFP: { skin: 0, hair: 'beanie', outfit: 'apron', under: 'tee', extra: 'paint', face: 'smile', prop: 'brush' },
  ESTP: { skin: 3, hair: 'spiky', outfit: 'jacket', under: 'tee', face: 'grin', prop: 'bolt', glasses: 'shades' },
  ESFP: { skin: 1, hair: 'bob', hairColor: '#3b2219', outfit: 'stage', under: 'tee', face: 'grin', prop: 'note', flower: true },
}

const SKIN = ['#F2CBA8', '#DDA67F', '#BC8159', '#8E5B3D']
const SKIN_SHADE = ['#E2B08B', '#C98E66', '#A36B47', '#764A31']
const INK = '#2A2233'

function PropIcon({ prop, color }: { prop: Prop; color: string }) {
  const s = { fill: 'none', stroke: color, strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (prop) {
    case 'pawn':
      return (
        <g fill={color}>
          <circle cx="0" cy="-7" r="4.5" />
          <path d="M-4 -2 h8 l2.5 9 h-13 z" />
          <rect x="-8" y="7" width="16" height="3.5" rx="1.5" />
        </g>
      )
    case 'bulb':
      return (
        <g>
          <path d="M-6 1 a7.5 7.5 0 1 1 12 0 c-2 2 -2.5 3.5 -2.5 5 h-7 c0 -1.5 -0.5 -3 -2.5 -5z" fill={color} />
          <path d="M-3.5 9 h7 M-2.5 12 h5" {...s} />
        </g>
      )
    case 'flag':
      return (
        <g>
          <path d="M-7 12 V-11" {...s} />
          <path d="M-6 -10 h13 l-3.5 5 3.5 5 h-13z" fill={color} />
        </g>
      )
    case 'bubble':
      return (
        <g>
          <path d="M-10 -8 h20 a2 2 0 0 1 2 2 v11 a2 2 0 0 1 -2 2 h-10 l-6 5 v-5 h-4 a2 2 0 0 1 -2 -2 v-11 a2 2 0 0 1 2 -2z" fill={color} />
          <circle cx="-5" cy="-0.5" r="1.6" fill="#fff" />
          <circle cx="0" cy="-0.5" r="1.6" fill="#fff" />
          <circle cx="5" cy="-0.5" r="1.6" fill="#fff" />
        </g>
      )
    case 'moon':
      return (
        <g fill={color}>
          <path d="M3 -11 a11 11 0 1 0 8 17 a9 9 0 1 1 -8 -17z" />
          <path d="M8 -9 l1.2 2.6 2.8 .4 -2 2 .5 2.8 -2.5 -1.4 -2.5 1.4 .5 -2.8 -2 -2 2.8 -.4z" />
        </g>
      )
    case 'pen':
      return (
        <g>
          <path d="M10 -11 C2 -9 -6 -1 -8 9 C1 6 9 -2 10 -11z" fill={color} />
          <path d="M-9 11 L3 -2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )
    case 'heart':
      return <path d="M0 10 C-14 1 -11 -10 -4 -10 C-1 -10 0 -7 0 -6 C0 -7 1 -10 4 -10 C11 -10 14 1 0 10z" fill={color} />
    case 'sparkle':
      return (
        <g fill={color}>
          <path d="M-2 -12 C-1 -4 2 -1 9 0 C2 1 -1 4 -2 12 C-3 4 -6 1 -13 0 C-6 -1 -3 -4 -2 -12z" />
          <path d="M9 -11 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1z" />
        </g>
      )
    case 'clipboard':
      return (
        <g>
          <rect x="-8" y="-9" width="16" height="21" rx="2.5" fill={color} />
          <rect x="-4" y="-12" width="8" height="5" rx="1.5" fill={color} stroke="#fff" strokeWidth="1.4" />
          <path d="M-4 -1 h8 M-4 4 h8 M-4 8 h5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )
    case 'cup':
      return (
        <g>
          <path d="M-10 -4 h16 v6 a8 8 0 0 1 -16 0z" fill={color} />
          <path d="M6 -2 a4 4 0 0 1 0 7" {...s} />
          <path d="M-6 -9 c-1.5 -2 1.5 -3 0 -5 M-1 -9 c-1.5 -2 1.5 -3 0 -5" {...s} strokeWidth={1.8} />
          <path d="M-12 11 h20" {...s} />
        </g>
      )
    case 'check':
      return (
        <g>
          <rect x="-10" y="-10" width="20" height="21" rx="3" fill={color} />
          <path d="M-5 -3 l2 2 4 -4 M-5 5 l2 2 4 -4" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 -2 h3 M4 6 h3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )
    case 'gift':
      return (
        <g>
          <rect x="-10" y="-3" width="20" height="14" rx="2" fill={color} />
          <rect x="-11" y="-7" width="22" height="5" rx="1.5" fill={color} />
          <path d="M0 -7 V11" stroke="#fff" strokeWidth="2" />
          <path d="M0 -7 C-3 -13 -9 -11 -6 -7 M0 -7 C3 -13 9 -11 6 -7" {...s} />
        </g>
      )
    case 'wrench':
      return <path d="M7 -11 a6 6 0 0 0 -7 8 L-10 7 a2.5 2.5 0 0 0 3.5 3.5 L3.5 0.5 a6 6 0 0 0 8 -7 l-4 4 -3.5 -1 -1 -3.5z" fill={color} />
    case 'brush':
      return (
        <g>
          <path d="M11 -11 L-1 3" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M-2 2 C-8 2 -9 7 -11 11 C-6 11 1 10 1 4z" fill={color} />
        </g>
      )
    case 'bolt':
      return <path d="M3 -12 L-8 2 h7 l-3 10 L9 -3 h-7z" fill={color} />
    case 'note':
      return (
        <g fill={color}>
          <path d="M-3 7 V-9 l12 -3 v14" stroke={color} strokeWidth="2.6" fill="none" strokeLinejoin="round" />
          <ellipse cx="-6.5" cy="7.5" rx="4.5" ry="3.5" />
          <ellipse cx="5.5" cy="4.5" rx="4.5" ry="3.5" />
        </g>
      )
  }
}

/**
 * Flat-vector character for a personality type.
 * bg: soft group-coloured circle behind the figure. bust: head-and-shoulders crop for small spots.
 */
export function Character({ code, size = 200, bg = false, bust = false, kid = false, className = '' }: { code: string; size?: number; bg?: boolean; bust?: boolean; kid?: boolean; className?: string }) {
  const { typeBy, groups } = useContent()
  const t = typeBy[code.slice(0, 4)]
  const g = groups[t?.group ?? 'thinker']
  const base = LOOKS[code.slice(0, 4)] ?? LOOKS.INTJ
  // children wear a plain school tee with backpack straps, no glasses or work extras
  const L: Look = kid ? { ...base, outfit: 'jacket', under: 'tee', extra: undefined, glasses: base.glasses === 'shades' ? undefined : base.glasses, prop: base.prop } : base
  const skin = SKIN[L.skin]
  const shade = SKIN_SHADE[L.skin]
  const hairC = L.hairColor ?? '#221a18'

  const backHair = () => {
    switch (L.hair) {
      case 'long':
        return <path d="M62 94 C56 58 80 46 100 46 C122 46 146 58 140 94 L148 158 C134 166 118 162 112 154 L100 124 L88 154 C80 162 64 166 52 158 Z" fill={hairC} />
      case 'braid':
        return (
          <g fill={hairC}>
            <path d="M62 96 C58 60 80 48 100 48 C122 48 142 60 138 96 L136 120 L64 120 Z" />
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={136 - i * 1.5} cy={126 + i * 13} rx="8.5" ry="8" />
            ))}
          </g>
        )
      case 'bob':
        return <path d="M60 106 C56 60 80 48 100 48 C122 48 144 60 140 106 L140 128 C132 132 124 130 122 124 L122 96 L78 96 L78 124 C76 130 68 132 60 128 Z" fill={hairC} />
      case 'bun':
        return <circle cx="100" cy="50" r="14" fill={hairC} />
      case 'hijab':
        return <path d="M56 104 C54 58 78 46 100 46 C122 46 146 58 144 104 C146 132 140 150 128 160 L72 160 C60 150 54 132 56 104 Z" fill={g.color} />
      default:
        return null
    }
  }

  const frontHair = () => {
    switch (L.hair) {
      case 'short':
        return <path d="M65 100 C60 66 80 52 100 52 C122 52 142 64 136 100 C133 86 126 77 116 72 C104 79 85 80 73 78 C69 84 66 92 65 100 Z" fill={hairC} />
      case 'side':
        return <path d="M64 98 C60 62 82 50 104 52 C127 54 141 70 136 98 C131 82 122 72 108 70 C98 80 80 85 67 87 Z" fill={hairC} />
      case 'messy':
        return <path d="M64 98 C58 72 68 60 78 57 L82 46 L91 54 L99 43 L107 53 L118 45 L121 58 C134 63 141 78 136 98 C130 84 118 76 101 77 C86 77 71 85 64 98 Z" fill={hairC} />
      case 'spiky':
        return <path d="M64 96 L58 70 L72 72 L70 52 L84 62 L90 42 L100 58 L112 42 L116 62 L132 52 L128 72 L142 70 L136 96 C128 82 116 76 100 76 C84 76 72 82 64 96 Z" fill={hairC} />
      case 'curly':
        return (
          <g fill={hairC}>
            {[
              [70, 76, 12],
              [82, 62, 13],
              [100, 56, 14],
              [118, 62, 13],
              [131, 76, 12],
              [65, 92, 9],
              [136, 92, 9],
              [90, 72, 10],
              [110, 72, 10],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
          </g>
        )
      case 'long':
      case 'braid':
        return <path d="M66 98 C62 64 84 54 100 54 C118 54 138 64 134 98 C127 80 113 72 100 71 C92 80 78 88 66 98 Z" fill={hairC} />
      case 'bob':
        return <path d="M64 96 C62 64 84 54 100 54 C118 54 138 64 136 96 C128 84 114 77 100 77 C86 77 72 84 64 96 Z" fill={hairC} />
      case 'bun':
        return <path d="M65 98 C62 66 82 58 100 58 C118 58 138 66 135 98 C128 82 114 74 100 74 C86 74 72 82 65 98 Z" fill={hairC} />
      case 'cap':
        return (
          <g>
            <path d="M65 101 C63 92 65 86 70 84 L76 84 L75 96 Z M135 101 C137 92 135 86 130 84 L124 84 L125 96 Z" fill={hairC} />
            <path d="M64 86 C64 60 82 50 100 50 C118 50 136 60 136 86 Z" fill={g.deep} />
            <path d="M96 84 C118 81 148 83 156 90 C142 95 112 94 96 92 Z" fill={g.deep} />
            <circle cx="100" cy="51" r="3" fill={g.color} />
          </g>
        )
      case 'beanie':
        return (
          <g>
            <path d="M62 92 C62 58 82 46 100 46 C118 46 138 58 138 92 Z" fill={g.deep} />
            <rect x="60" y="82" width="80" height="13" rx="6.5" fill={g.color} />
            <path d="M66 88.5 H134" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 3.5" strokeLinecap="round" opacity="0.8" />
            <circle cx="100" cy="44" r="8" fill={g.color} />
          </g>
        )
      case 'hijab':
        return <path d="M64 92 C66 66 84 58 100 58 C116 58 134 66 136 92 C128 76 114 70 100 70 C86 70 72 76 64 92 Z" fill={g.deep} opacity="0.9" />
    }
  }

  const face = () => {
    const mouth = {
      calm: <path d="M93 118 Q100 122 107 118" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />,
      smile: <path d="M91 115 Q100 124 109 115" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />,
      grin: <path d="M90 114 Q100 128 110 114 Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />,
      smirk: <path d="M92 118 Q103 122 110 113" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />,
    }[L.face]
    return (
      <g>
        {L.glasses !== 'shades' && (
          <>
            <ellipse cx="88" cy="101" rx="3.3" ry="3.8" fill={INK} />
            <ellipse cx="112" cy="101" rx="3.3" ry="3.8" fill={INK} />
          </>
        )}
        <path d={L.face === 'smirk' ? 'M82 91 Q88 88 94 90 M106 88 Q112 86 118 90' : 'M82 92 Q88 89 94 91 M106 91 Q112 89 118 92'} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="80" cy="112" r="5.5" fill="#E8736B" opacity="0.28" />
        <circle cx="120" cy="112" r="5.5" fill="#E8736B" opacity="0.28" />
        {mouth}
        {L.glasses === 'round' && (
          <g fill="none" stroke={INK} strokeWidth="2.2">
            <circle cx="88" cy="101" r="9" />
            <circle cx="112" cy="101" r="9" />
            <path d="M97 101 H103" />
          </g>
        )}
        {L.glasses === 'square' && (
          <g fill="none" stroke={INK} strokeWidth="2.2">
            <rect x="77" y="93" width="21" height="16" rx="4" />
            <rect x="102" y="93" width="21" height="16" rx="4" />
            <path d="M98 100 H102" />
          </g>
        )}
        {L.glasses === 'shades' && (
          <g fill={INK}>
            <path d="M76 95 H98 V102 C98 108 93 111 87 111 C81 111 76 107 76 101 Z" />
            <path d="M102 95 H124 V101 C124 107 119 111 113 111 C107 111 102 108 102 102 Z" />
            <rect x="96" y="95" width="8" height="3" />
          </g>
        )}
      </g>
    )
  }

  const O = L.outfit
  const longTop = O === 'kurta' || O === 'labcoat'
  // garment colours: outer layer and what is worn underneath
  const coat =
    O === 'suit' ? '#2D3352' : O === 'labcoat' ? '#F7F6F2' : O === 'jacket' ? (L.prop === 'bolt' ? '#2F2A33' : g.color) : O === 'stage' ? g.deep : O === 'kurta' ? g.color : g.deep
  const shirt =
    O === 'kurta' ? g.color : O === 'labcoat' ? g.color : O === 'cardigan' || O === 'vest' || O === 'suit' ? (L.under === 'blouse' ? g.soft : '#F4F2EE') : O === 'apron' ? g.color : L.under === 'turtle' ? '#2A2233' : L.under === 'blouse' ? g.soft : '#F4F2EE'
  const sleeve = kid ? g.color : O === 'vest' || O === 'apron' ? shirt : coat
  const pants = O === 'kurta' ? '#E7E1D6' : O === 'suit' ? '#2D3352' : O === 'labcoat' ? '#3B4054' : O === 'apron' && L.prop === 'wrench' ? '#3F5A78' : '#3B4054'
  const headT = kid ? 'translate(100 60) scale(1) translate(-100 -98)' : 'translate(100 64) scale(0.82) translate(-100 -98)'

  const SHORT = 'M60 122 C60 108 76 101 100 101 C124 101 140 108 140 122 L138 196 C138 201 134 204 129 204 L71 204 C66 204 62 201 62 196 Z'
  const LONG = 'M60 122 C60 108 76 101 100 101 C124 101 140 108 140 122 L147 232 C147 237 143 240 138 240 L62 240 C57 240 53 237 53 232 Z'
  // open front panels, left and right, for jackets and coats
  const panelL = (bottom: number, inner: number) => `M80 103 L100 ${inner} L96 ${bottom} L${bottom > 210 ? 62 : 71} ${bottom} C${bottom > 210 ? '57' : '66'} ${bottom} ${bottom > 210 ? '53' : '62'} ${bottom - 3} ${bottom > 210 ? '53' : '62'} ${bottom - 8} L61 140 C62 124 70 110 80 103 Z`
  const panelR = (bottom: number, inner: number) => `M120 103 L100 ${inner} L104 ${bottom} L${bottom > 210 ? 138 : 129} ${bottom} C${bottom > 210 ? '143' : '134'} ${bottom} ${bottom > 210 ? '147' : '138'} ${bottom - 3} ${bottom > 210 ? '147' : '138'} ${bottom - 8} L139 140 C138 124 130 110 120 103 Z`

  const neck = () => {
    switch (L.under) {
      case 'tee':
        return <path d="M88 102 C92 113 108 113 112 102 Z" fill={skin} />
      case 'turtle':
        return <path d="M86 100 C90 106 110 106 114 100 L114 110 C108 114 92 114 86 110 Z" fill="#3a3344" />
      case 'blouse':
        return (
          <g>
            <path d="M89 102 L100 118 L111 102 Z" fill={skin} />
            <path d="M86 101 L100 119 L94 123 L82 106 Z M114 101 L100 119 L106 123 L118 106 Z" fill="#fff" opacity="0.92" />
          </g>
        )
      case 'shirt':
      case 'tie':
        return (
          <g>
            <path d="M87 101 L100 117 L94 122 L82 106 Z M113 101 L100 117 L106 122 L118 106 Z" fill="#fff" />
            {L.under === 'tie' && <path d="M97.5 114 L102.5 114 L106 156 L100 164 L94 156 Z" fill={O === 'suit' ? '#B23A48' : g.color} />}
          </g>
        )
      default:
        return null
    }
  }

  const torso = () => (
    <g>
      <path d={longTop ? LONG : SHORT} fill={shirt} />
      {O === 'suit' || O === 'blazer' || O === 'stage' ? (
        <g>
          <path d={panelL(204, 150)} fill={coat} />
          <path d={panelR(204, 150)} fill={coat} />
          {/* lapels */}
          <path d="M80 103 L93 134 L85 138 L74 113 Z" fill="#fff" opacity="0.16" />
          <path d="M120 103 L107 134 L115 138 L126 113 Z" fill="#000" opacity="0.14" />
          <circle cx="98" cy="176" r="2.4" fill="#fff" opacity="0.7" />
          {O === 'suit' && <path d="M116 148 h12 l-1 5 h-10 z" fill="#fff" opacity="0.85" />}
          {O === 'stage' &&
            [
              [72, 150],
              [80, 172],
              [70, 188],
              [124, 156],
              [130, 180],
              [118, 192],
            ].map(([x, y], i) => <path key={i} d={`M${x} ${y - 4} l1.4 2.6 2.6 1.4 -2.6 1.4 -1.4 2.6 -1.4 -2.6 -2.6 -1.4 2.6 -1.4 z`} fill="#F3C84B" />)}
        </g>
      ) : null}
      {O === 'labcoat' && (
        <g>
          <path d={panelL(240, 156)} fill={coat} />
          <path d={panelR(240, 156)} fill={coat} />
          <path d="M80 103 L93 136 L86 140 L74 114 Z M120 103 L107 136 L114 140 L126 114 Z" fill="#000" opacity="0.06" />
          <path d="M100 156 L98 240 M102 156 L104 240" stroke="#D9D6CE" strokeWidth="1.6" />
          <rect x="112" y="160" width="17" height="14" rx="2" fill="none" stroke="#D9D6CE" strokeWidth="2" />
          <rect x="66" y="196" width="20" height="16" rx="2" fill="none" stroke="#D9D6CE" strokeWidth="2" />
          {L.extra === 'pen' && <path d="M116 156 V168 M121 157 V166" stroke={g.deep} strokeWidth="2.6" strokeLinecap="round" />}
        </g>
      )}
      {O === 'cardigan' && (
        <g>
          <path d={panelL(204, 132)} fill={coat} />
          <path d={panelR(204, 132)} fill={coat} />
          {[144, 162, 180].map((y) => (
            <circle key={y} cx="95" cy={y} r="2.4" fill="#fff" opacity="0.85" />
          ))}
          <path d="M63 196 H137" stroke="#000" strokeWidth="4" opacity="0.12" />
        </g>
      )}
      {O === 'vest' && (
        <g>
          <path d="M84 104 L100 146 L98 204 L71 204 C66 204 62 201 62 196 L64 138 C66 120 74 108 84 104 Z" fill={coat} />
          <path d="M116 104 L100 146 L102 204 L129 204 C134 204 138 201 138 196 L136 138 C134 120 126 108 116 104 Z" fill={coat} />
          {[160, 176, 192].map((y) => (
            <circle key={y} cx="104" cy={y} r="2.2" fill="#fff" opacity="0.75" />
          ))}
          <path d="M70 166 h14 M116 166 h14" stroke="#fff" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
        </g>
      )}
      {O === 'apron' && (
        <g>
          <path d="M82 104 L86 128 M118 104 L114 128" stroke={L.prop === 'wrench' ? '#4A3A2F' : g.deep} strokeWidth="4" />
          <path d="M84 126 H116 L120 204 H80 Z" fill={L.prop === 'wrench' ? '#6B5442' : g.deep} />
          <rect x="88" y="160" width="24" height="16" rx="3" fill="#000" opacity="0.14" />
          {L.extra === 'paint' &&
            [
              [92, 140, '#E8736B'],
              [106, 146, '#F3C84B'],
              [98, 188, '#6FC1E6'],
              [110, 194, '#fff'],
            ].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r="3.2" fill={c as string} />)}
        </g>
      )}
      {kid && (
        <g>
          <path d={SHORT} fill={g.color} />
          <path d="M88 102 C92 113 108 113 112 102 Z" fill={skin} />
          <path d="M70 110 L76 200 M130 110 L124 200" stroke={g.deep} strokeWidth="7" strokeLinecap="round" />
          <rect x="86" y="150" width="28" height="18" rx="5" fill="#fff" opacity="0.85" />
          <circle cx="100" cy="159" r="5" fill={g.color} />
        </g>
      )}
      {O === 'jacket' && !kid && (
        <g>
          <path d={SHORT} fill={coat} />
          <path d="M86 101 C90 112 110 112 114 101 L118 104 C112 118 88 118 82 104 Z" fill="#000" opacity="0.18" />
          <path d="M100 114 V204" stroke="#000" strokeWidth="2.4" opacity="0.25" />
          <rect x="62" y="192" width="76" height="12" rx="4" fill="#000" opacity="0.16" />
          {L.prop === 'sparkle' && <path d="M66 150 H134" stroke="#fff" strokeWidth="5" opacity="0.5" />}
        </g>
      )}
      {O === 'kurta' && (
        <g>
          <path d="M86 103 C90 112 110 112 114 103" fill="none" stroke={g.deep} strokeWidth="3" />
          <path d="M100 108 V150" stroke={g.deep} strokeWidth="3" strokeLinecap="round" />
          {/* dupatta across the shoulder */}
          <path d="M72 106 C86 132 112 168 140 186 L146 174 C120 158 96 126 86 104 Z" fill={g.soft} opacity="0.95" />
          <path d="M62 226 H138" stroke="#fff" strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" opacity="0.85" />
        </g>
      )}
      {O !== 'jacket' && !kid && neck()}
      {/* facet shading on the far side */}
      <polygon points={longTop ? '112,103 140,122 147,232 140,240 106,240 100,150' : '112,103 140,122 138,196 130,204 106,204 100,150'} fill="#000" opacity="0.08" />
      {L.extra === 'scarf' && (
        <g fill="#E8736B">
          <path d="M84 102 C90 112 110 112 116 102 L118 110 C110 120 90 120 82 110 Z" />
          <path d="M104 114 L112 150 L102 152 L98 116 Z" />
        </g>
      )}
      {L.extra === 'stethoscope' && (
        <g fill="none" stroke="#5B6170" strokeWidth="2.6" strokeLinecap="round">
          <path d="M86 106 C82 132 92 146 100 148 C108 146 118 132 114 106" />
          <path d="M100 148 V156" />
          <circle cx="100" cy="161" r="5" fill="#C9CDD6" />
        </g>
      )}
      {L.extra === 'badge' && <rect x="112" y="128" width="16" height="11" rx="2" fill="#fff" stroke={g.deep} strokeWidth="1.6" />}
    </g>
  )

  const W = bust ? 156 : 200
  const H = bust ? 156 : 300
  const vb = bust ? '22 6 156 156' : '0 0 200 300'

  return (
    <svg viewBox={vb} width={size} height={(size * H) / W} className={className} role="img" aria-label={t ? `${t.name} চরিত্র` : code}>
      {bg && <circle cx="100" cy={bust ? 84 : 150} r={bust ? 76 : 98} fill={g.soft} />}
      {!bust && <ellipse cx="100" cy="286" rx="52" ry="7" fill="#1d2045" opacity="0.08" />}
      {/* legs */}
      <g stroke={pants} strokeWidth="20" strokeLinecap="round">
        <path d="M86 200 L84 274" />
        <path d="M114 200 L116 274" />
      </g>
      <ellipse cx="81" cy="281" rx="14" ry="7" fill="#2A2233" />
      <ellipse cx="119" cy="281" rx="14" ry="7" fill="#2A2233" />
      {torso()}
      {/* arms */}
      <path d="M67 116 C55 140 51 166 54 190" fill="none" stroke={sleeve} strokeWidth="17" strokeLinecap="round" />
      <circle cx="54" cy="195" r="8.5" fill={skin} />
      <path d="M133 116 C149 134 153 152 146 168" fill="none" stroke={sleeve} strokeWidth="17" strokeLinecap="round" />
      <circle cx="144" cy="172" r="8.5" fill={skin} />
      {/* head */}
      <g transform={headT}>
        {L.hair !== 'long' && L.hair !== 'braid' && L.hair !== 'hijab' && backHair()}
        {(L.hair === 'long' || L.hair === 'braid' || L.hair === 'hijab') && backHair()}
        <path d="M88 118 H112 V146 C112 152 88 152 88 146 Z" fill={shade} />
        {L.hair !== 'hijab' && (
          <>
            <circle cx="66" cy="102" r="7" fill={skin} />
            <circle cx="134" cy="102" r="7" fill={skin} />
          </>
        )}
        <ellipse cx="100" cy="98" rx="34" ry="38" fill={skin} />
        <path d="M112 62 C128 70 134 84 134 98 C134 118 124 132 108 136 C118 122 121 104 118 86 Z" fill={shade} opacity="0.45" />
        {frontHair()}
        {face()}
        {L.flower && (
          <g transform={L.hair === 'curly' ? 'translate(132 66)' : 'translate(128 70)'}>
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="0" cy="-6" rx="4" ry="6" fill="#fff" transform={`rotate(${r})`} />
            ))}
            <circle r="3.5" fill="#F3C84B" />
          </g>
        )}
      </g>
      {/* prop held in the right hand */}
      {!bust && <g transform="translate(160 150)">
        <circle r="18" fill="#fff" stroke={g.color} strokeWidth="2.5" />
        <g transform="scale(0.78)">
          <PropIcon prop={L.prop} color={g.deep} />
        </g>
      </g>}
    </svg>
  )
}

/** Full-figure art for a type: the admin's uploaded illustration if there is one, otherwise the drawn character. */
export function TypeArt({ code, size = 200, className = '' }: { code: string; size?: number; className?: string }) {
  const { artUrl, typeBy } = useContent()
  const url = artUrl(code)
  if (url)
    return (
      <img
        src={url}
        alt={typeBy[code.slice(0, 4)]?.name ?? code}
        width={size}
        height={size * 1.5}
        className={`object-contain object-bottom ${className}`}
        style={{ aspectRatio: '2 / 3' }}
      />
    )
  return <Character code={code} size={size} className={className} />
}
