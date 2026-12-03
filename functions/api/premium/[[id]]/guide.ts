import { DIMENSIONS } from '../../../../shared/dimensions'
import type { TraitScore } from '../../../../shared/scoring'
import { TYPE_BY_CODE } from '../../../../shared/types'
import { json, requirePremium, type Env } from '../../../_lib/core'
import { loadResult } from '../../../_lib/results'
import { GROWTH_EDGE, PROMPTS, WEEK_ACTIONS } from '../../../_lib/premium/guide'

// Personal growth guide, assembled from the person's own scores
export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const r = await requirePremium(env.DB, String(params.id))
  if (r.error) return r.error
  const full = await loadResult(env.DB, r.row.id)
  const report = full!.report!
  const traits = JSON.parse(r.row.traits) as TraitScore[]
  const group = TYPE_BY_CODE[r.row.type].group

  const edges = traits.map((t, i) => ({
    label: DIMENSIONS[i].label,
    pole: DIMENSIONS[i].poles[t.winner].name,
    pct: t.pct,
    ...GROWTH_EDGE[t.key][t.winner],
  }))
  const sorted = [...report.extraTraits].sort((a, b) => b.score - a.score)

  return json({
    id: r.row.id,
    code: r.row.code,
    type: r.row.type,
    name: full!.name,
    strengths: report.strengths,
    weaknesses: report.weaknesses,
    edges,
    topTraits: sorted.slice(0, 3),
    lowTraits: sorted.slice(-3).reverse(),
    stress: report.stress,
    weeks: report.growth.slice(0, 4).map((goal, i) => ({ goal, actions: WEEK_ACTIONS[i] })),
    prompts: PROMPTS[group],
  })
}
