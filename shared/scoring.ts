import { DIMENSIONS, type DimKey } from './dimensions'
import { QUESTIONS } from './questions'

/** answers: question id -> value from -3 (strongly disagree) to +3 (strongly agree) */
export type Answers = Record<number, number>

export interface TraitScore {
  key: DimKey
  /** percentage leaning toward pole 0 (0-100) */
  pct0: number
  /** winning pole index */
  winner: 0 | 1
  /** percentage of the winning pole (50-100) */
  pct: number
  letter: string
}

export interface ScoreResult {
  type: string // e.g. INTJ
  identity: 'A' | 'T'
  code: string // e.g. INTJ-A
  traits: TraitScore[]
}

// When a scale lands exactly at 50/50, these poles win.
const TIE_WINNER: Record<DimKey, 0 | 1> = { mind: 1, energy: 0, nature: 1, tactics: 1, identity: 1 }

export function validateAnswers(input: unknown): Answers | null {
  if (!input || typeof input !== 'object') return null
  const out: Answers = {}
  for (const q of QUESTIONS) {
    const v = (input as Record<string, unknown>)[q.id]
    if (typeof v !== 'number' || !Number.isInteger(v) || v < -3 || v > 3) return null
    out[q.id] = v
  }
  return out
}

export function score(answers: Answers): ScoreResult {
  const traits: TraitScore[] = DIMENSIONS.map((dim) => {
    const qs = QUESTIONS.filter((q) => q.dim === dim.key)
    let sum = 0
    for (const q of qs) {
      const v = answers[q.id] ?? 0
      sum += q.pole === 0 ? v : -v
    }
    const max = qs.length * 3
    let pct0 = Math.round(50 + (50 * sum) / max)
    if (pct0 === 50) pct0 = TIE_WINNER[dim.key] === 0 ? 51 : 49
    const winner: 0 | 1 = pct0 > 50 ? 0 : 1
    const pct = winner === 0 ? pct0 : 100 - pct0
    return { key: dim.key, pct0, winner, pct, letter: dim.poles[winner].letter }
  })
  const type = traits.slice(0, 4).map((t) => t.letter).join('')
  const identity = traits[4].letter as 'A' | 'T'
  return { type, identity, code: `${type}-${identity}`, traits }
}

/** strength band used to pick report paragraphs */
export function band(pct: number): 'slight' | 'moderate' | 'strong' {
  if (pct >= 75) return 'strong'
  if (pct >= 60) return 'moderate'
  return 'slight'
}
