import { fail, json, putContent, readJson, type Env } from '../../../_lib/core'

const METHODS = ['bkash', 'nagad', 'rocket']

export const onRequestPut: PagesFunction<Env> = async ({ params, request, env }) => {
  const method = String(params.method)
  if (!METHODS.includes(method)) return fail('মাধ্যমটি সঠিক নয়।')
  const body = await readJson<{ dataUrl?: string }>(request)
  const dataUrl = String(body?.dataUrl || '')
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) return fail('PNG, JPG বা WEBP ছবি দিন।')
  if (dataUrl.length > 700_000) return fail('QR ছবিটি ৫০০KB-এর চেয়ে ছোট হতে হবে।')
  await putContent(env.DB, `qr:${method}`, { dataUrl, v: Date.now() })
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  await env.DB.prepare(`DELETE FROM content WHERE key = ?`).bind(`qr:${String(params.method)}`).run()
  return json({ ok: true })
}
