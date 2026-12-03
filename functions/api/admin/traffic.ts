import { json, type Env } from '../../_lib/core'
import { DAY, dayIndex, OFFSET, ONLINE_MS } from '../../_lib/track'

const DEVICES = ['mobile', 'tablet', 'desktop'] as const

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const range = Math.min(90, Math.max(1, Number(new URL(request.url).searchParams.get('days')) || 7))
  const now = Date.now()
  const today = dayIndex(now)
  const from = today - range + 1
  const db = env.DB

  const [online, onlinePages, totals, uniques, daily, pages] = await db.batch([
    db.prepare(`SELECT device, COUNT(*) AS n FROM presence WHERE seen > ? GROUP BY device`).bind(now - ONLINE_MS),
    db.prepare(`SELECT path, COUNT(*) AS n FROM presence WHERE seen > ? GROUP BY path ORDER BY n DESC LIMIT 10`).bind(now - ONLINE_MS),
    db.prepare(`SELECT device, SUM(views) AS n FROM pageviews WHERE day >= ? GROUP BY device`).bind(from),
    db.prepare(`SELECT device, COUNT(*) AS n FROM visitors WHERE day >= ? GROUP BY device`).bind(from),
    db.prepare(`SELECT day, device, SUM(views) AS n FROM pageviews WHERE day >= ? GROUP BY day, device`).bind(from),
    db.prepare(
      `SELECT path,
        SUM(views) AS total,
        SUM(CASE WHEN device='mobile' THEN views ELSE 0 END) AS mobile,
        SUM(CASE WHEN device='tablet' THEN views ELSE 0 END) AS tablet,
        SUM(CASE WHEN device='desktop' THEN views ELSE 0 END) AS desktop
       FROM pageviews WHERE day >= ? GROUP BY path ORDER BY total DESC LIMIT 40`,
    ).bind(from),
  ])

  const byDevice = (rows: unknown[]) => {
    const out = { mobile: 0, tablet: 0, desktop: 0 }
    for (const r of rows as { device: keyof typeof out; n: number }[]) if (r.device in out) out[r.device] = r.n || 0
    return out
  }
  const dmap = new Map<string, number>()
  for (const r of daily.results as { day: number; device: string; n: number }[]) dmap.set(`${r.day}:${r.device}`, r.n)
  const days = Array.from({ length: range }, (_, i) => {
    const d = from + i
    const row: Record<string, number> = { day: d * DAY - OFFSET }
    for (const dev of DEVICES) row[dev] = dmap.get(`${d}:${dev}`) || 0
    return row
  })

  return json({
    range,
    online: byDevice(online.results),
    onlinePages: onlinePages.results,
    views: byDevice(totals.results),
    visitors: byDevice(uniques.results),
    days,
    pages: pages.results,
  })
}
