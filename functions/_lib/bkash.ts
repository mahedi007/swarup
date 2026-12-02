import type { Env } from './core'

// bKash Tokenized Checkout (v1.2.0-beta). Needs a bKash merchant account.
function base(env: Env): string {
  return env.BKASH_MODE === 'production'
    ? 'https://tokenized.pay.bka.sh/v1.2.0-beta'
    : 'https://tokenized.sandbox.bka.sh/v1.2.0-beta'
}

let cached: { token: string; exp: number } | null = null

async function grantToken(env: Env): Promise<string> {
  if (cached && cached.exp > Date.now()) return cached.token
  const res = await fetch(`${base(env)}/tokenized/checkout/token/grant`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      username: env.BKASH_USERNAME!,
      password: env.BKASH_PASSWORD!,
    },
    body: JSON.stringify({ app_key: env.BKASH_APP_KEY, app_secret: env.BKASH_APP_SECRET }),
  })
  const data = (await res.json()) as { id_token?: string; expires_in?: number; statusMessage?: string }
  if (!data.id_token) throw new Error('bKash token grant failed: ' + (data.statusMessage || res.status))
  cached = { token: data.id_token, exp: Date.now() + Math.max(60, (data.expires_in || 3600) - 300) * 1000 }
  return data.id_token
}

async function call<T>(env: Env, path: string, body: unknown): Promise<T> {
  const token = await grantToken(env)
  const res = await fetch(`${base(env)}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      authorization: token,
      'x-app-key': env.BKASH_APP_KEY!,
    },
    body: JSON.stringify(body),
  })
  return (await res.json()) as T
}

export interface CreateResp {
  paymentID?: string
  bkashURL?: string
  statusCode?: string
  statusMessage?: string
}
export interface ExecResp {
  paymentID?: string
  trxID?: string
  transactionStatus?: string
  customerMsisdn?: string
  amount?: string
  statusCode?: string
  statusMessage?: string
}

export function createPayment(env: Env, opts: { amount: number; invoice: string; callbackURL: string; payer: string }) {
  return call<CreateResp>(env, '/tokenized/checkout/create', {
    mode: '0011',
    payerReference: opts.payer,
    callbackURL: opts.callbackURL,
    amount: opts.amount.toFixed(2),
    currency: 'BDT',
    intent: 'sale',
    merchantInvoiceNumber: opts.invoice,
  })
}

export function executePayment(env: Env, paymentID: string) {
  return call<ExecResp>(env, '/tokenized/checkout/execute', { paymentID })
}

export function queryPayment(env: Env, paymentID: string) {
  return call<ExecResp>(env, '/tokenized/checkout/payment/status', { paymentID })
}
