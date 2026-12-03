import { bkashApiConfigured, getSettings, json, type Env } from '../_lib/core'

// Public payment settings shown on the checkout page
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const s = await getSettings(env.DB)
  const { results } = await env.DB.prepare(`SELECT key, value FROM content WHERE key LIKE 'qr:%'`).all<{ key: string; value: string }>()
  const qr: Record<string, number> = {}
  for (const r of results) {
    try {
      qr[r.key.slice(3)] = (JSON.parse(r.value) as { v: number }).v
    } catch {
      /* skip */
    }
  }
  const method = (k: string) => {
    // a hidden number is never sent to the browser; the QR code is shown instead
    const hide = s[`${k}_hide_number`] === '1' && !!qr[k]
    return {
      enabled: s[`${k}_enabled`] === '1',
      number: hide ? '' : s[`${k}_number`],
      type: s[`${k}_type`],
      qr: qr[k] ? `/api/qr/${k}?v=${qr[k]}` : null,
    }
  }
  return json({
    price: Number(s.price) || 100,
    note: s.payment_note,
    methods: { bkash: method('bkash'), nagad: method('nagad'), rocket: method('rocket') },
    supportkori: s.supportkori_enabled === '1' && s.supportkori_url ? s.supportkori_url : null,
    email: s.email_enabled === '1' && s.payment_email ? s.payment_email : null,
    bkashApi: s.bkash_api_enabled === '1' && bkashApiConfigured(env),
  })
}
