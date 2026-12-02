import { json, type Env } from '../../_lib/core'

const DAY = 86400_000
const OFFSET = 6 * 3600_000 // Asia/Dhaka

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const db = env.DB
  const now = Date.now()
  const todayIdx = Math.floor((now + OFFSET) / DAY)
  const todayStart = todayIdx * DAY - OFFSET
  const since = todayStart - 13 * DAY

  const [totals, pay, types, daily, dailyRev] = await db.batch([
    db.prepare(
      `SELECT COUNT(*) AS results, SUM(premium) AS premium, SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS today FROM results`,
    ).bind(todayStart),
    db.prepare(
      `SELECT SUM(CASE WHEN status='approved' THEN amount ELSE 0 END) AS revenue,
              SUM(CASE WHEN status='approved' AND reviewed_at >= ? THEN amount ELSE 0 END) AS revenueToday,
              SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending,
              SUM(CASE WHEN status='approved' THEN 1 ELSE 0 END) AS approved
       FROM payments`,
    ).bind(todayStart),
    db.prepare(`SELECT type, COUNT(*) AS n FROM results GROUP BY type ORDER BY n DESC`),
    db.prepare(
      `SELECT CAST((created_at + ?) / ? AS INTEGER) AS d, COUNT(*) AS n FROM results WHERE created_at >= ? GROUP BY d`,
    ).bind(OFFSET, DAY, since),
    db.prepare(
      `SELECT CAST((reviewed_at + ?) / ? AS INTEGER) AS d, SUM(amount) AS n FROM payments
       WHERE status='approved' AND reviewed_at >= ? GROUP BY d`,
    ).bind(OFFSET, DAY, since),
  ])

  const t = (totals.results[0] || {}) as Record<string, number | null>
  const p = (pay.results[0] || {}) as Record<string, number | null>
  const byDay = new Map((daily.results as { d: number; n: number }[]).map((r) => [r.d, r.n]))
  const revByDay = new Map((dailyRev.results as { d: number; n: number }[]).map((r) => [r.d, r.n]))
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = todayIdx - 13 + i
    return { day: d * DAY - OFFSET, tests: byDay.get(d) || 0, revenue: revByDay.get(d) || 0 }
  })

  return json({
    results: t.results || 0,
    today: t.today || 0,
    premium: t.premium || 0,
    revenue: p.revenue || 0,
    revenueToday: p.revenueToday || 0,
    pending: p.pending || 0,
    approved: p.approved || 0,
    types: types.results,
    days,
  })
}
