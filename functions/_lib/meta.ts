import { deepMerge } from '../../shared/merge'
import { SITE } from '../../shared/site'
import { TYPE_BY_CODE, type PType } from '../../shared/types'
import { ensureSchema, getContent, type Env } from './core'

class Attr {
  constructor(private attr: string, private value: string) {}
  element(el: Element) {
    el.setAttribute(this.attr, this.value)
  }
}
class Text {
  constructor(private value: string) {}
  element(el: Element) {
    el.setInnerContent(this.value)
  }
}

/** Serves index.html with title/description/og tags matching the admin brand settings. */
export async function htmlWithMeta(ctx: EventContext<Env, string, Record<string, unknown>>, typeCode?: string): Promise<Response> {
  const asset = await ctx.env.ASSETS.fetch(new URL('/', ctx.request.url))
  if (!ctx.env.DB) return asset
  try {
    await ensureSchema(ctx.env.DB)
    const keys = ['site', ...(typeCode ? [`type:${typeCode}`] : [])]
    const c = await getContent(ctx.env.DB, keys)
    const site = { name: SITE.name, tagline: SITE.tagline, description: SITE.description, ...((c.site as Record<string, string>) || {}) }
    let title = `${site.name} — ${site.tagline}`
    let desc = site.description
    if (typeCode && TYPE_BY_CODE[typeCode]) {
      const t = deepMerge(TYPE_BY_CODE[typeCode], c[`type:${typeCode}`]) as PType
      title = `${t.name} (${t.code}) — ${site.name}`
      desc = t.summary
    }
    return new HTMLRewriter()
      .on('title', new Text(title))
      .on('meta[name="description"]', new Attr('content', desc))
      .on('meta[property="og:title"]', new Attr('content', title))
      .on('meta[property="og:description"]', new Attr('content', desc))
      .transform(asset)
  } catch {
    return asset
  }
}
