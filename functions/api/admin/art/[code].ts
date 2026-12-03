import { TYPE_BY_CODE } from '../../../../shared/types'
import { fail, json, putContent, readJson, type Env } from '../../../_lib/core'

// Admin: upload or remove an illustration that replaces the drawn character for one type
export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const code = String(params.code).toUpperCase()
  if (!TYPE_BY_CODE[code]) return fail('ধরনটি সঠিক নয়।')
  const body = await readJson<{ dataUrl?: string }>(request)
  const dataUrl = String(body?.dataUrl || '')
  if (!/^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) return fail('SVG, PNG, JPG বা WEBP ছবি দিন।')
  if (dataUrl.length > 900_000) return fail('ছবিটি ৬৫০KB-এর চেয়ে ছোট হতে হবে।')
  await putContent(env.DB, `art:${code}`, { dataUrl, v: Date.now() })
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  await env.DB.prepare(`DELETE FROM content WHERE key = ?`).bind(`art:${String(params.code).toUpperCase()}`).run()
  return json({ ok: true })
}
