import { ensureSchema, fail, type Env } from '../_lib/core'

export const onRequest: PagesFunction<Env> = async (ctx) => {
  if (!ctx.env.DB) {
    return fail('ডেটাবেস সংযুক্ত নেই। Cloudflare Pages → Settings → Bindings-এ "DB" নামে একটি D1 ডেটাবেস যুক্ত করুন।', 500)
  }
  try {
    await ensureSchema(ctx.env.DB)
    return await ctx.next()
  } catch (e) {
    console.error(e)
    return fail('সার্ভারে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।', 500)
  }
}
