import { DIMENSIONS } from '../../../../shared/dimensions'
import type { TraitScore } from '../../../../shared/scoring'
import { TYPE_BY_CODE } from '../../../../shared/types'
import { fail, json, readJson, requirePremium, type Env } from '../../../_lib/core'
import { ALL_PREMIUM } from '../../../_lib/premium'
import { CONTEXTS, DIM_REL } from '../../../_lib/premium/relations'

// How your personality meshes and clashes with another type, in a chosen relationship
export const onRequestPost: PagesFunction<Env> = async ({ params, request, env }) => {
  const r = await requirePremium(env.DB, String(params.id))
  if (r.error) return r.error
  const body = await readJson<{ context?: string; otherType?: string; otherResultId?: string }>(request)
  const context = CONTEXTS[String(body?.context)] ? String(body!.context) : 'partner'

  const mine = JSON.parse(r.row.traits) as TraitScore[]
  let theirs: { letter: string; pct0: number }[]
  let otherCode: string
  let exact = false

  if (body?.otherResultId) {
    const o = await env.DB.prepare(`SELECT code, traits FROM results WHERE id = ?`).bind(String(body.otherResultId).trim().toLowerCase()).first<{ code: string; traits: string }>()
    if (!o) return fail('এই কোডের কোনো ফলাফল পাওয়া যায়নি। কোডটি আবার দেখুন।', 404)
    theirs = JSON.parse(o.traits)
    otherCode = o.code
    exact = true
  } else {
    const t = String(body?.otherType || '').toUpperCase().slice(0, 4)
    if (!TYPE_BY_CODE[t]) return fail('একটি ধরন বেছে নিন।')
    // a typical member of that type: clear 70% lean on each scale, identity neutral
    theirs = DIMENSIONS.map((d, i) => {
      if (i === 4) return { letter: '', pct0: 50 }
      const p0 = d.poles[0].letter === t[i]
      return { letter: t[i], pct0: p0 ? 70 : 30 }
    })
    otherCode = t
  }

  const rows = DIMENSIONS.map((d, i) => {
    const a = mine[i]
    const b = theirs[i]
    const neutral = i === 4 && !exact
    const same = neutral ? true : (a.pct0 > 50) === (b.pct0 > 50)
    const similarity = 100 - Math.abs(a.pct0 - b.pct0)
    const rel = DIM_REL[d.key]
    return {
      key: d.key,
      label: d.label,
      me: d.poles[a.winner].name,
      them: neutral ? null : d.poles[b.pct0 > 50 ? 0 : 1].name,
      same,
      similarity,
      mesh: same ? rel.same.mesh : rel.diff.mesh,
      clash: same ? rel.same.clash : rel.diff.clash,
      tip: same ? null : rel.diff.tip,
    }
  })

  const core = rows.slice(0, 4)
  const avgSim = core.reduce((s, x) => s + x.similarity, 0) / core.length
  let score = Math.round(55 + avgSim * 0.4)
  if (ALL_PREMIUM[r.row.type]?.matches.natural.includes(otherCode.slice(0, 4))) score += 6
  score = Math.min(97, score)
  const band = score >= 85 ? 'সহজ ও স্বাভাবিক মিল' : score >= 72 ? 'ভালো মিল, কিছু জায়গায় যত্ন লাগবে' : 'ভিন্নতা বেশি, তবে একে অপরের কাছ থেকে শেখার সুযোগও বেশি'
  const ctx = CONTEXTS[context]

  return json({
    context,
    contextName: ctx.name,
    intro: ctx.intro,
    me: r.row.code,
    other: otherCode,
    exact,
    score,
    band,
    rows,
    tips: [...rows.filter((x) => x.tip).map((x) => x.tip as string), ...ctx.tips],
  })
}
