import { fail, json, readJson, type Env } from '../../../_lib/core'

export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  const id = String(params.id)
  const b = await readJson<{ status?: string; reply?: string | null }>(request)
  if (!b) return fail('অনুরোধটি সঠিক নয়।')
  if (b.status !== undefined) {
    if (!['approved', 'pending', 'hidden'].includes(b.status)) return fail('অবস্থাটি সঠিক নয়।')
    await env.DB.prepare(`UPDATE comments SET status = ? WHERE id = ?`).bind(b.status, id).run()
  }
  if (b.reply !== undefined) {
    const reply = String(b.reply ?? '').trim().slice(0, 1000) || null
    await env.DB.prepare(`UPDATE comments SET reply = ? WHERE id = ?`).bind(reply, id).run()
  }
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  await env.DB.prepare(`DELETE FROM comments WHERE id = ?`).bind(String(params.id)).run()
  return json({ ok: true })
}
