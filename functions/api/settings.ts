import { bkashApiConfigured, getSettings, json, type Env } from '../_lib/core'

// Public payment settings shown on the checkout page
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const s = await getSettings(env.DB)
  const method = (k: string) => ({
    enabled: s[`${k}_enabled`] === '1',
    number: s[`${k}_number`],
    type: s[`${k}_type`],
  })
  return json({
    price: Number(s.price) || 100,
    note: s.payment_note,
    methods: { bkash: method('bkash'), nagad: method('nagad'), rocket: method('rocket') },
    bkashApi: s.bkash_api_enabled === '1' && bkashApiConfigured(env),
  })
}
