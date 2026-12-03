import { TYPE_BY_CODE } from '../../../shared/types'
import { clean, fail, getSettings, json, newId, readJson, type Env } from '../../_lib/core'

export interface CommentRow {
  id: string
  name: string
  body: string
  rating: number
  reply: string | null
  created_at: number
  result_id: string | null
}

const PAGE = 10

// List approved comments for a type, with the average rating
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const type = (url.searchParams.get('type') || '').toUpperCase()
  if (!TYPE_BY_CODE[type]) return fail('ধরনটি সঠিক নয়।')
  const page = Math.max(0, Math.min(500, Number(url.searchParams.get('page')) || 0))
  const settings = await getSettings(env.DB)
  const [list, agg] = await Promise.all([
    env.DB.prepare(
      `SELECT id, name, body, rating, reply, created_at, result_id FROM comments WHERE type = ? AND status = 'approved'
       ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    )
      .bind(type, PAGE + 1, page * PAGE)
      .all<CommentRow>(),
    env.DB.prepare(
      `SELECT COUNT(*) AS n, AVG(rating) AS avg,
        SUM(rating = 5) AS r5, SUM(rating = 4) AS r4, SUM(rating = 3) AS r3, SUM(rating = 2) AS r2, SUM(rating = 1) AS r1
       FROM comments WHERE type = ? AND status = 'approved'`,
    )
      .bind(type)
      .first<{ n: number; avg: number | null; r5: number; r4: number; r3: number; r2: number; r1: number }>(),
  ])
  const rows = list.results ?? []
  return json({
    enabled: settings.comments_enabled === '1',
    moderated: settings.comments_moderation === '1',
    items: rows.slice(0, PAGE).map((r) => ({
      id: r.id,
      name: r.name,
      body: r.body,
      rating: r.rating,
      reply: r.reply,
      createdAt: r.created_at,
      verified: !!r.result_id,
    })),
    more: rows.length > PAGE,
    count: agg?.n ?? 0,
    average: agg?.avg ? Math.round(agg.avg * 10) / 10 : 0,
    breakdown: [agg?.r5 ?? 0, agg?.r4 ?? 0, agg?.r3 ?? 0, agg?.r2 ?? 0, agg?.r1 ?? 0],
  })
}

async function hashIp(ip: string, salt: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${ip}`))
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Post a new comment
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const settings = await getSettings(env.DB)
  if (settings.comments_enabled !== '1') return fail('মন্তব্য এই মুহূর্তে বন্ধ আছে।', 403)
  const b = await readJson<Record<string, unknown>>(request)
  if (!b) return fail('অনুরোধটি সঠিক নয়।')
  if (b.website) return json({ ok: true, status: 'approved' }) // honeypot: pretend success
  const type = String(b.type || '').toUpperCase()
  if (!TYPE_BY_CODE[type]) return fail('ধরনটি সঠিক নয়।')
  const name = clean(b.name, 40)
  const body = String(b.body ?? '').replace(/\s+\n/g, '\n').trim().slice(0, 1200)
  const rating = Math.round(Number(b.rating))
  if (!name || name.length < 2) return fail('আপনার নাম লিখুন।')
  if (body.length < 10) return fail('মন্তব্যটি অন্তত ১০ অক্ষরের হতে হবে।')
  if (!(rating >= 1 && rating <= 5)) return fail('১ থেকে ৫ তারার মধ্যে একটি রেটিং দিন।')
  if ((body.match(/https?:\/\//g) || []).length > 1) return fail('মন্তব্যে একাধিক লিংক দেওয়া যাবে না।')

  let resultId: string | null = String(b.resultId || '').toLowerCase()
  if (resultId) {
    const r = await env.DB.prepare(`SELECT type FROM results WHERE id = ?`).bind(resultId).first<{ type: string }>()
    if (!r || r.type !== type) resultId = null
  } else resultId = null

  const ip = request.headers.get('CF-Connecting-IP') || 'local'
  const ipHash = await hashIp(ip, env.SESSION_SECRET || env.ADMIN_PASSWORD || 'swarup')
  const since = Date.now() - 10 * 60 * 1000
  const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM comments WHERE ip_hash = ? AND created_at > ?`)
    .bind(ipHash, since)
    .first<{ n: number }>()
  if ((recent?.n ?? 0) >= 3) return fail('অল্প সময়ে অনেক মন্তব্য হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।', 429)

  const status = settings.comments_moderation === '1' ? 'pending' : 'approved'
  await env.DB.prepare(
    `INSERT INTO comments (id, type, result_id, name, body, rating, status, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(newId(12), type, resultId, name, body, rating, status, ipHash, Date.now())
    .run()
  return json({ ok: true, status })
}
