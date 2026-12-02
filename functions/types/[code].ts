import type { Env } from '../_lib/core'
import { htmlWithMeta } from '../_lib/meta'

export const onRequestGet: PagesFunction<Env> = (ctx) => htmlWithMeta(ctx, String(ctx.params.code || '').toUpperCase())
