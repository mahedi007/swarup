import { unlockResult, type Env } from '../../_lib/core'
import { executePayment, queryPayment, type ExecResp } from '../../_lib/bkash'

// bKash redirects the customer here after they finish (or cancel) on the bKash page.
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const rid = (url.searchParams.get('rid') || '').toLowerCase()
  const paymentID = url.searchParams.get('paymentID') || ''
  const status = url.searchParams.get('status') || ''
  const back = (s: string) => Response.redirect(`${url.origin}/result/${rid}?payment=${s}`, 302)

  const row = await env.DB.prepare(
    `SELECT id, status FROM payments WHERE gateway_payment_id = ? AND result_id = ? AND gateway = 'bkash_api'`,
  )
    .bind(paymentID, rid)
    .first<{ id: string; status: string }>()
  if (!row) return back('failed')
  if (row.status === 'approved') return back('success')

  if (status !== 'success') {
    await env.DB.prepare(`UPDATE payments SET status = ?, reviewed_at = ? WHERE id = ?`)
      .bind(status === 'cancel' ? 'cancelled' : 'failed', Date.now(), row.id)
      .run()
    return back(status === 'cancel' ? 'cancel' : 'failed')
  }

  let exec: ExecResp
  try {
    exec = await executePayment(env, paymentID)
    if (!exec.transactionStatus) exec = await queryPayment(env, paymentID)
  } catch (e) {
    console.error(e)
    return back('failed')
  }

  if (exec.transactionStatus === 'Completed' && exec.trxID) {
    await env.DB.prepare(
      `UPDATE payments SET status = 'approved', trx_id = ?, sender = ?, reviewed_at = ?, note = 'bKash API' WHERE id = ?`,
    )
      .bind(exec.trxID, exec.customerMsisdn || null, Date.now(), row.id)
      .run()
    await unlockResult(env.DB, rid)
    return back('success')
  }

  await env.DB.prepare(`UPDATE payments SET status = 'failed', note = ?, reviewed_at = ? WHERE id = ?`)
    .bind(exec.statusMessage || 'execute failed', Date.now(), row.id)
    .run()
  return back('failed')
}
