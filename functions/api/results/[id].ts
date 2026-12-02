import { fail, json, type Env } from '../../_lib/core'
import { loadResult } from '../../_lib/results'

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id || '').toLowerCase()
  if (!/^[a-z0-9]{6,16}$/.test(id)) return fail('ফলাফল খুঁজে পাওয়া যায়নি।', 404)
  const result = await loadResult(env.DB, id)
  if (!result) return fail('ফলাফল খুঁজে পাওয়া যায়নি।', 404)
  return json(result)
}
