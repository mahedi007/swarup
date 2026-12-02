import { json, type Env } from '../../../_lib/core'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const status = url.searchParams.get('status') || 'pending'
  const q = (url.searchParams.get('q') || '').trim()
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
  const limit = 25

  const where: string[] = []
  const args: unknown[] = []
  if (status !== 'all') {
    where.push('p.status = ?')
    args.push(status)
  } else {
    where.push(`p.status != 'initiated'`)
  }
  if (q) {
    where.push('(p.trx_id LIKE ? OR p.sender LIKE ? OR p.result_id LIKE ?)')
    args.push(`%${q.toUpperCase()}%`, `%${q}%`, `%${q.toLowerCase()}%`)
  }
  const sql = `SELECT p.*, r.code, r.name, r.email FROM payments p LEFT JOIN results r ON r.id = p.result_id
               WHERE ${where.join(' AND ')} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`
  const { results } = await env.DB.prepare(sql).bind(...args, limit + 1, (page - 1) * limit).all()
  return json({ items: results.slice(0, limit), hasMore: results.length > limit, page })
}
