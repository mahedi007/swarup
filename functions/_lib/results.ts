import type { ResultPayload } from '../../shared/report'
import type { TraitScore } from '../../shared/scoring'
import { getContent } from './core'
import { extraTraitsWithAverages } from './extra'
import { buildReport } from './premium'

interface Row {
  id: string
  type: string
  identity: 'A' | 'T'
  code: string
  traits: string
  answers: string
  extra: string | null
  name: string | null
  premium: number
  created_at: number
}

export async function loadResult(db: D1Database, id: string): Promise<ResultPayload | null> {
  const row = await db
    .prepare(`SELECT id, type, identity, code, traits, answers, extra, name, premium, created_at FROM results WHERE id = ?`)
    .bind(id)
    .first<Row>()
  if (!row) return null
  const traits = JSON.parse(row.traits) as TraitScore[]
  const pay = await db
    .prepare(
      `SELECT status, method, trx_id, note FROM payments WHERE result_id = ? AND status IN ('pending','approved','rejected')
       ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(id)
    .first<{ status: 'pending' | 'approved' | 'rejected'; method: string; trx_id: string; note: string | null }>()
  const premium = row.premium === 1
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    identity: row.identity,
    traits,
    name: row.name,
    createdAt: row.created_at,
    premium,
    payment: pay ? { status: pay.status, method: pay.method, trxId: pay.trx_id, note: pay.note } : null,
    report: premium ? await premiumReport(db, row, traits) : null,
  }
}

async function premiumReport(db: D1Database, row: Row, traits: TraitScore[]) {
  const { type, identity } = row
  const c = await getContent(db, [`type:${type}`, `premium:${type}`, 'traittext', 'dimensions', 'strategies'])
  return buildReport(type, identity, traits, {
    type: c[`type:${type}`],
    premium: c[`premium:${type}`],
    traittext: c.traittext,
    dimensions: c.dimensions as Record<string, unknown> | undefined,
    strategies: c.strategies as Record<string, unknown> | undefined,
  }, await extraTraitsWithAverages(db, row))
}
