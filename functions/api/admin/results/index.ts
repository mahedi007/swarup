import { json, type Env } from '../../../_lib/core'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const q = (url.searchParams.get('q') || '').trim()
  const filter = url.searchParams.get('filter') || 'all'
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
  const limit = 25

  const where: string[] = ['1=1']
  const args: unknown[] = []
  if (filter === 'premium') where.push('premium = 1')
  if (filter === 'free') where.push('premium = 0')
  if (q) {
    where.push('(id LIKE ? OR name LIKE ? OR email LIKE ? OR code LIKE ?)')
    args.push(`%${q.toLowerCase()}%`, `%${q}%`, `%${q}%`, `%${q.toUpperCase()}%`)
  }
  const { results } = await env.DB.prepare(
    `SELECT id, code, type, name, email, gender, age, premium, created_at, unlocked_at FROM results
     WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
  )
    .bind(...args, limit + 1, (page - 1) * limit)
    .all()
  return json({ items: results.slice(0, limit), hasMore: results.length > limit, page })
}
