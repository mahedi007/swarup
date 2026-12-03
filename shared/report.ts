// Shape of the premium report returned by the API (content itself stays server-side).
import type { DimKey } from './dimensions'
import type { Item } from './sections'

export interface ReportTrait {
  key: DimKey
  label: string
  pole: string
  pct: number
  band: 'slight' | 'moderate' | 'strong'
  text: string
}

export interface ReportExtraTrait {
  key: string
  name: string
  about: string
  score: number
  typeAvg: number
  band: 'low' | 'mid' | 'high'
  text: string
}

export interface PremiumReport {
  inner: string
  extraTraits: ReportExtraTrait[]
  traits: ReportTrait[]
  strategy: { name: string; letters: string; about: string }
  strengths: { title: string; text: string; use: string }[]
  weaknesses: { title: string; text: string; fix: string }[]
  love: { text: string; tips: string[] }
  friendship: { text: string; tips: string[] }
  family: string
  career: { text: string; best: string[]; avoid: string[] }
  workplace: { colleague: string; manager: string; subordinate: string }
  stress: { signs: string; recovery: string }
  growth: string[]
  matches: { natural: string[]; growth: string[] }
  lists: PremiumLists
}

/** Locked list sections shown blurred to free users. */
export interface PremiumLists {
  careerIdeas: Item[]
  careerAvoid: Item[]
  workStyles: Item[]
  energize: Item[]
  drain: Item[]
  superpowers: Item[]
  pitfalls: Item[]
}

export interface ResultPayload {
  id: string
  code: string
  type: string
  identity: 'A' | 'T'
  traits: { key: DimKey; pct0: number; winner: 0 | 1; pct: number; letter: string }[]
  name: string | null
  createdAt: number
  premium: boolean
  payment: { status: 'pending' | 'approved' | 'rejected'; method: string; trxId: string; note: string | null } | null
  report: PremiumReport | null
}
