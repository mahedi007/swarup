import { getSettings, json, readJson, type Env } from '../_lib/core'
import { dayIndex, deviceOf, isBot, normalizePath, ONLINE_MS } from '../_lib/track'

// Called by the page on every navigation (kind=view) and every minute while the tab is visible (kind=ping).
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const ua = request.headers.get('user-agent') || ''
  const b = await readJson<{ path?: string; vid?: string; kind?: string; w?: number }>(request)
  const path = normalizePath(String(b?.path || ''))
  const vid = String(b?.vid || '')
  if (!b || !path || isBot(ua) || !/^[a-z0-9]{8,32}$/.test(vid)) return json({ ok: true })
  const device = deviceOf(ua, Number(b.w) || undefined)
  const now = Date.now()
  const day = dayIndex(now)
  const db = env.DB

  const stmts: D1PreparedStatement[] = [
    db.prepare(
      `INSERT INTO presence (vid, path, device, seen) VALUES (?, ?, ?, ?)
       ON CONFLICT(vid) DO UPDATE SET path = excluded.path, device = excluded.device, seen = excluded.seen`,
    ).bind(vid, path, device, now),
  ]
  if (b.kind !== 'ping') {
    stmts.push(
      db.prepare(
        `INSERT INTO pageviews (day, path, device, views) VALUES (?, ?, ?, 1)
         ON CONFLICT(day, path, device) DO UPDATE SET views = views + 1`,
      ).bind(day, path, device),
      db.prepare(`INSERT OR IGNORE INTO visitors (day, vid, device) VALUES (?, ?, ?)`).bind(day, vid, device),
    )
  }
  // occasional clean-up of stale presence rows and visitor ids older than 90 days
  if (Math.random() < 0.02) {
    stmts.push(db.prepare(`DELETE FROM presence WHERE seen < ?`).bind(now - 3600_000))
    stmts.push(db.prepare(`DELETE FROM visitors WHERE day < ?`).bind(day - 90))
  }
  await db.batch(stmts)

  const settings = await getSettings(db)
  if (settings.live_counter_enabled !== '1') return json({ ok: true })
  const live = await db.prepare(`SELECT COUNT(*) AS n FROM presence WHERE path = ? AND seen > ?`).bind(path, now - ONLINE_MS).first<{ n: number }>()
  return json({ ok: true, live: live?.n ?? 1 })
}
