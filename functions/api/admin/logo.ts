import { fail, getContent, json, putContent, readJson, type Env } from '../../_lib/core'

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<{ dataUrl?: string }>(request)
  const dataUrl = String(body?.dataUrl || '')
  if (!/^data:image\/(svg\+xml|png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) return fail('SVG, PNG, JPG বা WEBP ছবি দিন।')
  if (dataUrl.length > 420_000) return fail('লোগো ৩০০KB-এর চেয়ে ছোট হতে হবে।')
  await putContent(env.DB, 'logo', dataUrl)
  const site = ((await getContent(env.DB, ['site'])).site as Record<string, unknown>) || {}
  await putContent(env.DB, 'site', { ...site, logoVersion: Date.now() })
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ env }) => {
  await env.DB.prepare(`DELETE FROM content WHERE key = 'logo'`).run()
  const site = ((await getContent(env.DB, ['site'])).site as Record<string, unknown>) || {}
  await putContent(env.DB, 'site', { ...site, logoVersion: null })
  return json({ ok: true })
}
