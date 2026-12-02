import { CONTENT_KEY } from '../../../shared/merge'
import { fail, getContent, json, putContent, readJson, type Env } from '../../_lib/core'
import { ALL_PREMIUM } from '../../_lib/premium'
import { TRAIT_TEXT } from '../../_lib/premium/traits'

// Admin: read every override plus the server-only defaults the editor needs
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  return json({ values: await getContent(env.DB), premiumDefaults: ALL_PREMIUM, traitDefaults: TRAIT_TEXT })
}

// Admin: save ({ key, value }) or reset ({ key, value: null }) one content block
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<{ key?: string; value?: unknown }>(request)
  const key = String(body?.key || '')
  if (!CONTENT_KEY.test(key)) return fail('অজানা কনটেন্ট কী।')
  if (body?.value === null) {
    if (key === 'site') {
      // keep the logo when resetting brand text
      const cur = (await getContent(env.DB, ['site'])).site as Record<string, unknown> | undefined
      if (cur?.logoVersion) {
        await putContent(env.DB, 'site', { logoVersion: cur.logoVersion })
        return json({ ok: true })
      }
    }
    await env.DB.prepare(`DELETE FROM content WHERE key = ?`).bind(key).run()
    return json({ ok: true })
  }
  if (typeof body?.value !== 'object') return fail('মান সঠিক নয়।')
  let value = body.value as Record<string, unknown>
  const size = JSON.stringify(value).length
  if (size > 400_000) return fail('কনটেন্ট অনেক বড়।')
  if (key === 'site') {
    const cur = (await getContent(env.DB, ['site'])).site as Record<string, unknown> | undefined
    value = { ...value, logoVersion: cur?.logoVersion ?? null }
  }
  await putContent(env.DB, key, value)
  return json({ ok: true })
}
