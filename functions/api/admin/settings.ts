import { bkashApiConfigured, DEFAULT_SETTINGS, fail, getSettings, json, readJson, type Env } from '../../_lib/core'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  return json({
    settings: await getSettings(env.DB),
    bkashApiConfigured: bkashApiConfigured(env),
    bkashMode: env.BKASH_MODE || 'sandbox',
    mentorProvider: env.GEMINI_API_KEY ? 'gemini' : env.AI ? 'workers' : null,
  })
}

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<Record<string, unknown>>(request)
  if (!body) return fail('অনুরোধটি সঠিক নয়।')
  const stmts: D1PreparedStatement[] = []
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!(key in body)) continue
    let v = String(body[key] ?? '').trim().slice(0, 500)
    if (key === 'price') {
      const n = Math.round(Number(v))
      if (!Number.isFinite(n) || n < 1 || n > 100000) return fail('মূল্য ১ থেকে ১,০০,০০০ টাকার মধ্যে হতে হবে।')
      v = String(n)
    }
    if (key === 'mentor_daily_limit') {
      const n = Math.round(Number(v))
      if (!Number.isFinite(n) || n < 1 || n > 200) return fail('দৈনিক প্রশ্নের সীমা ১ থেকে ২০০-এর মধ্যে দিন।')
      v = String(n)
    }
    if (key.endsWith('_enabled')) v = v === '1' || v === 'true' ? '1' : '0'
    if (key.endsWith('_type') && !['personal', 'agent', 'merchant'].includes(v)) v = 'personal'
    stmts.push(
      env.DB.prepare(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`).bind(key, v),
    )
  }
  if (stmts.length) await env.DB.batch(stmts)
  return json({ ok: true, settings: await getSettings(env.DB) })
}
