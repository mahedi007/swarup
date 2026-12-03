import { fail, json, readJson, requirePremium, type Env } from '../../../_lib/core'
import { MINI_TESTS, scoreMiniTest } from '../../../_lib/tools/tests'

// List the mini-tests (questions only) and any results already saved
export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const r = await requirePremium(env.DB, String(params.id))
  if (r.error) return r.error
  const { results } = await env.DB.prepare(`SELECT test_id, data FROM tool_results WHERE result_id = ?`).bind(r.row.id).all<{ test_id: string; data: string }>()
  const done = Object.fromEntries(results.map((x) => [x.test_id, JSON.parse(x.data)]))
  return json({
    tests: MINI_TESTS.map((t) => ({ id: t.id, title: t.title, about: t.about, kind: t.kind, items: t.items.map((i) => i.text) })),
    done,
  })
}

// Submit answers (0-4 each) for one mini-test
export const onRequestPost: PagesFunction<Env> = async ({ params, request, env }) => {
  const r = await requirePremium(env.DB, String(params.id))
  if (r.error) return r.error
  const body = await readJson<{ testId?: string; answers?: number[] }>(request)
  const test = MINI_TESTS.find((t) => t.id === body?.testId)
  if (!test) return fail('টেস্টটি খুঁজে পাওয়া যায়নি।', 404)
  const result = scoreMiniTest(test, Array.isArray(body?.answers) ? body!.answers : [])
  if (!result) return fail('সবগুলো প্রশ্নের উত্তর দিন।')
  await env.DB.prepare(
    `INSERT INTO tool_results (result_id, test_id, data, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(result_id, test_id) DO UPDATE SET data = excluded.data, created_at = excluded.created_at`,
  )
    .bind(r.row.id, test.id, JSON.stringify(result), Date.now())
    .run()
  return json(result)
}
