import { fail, json, readJson, type Env } from '../../../_lib/core'

// Grant or revoke premium manually
export const onRequestPost: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await readJson<{ premium?: boolean }>(request)
  if (typeof body?.premium !== 'boolean') return fail('premium মান দিন।')
  const res = await env.DB.prepare(`UPDATE results SET premium = ?, unlocked_at = ? WHERE id = ?`)
    .bind(body.premium ? 1 : 0, body.premium ? Date.now() : null, String(params.id))
    .run()
  if (!res.meta.changes) return fail('ফলাফল পাওয়া যায়নি।', 404)
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id)
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM payments WHERE result_id = ?`).bind(id),
    env.DB.prepare(`DELETE FROM results WHERE id = ?`).bind(id),
  ])
  return json({ ok: true })
}
