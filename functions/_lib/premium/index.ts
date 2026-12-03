import { DIM_BY_KEY, type Dimension } from '../../../shared/dimensions'
import { deepMerge } from '../../../shared/merge'
import type { PremiumReport, ReportExtraTrait } from '../../../shared/report'
import { band, type TraitScore } from '../../../shared/scoring'
import { STRATEGIES, TYPE_BY_CODE, type PType, type Strategy } from '../../../shared/types'
import type { PremiumType } from './schema'
import { THINKERS } from './thinkers'
import { IDEALISTS } from './idealists'
import { GUARDIANS } from './guardians'
import { DOERS } from './doers'
import { TRAIT_TEXT } from './traits'

export const ALL_PREMIUM: Record<string, PremiumType> = { ...THINKERS, ...IDEALISTS, ...GUARDIANS, ...DOERS }

/** admin edits stored in the content table */
export interface ReportOverrides {
  type?: unknown
  premium?: unknown
  traittext?: unknown
  dimensions?: Record<string, unknown>
  strategies?: Record<string, unknown>
}

export function buildReport(type: string, identity: 'A' | 'T', traits: TraitScore[], o: ReportOverrides = {}, extraTraits: ReportExtraTrait[] = []): PremiumReport {
  const p = deepMerge(ALL_PREMIUM[type], o.premium) as PremiumType
  const free = deepMerge(TYPE_BY_CODE[type], o.type) as PType
  if (!p || !free) throw new Error('unknown type ' + type)
  const traitText = deepMerge(TRAIT_TEXT, o.traittext)
  const key = `${traits[0].letter}${identity}`
  const strategy = deepMerge(STRATEGIES[key], o.strategies?.[key]) as Strategy

  return {
    inner: p.inner,
    extraTraits,
    traits: traits.map((t) => {
      const dim = deepMerge(DIM_BY_KEY[t.key], o.dimensions?.[t.key]) as Dimension
      const b = band(t.pct)
      return {
        key: t.key,
        label: dim.label,
        pole: dim.poles[t.winner].name,
        pct: t.pct,
        band: b,
        text: traitText[t.key][t.winner][b],
      }
    }),
    strategy: { name: strategy.name, letters: strategy.letters, about: strategy.about },
    strengths: free.strengths.map((s, i) => ({ ...s, use: p.strengthUse[i] ?? '' })),
    weaknesses: free.weaknesses.map((w, i) => ({ ...w, fix: p.weaknessFix[i] ?? '' })),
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
