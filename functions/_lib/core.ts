export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  ADMIN_PASSWORD?: string
  SESSION_SECRET?: string
  BKASH_MODE?: string
  BKASH_APP_KEY?: string
  BKASH_APP_SECRET?: string
  BKASH_USERNAME?: string
  BKASH_PASSWORD?: string
  GEMINI_API_KEY?: string
  GEMINI_MODEL?: string
  AI?: { run: (model: string, input: unknown) => Promise<unknown> }
  WORKERS_AI_MODEL?: string
}

export type Ctx = EventContext<Env, string, Record<string, unknown>>

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
}

export function fail(message: string, status = 400): Response {
  return json({ error: message }, status)
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T
  } catch {
    return null
  }
}

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
export function newId(len = 10): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len))
  let s = ''
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length]
  return s
}

/** converts Bangla digits to ASCII and strips spaces/dashes */
export function normalizeDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[\s-]/g, '')
}

export function clean(v: unknown, max = 120): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim().slice(0, max)
  return s.length ? s : null
}

// ---------------- schema ----------------
let schemaReady = false
export async function ensureSchema(db: D1Database) {
  if (schemaReady) return
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS results (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      identity TEXT NOT NULL,
      code TEXT NOT NULL,
      traits TEXT NOT NULL,
      answers TEXT NOT NULL,
      name TEXT, email TEXT, gender TEXT, age TEXT,
      premium INTEGER NOT NULL DEFAULT 0,
      unlocked_at INTEGER,
      created_at INTEGER NOT NULL
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_results_created ON results(created_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      result_id TEXT NOT NULL,
      method TEXT NOT NULL,
      gateway TEXT NOT NULL DEFAULT 'manual',
      amount INTEGER NOT NULL,
      sender TEXT,
      trx_id TEXT UNIQUE,
      gateway_payment_id TEXT,
      status TEXT NOT NULL,
      note TEXT,
      created_at INTEGER NOT NULL,
      reviewed_at INTEGER
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_payments_result ON payments(result_id)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status, created_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS content (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS tool_results (result_id TEXT NOT NULL, test_id TEXT NOT NULL, data TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (result_id, test_id))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      result_id TEXT,
      name TEXT NOT NULL,
      body TEXT NOT NULL,
      rating INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'approved',
      reply TEXT,
      ip_hash TEXT,
      created_at INTEGER NOT NULL
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_comments_type ON comments (type, status, created_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS pageviews (day INTEGER NOT NULL, path TEXT NOT NULL, device TEXT NOT NULL, views INTEGER NOT NULL, PRIMARY KEY (day, path, device))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS visitors (day INTEGER NOT NULL, vid TEXT NOT NULL, device TEXT NOT NULL, PRIMARY KEY (day, vid))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS presence (vid TEXT PRIMARY KEY, path TEXT NOT NULL, device TEXT NOT NULL, seen INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_presence_seen ON presence (seen)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS mentor_usage (result_id TEXT NOT NULL, day INTEGER NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (result_id, day))`),
  ])
  // columns added in later versions
  try {
    await db.prepare(`ALTER TABLE results ADD COLUMN extra TEXT`).run()
  } catch {
    /* already exists */
  }
  schemaReady = true
}

// ---------------- settings ----------------
export const DEFAULT_SETTINGS: Record<string, string> = {
  price: '100',
  bkash_enabled: '1',
  bkash_number: '01XXXXXXXXX',
  bkash_type: 'personal',
  nagad_enabled: '1',
  nagad_number: '01XXXXXXXXX',
  nagad_type: 'personal',
  rocket_enabled: '0',
  rocket_number: '01XXXXXXXXX',
  rocket_type: 'personal',
  bkash_api_enabled: '0',
  payment_note: '',
  mentor_enabled: '1',
  mentor_daily_limit: '20',
  comments_enabled: '1',
  comments_moderation: '0',
  live_counter_enabled: '0',
  supportkori_enabled: '0',
  supportkori_url: '',
  email_enabled: '1',
  payment_email: 'mahedi.pro@gmail.com',
  bkash_hide_number: '0',
  nagad_hide_number: '0',
  rocket_hide_number: '0',
}

export async function getSettings(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db.prepare(`SELECT key, value FROM settings`).all<{ key: string; value: string }>()
  const out = { ...DEFAULT_SETTINGS }
  for (const r of results) if (r.key in DEFAULT_SETTINGS) out[r.key] = r.value
  return out
}

export function bkashApiConfigured(env: Env): boolean {
  return !!(env.BKASH_APP_KEY && env.BKASH_APP_SECRET && env.BKASH_USERNAME && env.BKASH_PASSWORD)
}

export async function unlockResult(db: D1Database, resultId: string) {
  await db.prepare(`UPDATE results SET premium = 1, unlocked_at = ? WHERE id = ?`).bind(Date.now(), resultId).run()
}

// ---------------- admin session (HMAC-signed token) ----------------
const enc = new TextEncoder()
function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)))
}
function secretOf(env: Env): string {
  return (env.SESSION_SECRET || '') + '|' + (env.ADMIN_PASSWORD || '')
}
export async function signToken(env: Env, hours = 24): Promise<string> {
  const payload = b64url(enc.encode(JSON.stringify({ exp: Date.now() + hours * 3600_000 })))
  return `${payload}.${await hmac(secretOf(env), payload)}`
}
export async function verifyToken(env: Env, token: string | null): Promise<boolean> {
  if (!token || !env.ADMIN_PASSWORD) return false
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return false
  const expected = await hmac(secretOf(env), payload)
  if (!safeEqual(expected, sig)) return false
  try {
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof exp === 'number' && exp > Date.now()
  } catch {
    return false
  }
}
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

// ---------------- editable content ----------------
export async function getContent(db: D1Database, keys?: string[]): Promise<Record<string, unknown>> {
  const stmt = keys?.length
    ? db.prepare(`SELECT key, value FROM content WHERE key IN (${keys.map(() => '?').join(',')})`).bind(...keys)
    : db.prepare(`SELECT key, value FROM content WHERE key != 'logo' AND key NOT LIKE 'qr:%' AND key NOT LIKE 'art:%'`)
  const { results } = await stmt.all<{ key: string; value: string }>()
  const out: Record<string, unknown> = {}
  for (const r of results) {
    try {
      out[r.key] = JSON.parse(r.value)
    } catch {
      /* skip broken rows */
    }
  }
  return out
}

export async function putContent(db: D1Database, key: string, value: unknown) {
  await db
    .prepare(`INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
    .bind(key, JSON.stringify(value), Date.now())
    .run()
}

/** loads a result and confirms it is unlocked; returns an error Response otherwise */
export async function requirePremium(db: D1Database, id: string) {
  const row = await db
    .prepare(`SELECT id, type, identity, code, traits, answers, extra, premium FROM results WHERE id = ?`)
    .bind(String(id).toLowerCase())
    .first<{ id: string; type: string; identity: 'A' | 'T'; code: string; traits: string; answers: string; extra: string | null; premium: number }>()
  if (!row) return { error: fail('ফলাফল খুঁজে পাওয়া যায়নি।', 404) }
  if (row.premium !== 1) return { error: fail('এই সুবিধা পূর্ণ রিপোর্ট খোলার পর পাওয়া যাবে।', 403) }
  return { row }
}
