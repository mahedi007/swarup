import { json, type Env } from '../../../_lib/core'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const status = url.searchParams.get('status') || 'all'
  const type = (url.searchParams.get('type') || '').toUpperCase()
  const page = Math.max(0, Number(url.searchParams.get('page')) || 0)
  const where: string[] = []
  const args: unknown[] = []
  if (['approved', 'pending', 'hidden'].includes(status)) {
    where.push('status = ?')
    args.push(status)
  }
  if (/^[EI][NS][TF][JP]$/.test(type)) {
    where.push('type = ?')
    args.push(type)
  }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const [list, total, pending] = await Promise.all([
    env.DB.prepare(`SELECT id, type, result_id, name, body, rating, status, reply, created_at FROM comments ${w} ORDER BY created_at DESC LIMIT 30 OFFSET ?`)
      .bind(...args, page * 30)
      .all(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM comments ${w}`).bind(...args).first<{ n: number }>(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM comments WHERE status = 'pending'`).first<{ n: number }>(),
  ])
  return json({ items: list.results ?? [], total: total?.n ?? 0, pending: pending?.n ?? 0 })
}
