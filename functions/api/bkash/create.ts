import { bkashApiConfigured, fail, getSettings, json, newId, readJson, type Env } from '../../_lib/core'
import { createPayment } from '../../_lib/bkash'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const settings = await getSettings(env.DB)
  if (settings.bkash_api_enabled !== '1' || !bkashApiConfigured(env)) return fail('bKash স্বয়ংক্রিয় পেমেন্ট এখন চালু নেই।')

  const body = await readJson<{ resultId?: string }>(request)
  const resultId = String(body?.resultId || '').toLowerCase()
  const result = await env.DB.prepare(`SELECT premium FROM results WHERE id = ?`).bind(resultId).first<{ premium: number }>()
  if (!result) return fail('ফলাফল খুঁজে পাওয়া যায়নি।', 404)
  if (result.premium === 1) return fail('এই রিপোর্টটি ইতিমধ্যে আনলক করা আছে।')

  const amount = Number(settings.price) || 100
  const rowId = newId(12)
  const origin = new URL(request.url).origin
  const resp = await createPayment(env, {
    amount,
    invoice: `SW-${rowId}`,
    payer: resultId,
    callbackURL: `${origin}/api/bkash/callback?rid=${resultId}`,
  })
  if (!resp.bkashURL || !resp.paymentID) {
    console.error('bKash create failed', resp)
    return fail('bKash-এর সাথে সংযোগ করা যায়নি। ম্যানুয়াল পদ্ধতিতে পেমেন্ট করুন।', 502)
  }
  await env.DB.prepare(
    `INSERT INTO payments (id, result_id, method, gateway, amount, gateway_payment_id, status, created_at)
     VALUES (?, ?, 'bkash', 'bkash_api', ?, ?, 'initiated', ?)`,
  )
    .bind(rowId, resultId, amount, resp.paymentID, Date.now())
    .run()

  return json({ url: resp.bkashURL })
}
