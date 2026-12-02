export interface PremiumType {
  /** ভেতরের জগৎ — deeper portrait */
  inner: string
  /** how to use each of the 4 free-listed strengths */
  strengthUse: [string, string, string, string]
  /** how to manage each of the 4 free-listed weaknesses */
  weaknessFix: [string, string, string, string]
  love: { text: string; tips: string[] }
  friendship: { text: string; tips: string[] }
  family: string
  career: { text: string; best: string[]; avoid: string[] }
  workplace: { colleague: string; manager: string; subordinate: string }
  stress: { signs: string; recovery: string }
  growth: string[]
  matches: { natural: string[]; growth: string[] }
}
