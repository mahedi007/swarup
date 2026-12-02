import { getContent, json, type Env } from '../_lib/core'

// Public: every admin edit except premium report text (which stays server-side)
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const all = await getContent(env.DB)
  const out: Record<string, unknown> = { types: {} as Record<string, unknown> }
  for (const [k, v] of Object.entries(all)) {
    if (k.startsWith('premium:') || k === 'traittext') continue
    if (k.startsWith('type:')) (out.types as Record<string, unknown>)[k.slice(5)] = v
    else out[k] = v
  }
  return json(out, 200, { 'cache-control': 'no-cache' })
}
