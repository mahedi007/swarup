import { DIM_BY_KEY } from '../../../shared/dimensions'
import { band, type TraitScore } from '../../../shared/scoring'
import { TYPE_BY_CODE, STRATEGIES } from '../../../shared/types'
import type { PremiumReport } from '../../../shared/report'
import type { PremiumType } from './schema'
import { THINKERS } from './thinkers'
import { IDEALISTS } from './idealists'
import { GUARDIANS } from './guardians'
import { DOERS } from './doers'
import { TRAIT_TEXT } from './traits'

const ALL: Record<string, PremiumType> = { ...THINKERS, ...IDEALISTS, ...GUARDIANS, ...DOERS }

export function buildReport(type: string, identity: 'A' | 'T', traits: TraitScore[]): PremiumReport {
  const p = ALL[type]
  const free = TYPE_BY_CODE[type]
  if (!p || !free) throw new Error('unknown type ' + type)
  const mindLetter = traits[0].letter
  const strategy = STRATEGIES[`${mindLetter}${identity}`]

  return {
    inner: p.inner,
    traits: traits.map((t) => {
      const dim = DIM_BY_KEY[t.key]
      const b = band(t.pct)
      return {
        key: t.key,
        label: dim.label,
        pole: dim.poles[t.winner].name,
        pct: t.pct,
        band: b,
        text: TRAIT_TEXT[t.key][t.winner][b],
      }
    }),
    strategy: { name: strategy.name, letters: strategy.letters, about: strategy.about },
    strengths: free.strengths.map((s, i) => ({ ...s, use: p.strengthUse[i] })),
    weaknesses: free.weaknesses.map((w, i) => ({ ...w, fix: p.weaknessFix[i] })),
    love: p.love,
    friendship: p.friendship,
    family: p.family,
    career: p.career,
    workplace: p.workplace,
    stress: p.stress,
    growth: p.growth,
    matches: p.matches,
  }
}
