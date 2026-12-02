import type { ResultPayload } from '../../shared/report'
import type { TraitScore } from '../../shared/scoring'
import { buildReport } from './premium'

interface Row {
  id: string
  type: string
  identity: 'A' | 'T'
  code: string
  traits: string
  name: string | null
  premium: number
  created_at: number
}

export async function loadResult(db: D1Database, id: string): Promise<ResultPayload | null> {
  const row = await db
    .prepare(`SELECT id, type, identity, code, traits, name, premium, created_at FROM results WHERE id = ?`)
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
    report: premium ? buildReport(row.type, row.identity, traits) : null,
  }
}
