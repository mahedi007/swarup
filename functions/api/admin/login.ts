import { fail, json, readJson, safeEqual, signToken, type Env } from '../../_lib/core'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.ADMIN_PASSWORD) return fail('ADMIN_PASSWORD এনভায়রনমেন্ট ভেরিয়েবল সেট করা হয়নি।', 500)
  const body = await readJson<{ password?: string }>(request)
  const pw = String(body?.password || '')
  // small delay slows down password guessing
  await new Promise((r) => setTimeout(r, 400))
  if (!safeEqual(pw, env.ADMIN_PASSWORD)) {
    return fail('পাসওয়ার্ড সঠিক নয়।', 401)
  }
  return json({ token: await signToken(env, 24) })
}
