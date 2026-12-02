import { json, type Env } from '../_lib/core'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const dayStart = startOfDhakaDay()
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS today FROM results`,
  )
    .bind(dayStart)
    .first<{ total: number; today: number | null }>()
  return json({ total: row?.total ?? 0, today: row?.today ?? 0 }, 200, { 'cache-control': 'public, max-age=60' })
}

function startOfDhakaDay(): number {
  const offset = 6 * 3600_000
  const now = Date.now() + offset
  return now - (now % 86400_000) - offset
}
