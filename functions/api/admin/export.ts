import type { Env } from '../../_lib/core'

function csv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return ''
  const cols = Object.keys(rows[0])
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const what = new URL(request.url).searchParams.get('what') === 'results' ? 'results' : 'payments'
  const sql =
    what === 'results'
      ? `SELECT id, code, name, email, gender, age, premium, datetime(created_at/1000,'unixepoch','+6 hours') AS created_bd FROM results ORDER BY created_at DESC`
      : `SELECT id, result_id, method, gateway, amount, sender, trx_id, status, note, datetime(created_at/1000,'unixepoch','+6 hours') AS created_bd FROM payments WHERE status != 'initiated' ORDER BY created_at DESC`
  const { results } = await env.DB.prepare(sql).all<Record<string, unknown>>()
  return new Response('﻿' + csv(results), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${what}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  })
}
