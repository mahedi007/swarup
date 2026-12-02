import { fail, verifyToken, type Env } from '../../_lib/core'

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const path = new URL(ctx.request.url).pathname
  if (path.endsWith('/admin/login')) return ctx.next()
  if (!ctx.env.ADMIN_PASSWORD) return fail('ADMIN_PASSWORD সেট করা হয়নি।', 500)
  const auth = ctx.request.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : new URL(ctx.request.url).searchParams.get('token')
  if (!(await verifyToken(ctx.env, token))) return fail('লগইন প্রয়োজন।', 401)
  return ctx.next()
}
