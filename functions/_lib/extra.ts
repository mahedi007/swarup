import { DIMENSIONS } from '../../shared/dimensions'
import { EXTRA_TRAITS, scoreExtraTraits, traitBand } from '../../shared/extraTraits'
import { QUESTIONS } from '../../shared/questions'
import type { Answers } from '../../shared/scoring'
import type { ReportExtraTrait } from '../../shared/report'

/** what a "typical" member of a type would answer: +2 toward their letters, −2 away */
function typicalScores(type: string): Record<string, number> {
  const answers: Answers = {}
  for (const q of QUESTIONS) {
    const di = DIMENSIONS.findIndex((d) => d.key === q.dim)
    if (di === 4) {
      answers[q.id] = 0
      continue
    }
    const letter = DIMENSIONS[di].poles[q.pole].letter
    answers[q.id] = type[di] === letter ? 2 : -2
  }
  return scoreExtraTraits(answers)
}

/** the person's 12 extra trait scores, each with the average of everyone of the same type */
export async function extraTraitsWithAverages(
  db: D1Database,
  row: { id: string; type: string; answers: string; extra: string | null },
): Promise<ReportExtraTrait[]> {
  let scores: Record<string, number>
  if (row.extra) {
    scores = JSON.parse(row.extra)
  } else {
    scores = scoreExtraTraits(JSON.parse(row.answers))
    await db.prepare(`UPDATE results SET extra = ? WHERE id = ?`).bind(JSON.stringify(scores), row.id).run()
  }
  const cols = EXTRA_TRAITS.map((t) => `AVG(json_extract(extra, '$.${t.key}')) AS ${t.key}`).join(', ')
  const agg = await db
    .prepare(`SELECT COUNT(*) AS n, ${cols} FROM results WHERE type = ? AND extra IS NOT NULL`)
    .bind(row.type)
    .first<Record<string, number | null>>()
  const n = Number(agg?.n || 0)
  const typical = typicalScores(row.type)
  // blend real averages with the model's expectation until there is enough data
  const weight = Math.min(n, 30) / 30
  return EXTRA_TRAITS.map((t) => {
    const real = agg?.[t.key]
    const avg = real == null ? typical[t.key] : weight * Number(real) + (1 - weight) * typical[t.key]
    const score = scores[t.key] ?? 50
    const band = traitBand(score)
    return { key: t.key, name: t.name, about: t.about, score, typeAvg: Math.round(avg), band, text: t[band] }
  })
}
