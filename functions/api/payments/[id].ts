import { clean, fail, json, readJson, unlockResult, type Env } from '../../../_lib/core'

// Approve or reject a manual payment
export const onRequestPost: PagesFunction<Env> = async ({ params, request, env }) => {
  const body = await readJson<{ action?: string; note?: string }>(request)
  const action = body?.action
  if (action !== 'approve' && action !== 'reject') return fail('অজানা অ্যাকশন।')

  const p = await env.DB.prepare(`SELECT id, result_id, status FROM payments WHERE id = ?`)
    .bind(String(params.id))
    .first<{ id: string; result_id: string; status: string }>()
  if (!p) return fail('পেমেন্ট পাওয়া যায়নি।', 404)

  const note = clean(body?.note, 200)
  if (action === 'approve') {
    await env.DB.prepare(`UPDATE payments SET status='approved', note=?, reviewed_at=? WHERE id=?`)
      .bind(note, Date.now(), p.id)
      .run()
    await unlockResult(env.DB, p.result_id)
  } else {
    await env.DB.prepare(`UPDATE payments SET status='rejected', note=?, reviewed_at=? WHERE id=?`)
      .bind(note || 'পেমেন্ট যাচাই করা যায়নি', Date.now(), p.id)
      .run()
    // if this was the only approved payment, lock again
    if (p.status === 'approved') {
      const other = await env.DB.prepare(`SELECT id FROM payments WHERE result_id=? AND status='approved'`).bind(p.result_id).first()
      if (!other) await env.DB.prepare(`UPDATE results SET premium=0 WHERE id=?`).bind(p.result_id).run()
    }
  }
  return json({ ok: true })
}
