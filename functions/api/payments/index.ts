import { fail, getSettings, json, newId, normalizeDigits, readJson, type Env } from '../../_lib/core'

const METHODS = ['bkash', 'nagad', 'rocket']

// Manual payment: user sends money, then submits sender number + TrxID for admin review.
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<Record<string, unknown>>(request)
  if (!body) return fail('অনুরোধটি সঠিক নয়।')

  const resultId = String(body.resultId || '').toLowerCase()
  const method = String(body.method || '')
  const sender = normalizeDigits(String(body.sender || ''))
  const trxId = normalizeDigits(String(body.trxId || '')).toUpperCase()

  const settings = await getSettings(env.DB)
  const viaSupportKori = method === 'supportkori'
  let senderValue = sender
  let trxValue = trxId
  if (viaSupportKori) {
    // SupportKori shows the supporter's name, not a wallet number or TrxID
    if (settings.supportkori_enabled !== '1' || !settings.supportkori_url) return fail('এই পেমেন্ট মাধ্যমটি এখন চালু নেই।')
    senderValue = String(body.sender || '').replace(/\s+/g, ' ').trim().slice(0, 60)
    if (senderValue.length < 2) return fail('SupportKori-তে যে নামে সাপোর্ট দিয়েছেন, সেই নামটি লিখুন।')
    trxValue = `SK-${resultId.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`
  } else {
    if (!METHODS.includes(method)) return fail('পেমেন্ট মাধ্যম বেছে নিন।')
    if (!/^01[3-9]\d{8}$/.test(sender)) return fail('যে নম্বর থেকে টাকা পাঠিয়েছেন, সেটি ১১ সংখ্যায় লিখুন (যেমন ০১৭১২৩৪৫৬৭৮)।')
    if (!/^[A-Z0-9]{6,20}$/.test(trxId)) return fail('ট্রানজেকশন আইডি ঠিক মেলেনি। মেসেজে যে TrxID এসেছে, হুবহু সেটাই লিখুন।')
    if (settings[`${method}_enabled`] !== '1') return fail('এই পেমেন্ট মাধ্যমটি এখন চালু নেই।')
  }

  const result = await env.DB.prepare(`SELECT premium FROM results WHERE id = ?`).bind(resultId).first<{ premium: number }>()
  if (!result) return fail('ফলাফল খুঁজে পাওয়া যায়নি।', 404)
  if (result.premium === 1) return fail('এই রিপোর্টটি ইতিমধ্যে আনলক করা আছে।')

  const pending = await env.DB.prepare(`SELECT id FROM payments WHERE result_id = ? AND status = 'pending'`).bind(resultId).first()
  if (pending) return fail('আপনার আগের পেমেন্টটি যাচাই হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।')

  const used = await env.DB.prepare(`SELECT id FROM payments WHERE trx_id = ?`).bind(trxValue).first()
  if (used) return fail('এই ট্রানজেকশন আইডি দিয়ে আগেই একটি রিপোর্ট খোলা হয়েছে।')

  const amount = Number(settings.price) || 100
  await env.DB.prepare(
    `INSERT INTO payments (id, result_id, method, gateway, amount, sender, trx_id, status, created_at)
     VALUES (?, ?, ?, 'manual', ?, ?, ?, 'pending', ?)`,
  )
    .bind(newId(12), resultId, method, amount, senderValue, trxValue, Date.now())
    .run()

  return json({ ok: true, status: 'pending' })
}
