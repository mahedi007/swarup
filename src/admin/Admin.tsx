import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'

import { bn } from '../../shared/site'
import { GROUPS, TYPE_BY_CODE } from '../../shared/types'
import { useContent } from '../lib/content'
import { api, ApiError } from '../lib/api'
import { adminToken } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

const METHOD: Record<string, { name: string; color: string }> = {
  bkash: { name: 'বিকাশ', color: '#d12053' },
  nagad: { name: 'নগদ', color: '#ec6a1c' },
  rocket: { name: 'রকেট', color: '#8c3494' },
  supportkori: { name: 'SupportKori', color: '#2E7D6B' },
}
const STATUS: Record<string, { name: string; cls: string }> = {
  pending: { name: 'অপেক্ষমাণ', cls: 'bg-amber-100 text-amber-800' },
  approved: { name: 'অনুমোদিত', cls: 'bg-emerald-100 text-emerald-800' },
  rejected: { name: 'বাতিল', cls: 'bg-red-100 text-red-700' },
  failed: { name: 'ব্যর্থ', cls: 'bg-red-100 text-red-700' },
  cancelled: { name: 'বাতিল করেছেন', cls: 'bg-slate-100 text-slate-600' },
}

const fmtTime = (ms: number) =>
  new Date(ms).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const taka = (n: number) => `৳${bn(Number(n || 0).toLocaleString('en-IN'))}`

function useAdmin() {
  const nav = useNavigate()
  const token = adminToken.get()
  const call = useCallback(
    async <T,>(fn: (t: string | null) => Promise<T>): Promise<T> => {
      try {
        return await fn(token)
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          adminToken.set(null)
          nav('/admin')
        }
        throw e
      }
    },
    [token, nav],
  )
  return { token, call }
}

// ---------------- login ----------------
const ContentEditor = lazy(() => import('./ContentEditor'))

function Login({ onDone }: { onDone: () => void }) {
  const { site } = useContent()
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <div className="min-h-dvh grid place-items-center bg-mist px-5">
      <form
        className="w-full max-w-sm bg-white rounded-[28px] border border-line p-8"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setErr('')
          try {
            const r = await api.post<{ token: string }>('/api/admin/login', { password: pw })
            adminToken.set(r.token)
            onDone()
          } catch (e) {
            setErr((e as Error).message)
            setBusy(false)
          }
        }}
      >
        <p className="font-display font-extrabold text-3xl text-indigo">{site.name} অ্যাডমিন</p>
        <label className="block mt-6">
          <span className="font-display font-semibold">পাসওয়ার্ড</span>
          <input type="password" className="field mt-1.5" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus required />
        </label>
        {err && <p className="mt-3 text-red-700">{err}</p>}
        <button className="btn btn-primary w-full mt-6" disabled={busy}>
          {busy ? 'যাচাই হচ্ছে…' : 'লগইন করুন'}
        </button>
      </form>
    </div>
  )
}

// ---------------- overview ----------------
interface Overview {
  results: number
  today: number
  premium: number
  revenue: number
  revenueToday: number
  pending: number
  approved: number
  types: { type: string; n: number }[]
  days: { day: number; tests: number; revenue: number }[]
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-line p-5">
      <p className="text-ink-soft text-sm">{label}</p>
      <p className="font-display font-extrabold text-3xl mt-1">{value}</p>
      {hint && <p className="text-sm text-ink-soft mt-1">{hint}</p>}
    </div>
  )
}

function Bars({ days, field, color, label }: { days: Overview['days']; field: 'tests' | 'revenue'; color: string; label: string }) {
  const max = Math.max(1, ...days.map((d) => d[field]))
  return (
    <div className="bg-white rounded-2xl border border-line p-5">
      <p className="font-display font-bold text-lg">{label}</p>
      <div className="mt-4 flex items-end gap-1.5 h-40">
        {days.map((d) => (
          <div key={d.day} className="flex-1 flex flex-col items-center justify-end h-full group relative">
            <span className="absolute -top-6 text-xs font-semibold opacity-0 group-hover:opacity-100 whitespace-nowrap">
              {field === 'revenue' ? taka(d[field]) : bn(d[field])}
            </span>
            <div className="w-full rounded-t-md" style={{ height: `${Math.max(2, (d[field] / max) * 100)}%`, background: color }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-ink-soft">
        <span>{new Date(days[0].day).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' })}</span>
        <span>আজ</span>
      </div>
    </div>
  )
}

function OverviewPage() {
  usePageTitle('অ্যাডমিন')
  const { call } = useAdmin()
  const [o, setO] = useState<Overview | null>(null)
  useEffect(() => {
    call((t) => api.get<Overview>('/api/admin/overview', t)).then(setO).catch(() => {})
  }, [call])
  if (!o) return <p className="text-ink-soft">লোড হচ্ছে…</p>
  const conv = o.results ? Math.round((o.premium / o.results) * 1000) / 10 : 0
  const maxType = Math.max(1, ...o.types.map((t) => t.n))
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <Tile label="আজকের পরীক্ষা" value={bn(o.today)} hint={`মোট ${bn(o.results)}টি`} />
        <Tile label="আজকের আয়" value={taka(o.revenueToday)} hint={`মোট ${taka(o.revenue)}`} />
        <Tile label="প্রিমিয়াম আনলক" value={bn(o.premium)} hint={`রূপান্তর হার ${bn(conv)}%`} />
        <Link to="/admin/payments" className="block">
          <Tile label="যাচাইয়ের অপেক্ষায়" value={bn(o.pending)} hint={o.pending ? 'এখনই দেখুন' : 'সব পরিষ্কার'} />
        </Link>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Bars days={o.days} field="tests" color="#262a6e" label="গত ১৪ দিনের পরীক্ষা" />
        <Bars days={o.days} field="revenue" color="#2e9e6b" label="গত ১৪ দিনের আয়" />
      </div>
      <div className="bg-white rounded-2xl border border-line p-5">
        <p className="font-display font-bold text-lg">ধরন অনুযায়ী বণ্টন</p>
        {o.types.length === 0 && <p className="text-ink-soft mt-3">এখনও কোনো ফলাফল নেই।</p>}
        <div className="mt-4 grid md:grid-cols-2 gap-x-10 gap-y-2.5">
          {o.types.map((t) => {
            const ty = TYPE_BY_CODE[t.type]
            const g = GROUPS[ty?.group ?? 'thinker']
            return (
              <div key={t.type} className="flex items-center gap-3">
                <span className="w-28 shrink-0 font-display font-semibold">
                  {ty?.name} <span className="text-ink-soft text-sm">{t.type}</span>
                </span>
                <div className="flex-1 h-3 rounded-full bg-mist overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(t.n / maxType) * 100}%`, background: g.color }} />
                </div>
                <span className="w-12 text-right tabular-nums">{bn(t.n)}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---------------- payments ----------------
interface PaymentRow {
  id: string
  result_id: string
  method: string
  gateway: string
  amount: number
  sender: string | null
  trx_id: string | null
  status: string
  note: string | null
  created_at: number
  code: string | null
  name: string | null
}

function PaymentsPage({ onChange }: { onChange: () => void }) {
  usePageTitle('পেমেন্ট — অ্যাডমিন')
  const { call } = useAdmin()
  const [status, setStatus] = useState('pending')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<{ items: PaymentRow[]; hasMore: boolean } | null>(null)
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const load = useCallback(() => {
    const qs = new URLSearchParams({ status, q, page: String(page) })
    call((t) => api.get<{ items: PaymentRow[]; hasMore: boolean }>(`/api/admin/payments?${qs}`, t)).then(setData).catch(() => {})
  }, [call, status, q, page])
  useEffect(() => {
    load()
  }, [load])

  async function act(id: string, action: 'approve' | 'reject', n?: string) {
    await call((t) => api.post(`/api/admin/payments/${id}`, { action, note: n }, t))
    setRejecting(null)
    setNote('')
    load()
    onChange()
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex rounded-full bg-white border border-line p-1">
          {['pending', 'approved', 'rejected', 'all'].map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatus(s)
                setPage(1)
              }}
              className={`px-4 py-1.5 rounded-full font-display font-semibold ${status === s ? 'bg-indigo text-white' : 'text-ink-soft'}`}
            >
              {s === 'all' ? 'সব' : STATUS[s].name}
            </button>
          ))}
        </div>
        <input
          className="field !w-auto flex-1 min-w-[200px] !py-2"
          placeholder="TrxID, নম্বর বা ফলাফল কোড দিয়ে খুঁজুন"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {status === 'pending' && (
        <p className="mt-4 text-sm text-ink-soft">
          অনুমোদনের আগে আপনার বিকাশ/নগদ অ্যাপে ট্রানজেকশন আইডি, প্রেরকের নম্বর আর টাকার অঙ্ক মিলিয়ে দেখুন।
        </p>
      )}

      <div className="mt-4 space-y-3">
        {data?.items.length === 0 && <p className="bg-white rounded-2xl border border-line p-8 text-center text-ink-soft">এই তালিকায় কোনো পেমেন্ট নেই।</p>}
        {data?.items.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-line p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="font-display font-bold text-lg w-16" style={{ color: METHOD[p.method]?.color }}>
                {METHOD[p.method]?.name ?? p.method}
              </span>
              <div className="min-w-[150px]">
                <p className="text-xs text-ink-soft">TrxID</p>
                <p className="font-display font-bold tracking-wider select-all">{p.trx_id ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-ink-soft">প্রেরক</p>
                <p className="font-semibold tabular-nums select-all">{p.sender ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-ink-soft">অঙ্ক</p>
                <p className="font-semibold">{taka(p.amount)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-soft">ফলাফল</p>
                <a href={`/result/${p.result_id}`} target="_blank" rel="noreferrer" className="font-semibold text-indigo underline">
                  {p.code ?? p.result_id}
                </a>
                {p.name && <span className="text-ink-soft text-sm"> ({p.name})</span>}
              </div>
              <div>
                <p className="text-xs text-ink-soft">সময়</p>
                <p className="text-sm">{fmtTime(p.created_at)}</p>
              </div>
              <span className={`ml-auto px-3 py-1 rounded-full text-sm font-semibold ${STATUS[p.status]?.cls ?? ''}`}>
                {STATUS[p.status]?.name ?? p.status}
                {p.gateway === 'bkash_api' && ' (স্বয়ংক্রিয়)'}
              </span>
            </div>
            {p.note && <p className="mt-2 text-sm text-ink-soft">নোট: {p.note}</p>}
            {p.status === 'pending' && rejecting !== p.id && (
              <div className="mt-4 flex gap-2">
                <button className="btn !py-2 !px-5 bg-agree text-white" onClick={() => act(p.id, 'approve')}>
                  অনুমোদন দিন
                </button>
                <button className="btn btn-ghost !py-2 !px-5" onClick={() => setRejecting(p.id)}>
                  বাতিল করুন
                </button>
              </div>
            )}
            {p.status === 'approved' && p.gateway === 'manual' && (
              <button className="mt-3 text-sm text-red-700 underline" onClick={() => setRejecting(p.id)}>
                ভুল অনুমোদন? বাতিল করে রিপোর্ট বন্ধ করুন
              </button>
            )}
            {rejecting === p.id && (
              <div className="mt-4 flex flex-wrap gap-2">
                <input
                  className="field flex-1 min-w-[220px] !py-2"
                  placeholder="কারণ (ব্যবহারকারী দেখতে পাবেন)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  autoFocus
                />
                <button className="btn !py-2 !px-5 bg-red-600 text-white" onClick={() => act(p.id, 'reject', note || 'ট্রানজেকশন আইডি মেলেনি')}>
                  নিশ্চিত বাতিল
                </button>
                <button className="btn btn-ghost !py-2 !px-5" onClick={() => setRejecting(null)}>
                  থাক
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      <Pager page={page} hasMore={!!data?.hasMore} setPage={setPage} />
    </div>
  )
}

function Pager({ page, hasMore, setPage }: { page: number; hasMore: boolean; setPage: (n: number) => void }) {
  if (page === 1 && !hasMore) return null
  return (
    <div className="mt-5 flex justify-between">
      <button className="btn btn-ghost !py-2" disabled={page === 1} onClick={() => setPage(page - 1)}>
        আগের পাতা
      </button>
      <span className="self-center text-ink-soft">পাতা {bn(page)}</span>
      <button className="btn btn-ghost !py-2" disabled={!hasMore} onClick={() => setPage(page + 1)}>
        পরের পাতা
      </button>
    </div>
  )
}

// ---------------- results ----------------
interface ResultRow {
  id: string
  code: string
  name: string | null
  email: string | null
  gender: string
  age: string
  premium: number
  created_at: number
}

function ResultsPage() {
  usePageTitle('ফলাফল — অ্যাডমিন')
  const { call } = useAdmin()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<{ items: ResultRow[]; hasMore: boolean } | null>(null)

  const load = useCallback(() => {
    const qs = new URLSearchParams({ q, filter, page: String(page) })
    call((t) => api.get<{ items: ResultRow[]; hasMore: boolean }>(`/api/admin/results?${qs}`, t)).then(setData).catch(() => {})
  }, [call, q, filter, page])
  useEffect(() => {
    load()
  }, [load])

  async function togglePremium(r: ResultRow) {
    await call((t) => api.post(`/api/admin/results/${r.id}`, { premium: r.premium !== 1 }, t))
    load()
  }
  async function remove(r: ResultRow) {
    if (!confirm(`${r.id} ফলাফল ও এর পেমেন্ট মুছে ফেলবেন? এটা ফেরানো যাবে না।`)) return
    await call((t) => api.del(`/api/admin/results/${r.id}`, t))
    load()
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex rounded-full bg-white border border-line p-1">
          {[
            ['all', 'সব'],
            ['premium', 'প্রিমিয়াম'],
            ['free', 'ফ্রি'],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => {
                setFilter(k)
                setPage(1)
              }}
              className={`px-4 py-1.5 rounded-full font-display font-semibold ${filter === k ? 'bg-indigo text-white' : 'text-ink-soft'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <input
          className="field !w-auto flex-1 min-w-[200px] !py-2"
          placeholder="কোড, নাম, ইমেইল বা ধরন দিয়ে খুঁজুন"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setPage(1)
          }}
        />
      </div>
      <div className="mt-4 bg-white rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-left min-w-[760px]">
          <thead className="text-sm text-ink-soft border-b border-line">
            <tr>
              <th className="p-3 font-semibold">কোড</th>
              <th className="p-3 font-semibold">ধরন</th>
              <th className="p-3 font-semibold">নাম / ইমেইল</th>
              <th className="p-3 font-semibold">সময়</th>
              <th className="p-3 font-semibold">প্রিমিয়াম</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {data?.items.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="p-3">
                  <a href={`/result/${r.id}`} target="_blank" rel="noreferrer" className="text-indigo underline tracking-wide">
                    {r.id}
                  </a>
                </td>
                <td className="p-3 font-display font-semibold">
                  {TYPE_BY_CODE[r.code.slice(0, 4)]?.name} <span className="text-ink-soft text-sm">{r.code}</span>
                </td>
                <td className="p-3 text-sm">
                  {r.name ?? '—'}
                  {r.email && <span className="block text-ink-soft">{r.email}</span>}
                </td>
                <td className="p-3 text-sm">{fmtTime(r.created_at)}</td>
                <td className="p-3">
                  <button
                    onClick={() => togglePremium(r)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${r.premium ? 'bg-emerald-100 text-emerald-800' : 'bg-mist text-ink-soft'}`}
                    title="চাপ দিলে বদলাবে"
                  >
                    {r.premium ? 'খোলা' : 'বন্ধ'}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button className="text-sm text-red-700 underline" onClick={() => remove(r)}>
                    মুছুন
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.items.length === 0 && <p className="p-8 text-center text-ink-soft">কোনো ফলাফল পাওয়া যায়নি।</p>}
      </div>
      <Pager page={page} hasMore={!!data?.hasMore} setPage={setPage} />
    </div>
  )
}

// ---------------- comments ----------------
interface CommentAdminRow {
  id: string
  type: string
  result_id: string | null
  name: string
  body: string
  rating: number
  status: 'approved' | 'pending' | 'hidden'
  reply: string | null
  created_at: number
}
const C_STATUS: Record<string, { name: string; cls: string }> = {
  approved: { name: 'প্রকাশিত', cls: 'bg-emerald-100 text-emerald-800' },
  pending: { name: 'অপেক্ষমাণ', cls: 'bg-amber-100 text-amber-800' },
  hidden: { name: 'লুকানো', cls: 'bg-slate-100 text-slate-600' },
}

function CommentsPage() {
  usePageTitle('মন্তব্য — অ্যাডমিন')
  const { call } = useAdmin()
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<{ items: CommentAdminRow[]; total: number; pending: number } | null>(null)
  const [replying, setReplying] = useState<string | null>(null)
  const [reply, setReply] = useState('')

  const load = useCallback(() => {
    const qs = new URLSearchParams({ status, type, page: String(page - 1) })
    call((t) => api.get<{ items: CommentAdminRow[]; total: number; pending: number }>(`/api/admin/comments?${qs}`, t)).then(setData).catch(() => {})
  }, [call, status, type, page])
  useEffect(() => {
    load()
  }, [load])

  async function patch(c: CommentAdminRow, body: Record<string, unknown>) {
    await call((t) => api.patch(`/api/admin/comments/${c.id}`, body, t))
    load()
  }
  async function remove(c: CommentAdminRow) {
    if (!confirm(`${c.name}-এর মন্তব্যটি মুছে ফেলবেন?`)) return
    await call((t) => api.del(`/api/admin/comments/${c.id}`, t))
    load()
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex rounded-full bg-white border border-line p-1">
          {[
            ['all', 'সব'],
            ['pending', `অপেক্ষমাণ${data?.pending ? ` (${bn(data.pending)})` : ''}`],
            ['approved', 'প্রকাশিত'],
            ['hidden', 'লুকানো'],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => {
                setStatus(k)
                setPage(1)
              }}
              className={`px-4 py-1.5 rounded-full font-display font-semibold ${status === k ? 'bg-indigo text-white' : 'text-ink-soft'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <select
          className="field !w-auto !py-2"
          value={type}
          onChange={(e) => {
            setType(e.target.value)
            setPage(1)
          }}
        >
          <option value="">সব ধরন</option>
          {Object.keys(TYPE_BY_CODE).map((c) => (
            <option key={c} value={c}>
              {c} — {TYPE_BY_CODE[c].name}
            </option>
          ))}
        </select>
        <span className="text-ink-soft text-sm">মোট {bn(data?.total ?? 0)}টি</span>
      </div>
      <div className="mt-4 space-y-3">
        {data?.items.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-line p-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <b className="font-display">{c.name}</b>
              <span className="text-turmeric tracking-tight" aria-label={`${c.rating} তারা`}>
                {'★'.repeat(c.rating)}
                <span className="text-line">{'★'.repeat(5 - c.rating)}</span>
              </span>
              <a href={`/types/${c.type.toLowerCase()}#comments`} target="_blank" rel="noreferrer" className="text-sm text-indigo underline">
                {c.type}
              </a>
              {c.result_id && <span className="text-xs rounded-full bg-mist px-2 py-0.5">পরীক্ষা দিয়েছেন</span>}
              <span className={`text-xs rounded-full px-2 py-0.5 ${C_STATUS[c.status].cls}`}>{C_STATUS[c.status].name}</span>
              <span className="text-sm text-ink-soft ml-auto">{fmtTime(c.created_at)}</span>
            </div>
            <p className="mt-2 whitespace-pre-line">{c.body}</p>
            {c.reply && replying !== c.id && (
              <p className="mt-3 rounded-xl bg-mist px-4 py-2 text-sm">
                <b>আপনার উত্তর:</b> {c.reply}
              </p>
            )}
            {replying === c.id && (
              <div className="mt-3">
                <textarea className="field min-h-20" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="সবার জন্য দৃশ্যমান উত্তর লিখুন" />
                <div className="mt-2 flex gap-2">
                  <button
                    className="btn btn-primary !py-2"
                    onClick={async () => {
                      await patch(c, { reply })
                      setReplying(null)
                    }}
                  >
                    উত্তর সংরক্ষণ
                  </button>
                  <button className="btn btn-ghost !py-2" onClick={() => setReplying(null)}>
                    বাদ দিন
                  </button>
                </div>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
              {c.status !== 'approved' && (
                <button className="text-emerald-700 underline" onClick={() => patch(c, { status: 'approved' })}>
                  প্রকাশ করুন
                </button>
              )}
              {c.status !== 'hidden' && (
                <button className="text-ink-soft underline" onClick={() => patch(c, { status: 'hidden' })}>
                  লুকান
                </button>
              )}
              <button
                className="text-indigo underline"
                onClick={() => {
                  setReplying(c.id)
                  setReply(c.reply ?? '')
                }}
              >
                {c.reply ? 'উত্তর বদলান' : 'উত্তর দিন'}
              </button>
              <button className="text-red-700 underline" onClick={() => remove(c)}>
                মুছুন
              </button>
            </div>
          </div>
        ))}
        {data?.items.length === 0 && <p className="bg-white rounded-2xl border border-line p-8 text-center text-ink-soft">কোনো মন্তব্য নেই।</p>}
      </div>
      <Pager page={page} hasMore={!!data && page * 30 < data.total} setPage={setPage} />
    </div>
  )
}

// ---------------- traffic ----------------
interface Traffic {
  range: number
  online: Record<Dev, number>
  onlinePages: { path: string; n: number }[]
  views: Record<Dev, number>
  visitors: Record<Dev, number>
  days: ({ day: number } & Record<Dev, number>)[]
  pages: ({ path: string; total: number } & Record<Dev, number>)[]
}
type Dev = 'mobile' | 'tablet' | 'desktop'
const DEVS: { k: Dev; name: string; color: string }[] = [
  { k: 'mobile', name: 'মোবাইল', color: '#33317a' },
  { k: 'desktop', name: 'ডেস্কটপ', color: '#3E95BD' },
  { k: 'tablet', name: 'ট্যাবলেট', color: '#E0A93A' },
]
const sum = (r: Record<Dev, number>) => r.mobile + r.tablet + r.desktop

function pageName(path: string, typeName: (c: string) => string | undefined) {
  const fixed: Record<string, string> = {
    '/': 'প্রথম পাতা',
    '/test': 'পরীক্ষা',
    '/types': 'সব ধরন',
    '/theory': 'আমাদের পদ্ধতি',
    '/me': 'আমার ফলাফল',
    '/result/*': 'ফলাফল পাতা (সব)',
    '/result/*/guide': 'উন্নতির গাইড',
    '/result/*/test': 'মিনি-টেস্ট',
    '/unlock/*': 'পেমেন্ট পাতা',
    '/kids': 'শিশুদের পরীক্ষা',
    '/kids/*': 'শিশুদের ফলাফল',
    '/other': 'অন্যান্য',
  }
  if (fixed[path]) return fixed[path]
  const m = /^\/types\/([a-z]{4})$/.exec(path)
  if (m) return `${typeName(m[1].toUpperCase()) ?? ''} (${m[1].toUpperCase()})`
  return path
}

function DeviceSplit({ data, label }: { data: Record<Dev, number>; label: string }) {
  const total = sum(data)
  return (
    <div className="bg-white rounded-2xl border border-line p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="font-display font-extrabold text-3xl mt-1">{bn(total.toLocaleString('en-IN'))}</p>
      <div className="mt-3 flex h-2.5 rounded-full overflow-hidden bg-mist">
        {DEVS.map((d) => (
          <span key={d.k} style={{ width: total ? `${(data[d.k] / total) * 100}%` : 0, background: d.color }} />
        ))}
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {DEVS.map((d) => (
          <li key={d.k} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
            <span className="flex-1">{d.name}</span>
            <b>{bn(data[d.k].toLocaleString('en-IN'))}</b>
            <span className="w-12 text-right text-ink-soft">{total ? bn(Math.round((data[d.k] / total) * 100)) : '০'}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function TrafficPage() {
  usePageTitle('ভিজিটর — অ্যাডমিন')
  const { call } = useAdmin()
  const { typeBy } = useContent()
  const [days, setDays] = useState(7)
  const [data, setData] = useState<Traffic | null>(null)

  const load = useCallback(() => {
    call((t) => api.get<Traffic>(`/api/admin/traffic?days=${days}`, t)).then(setData).catch(() => {})
  }, [call, days])
  useEffect(() => {
    load()
    const i = setInterval(load, 30000)
    return () => clearInterval(i)
  }, [load])

  if (!data) return <p className="text-ink-soft">লোড হচ্ছে…</p>
  const max = Math.max(1, ...data.days.map((d) => sum(d)))
  const tn = (c: string) => typeBy[c]?.name

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-full bg-white border border-line p-1">
          {[
            [1, 'আজ'],
            [7, '৭ দিন'],
            [30, '৩০ দিন'],
            [90, '৯০ দিন'],
          ].map(([n, l]) => (
            <button
              key={n}
              onClick={() => setDays(n as number)}
              className={`px-4 py-1.5 rounded-full font-display font-semibold ${days === n ? 'bg-indigo text-white' : 'text-ink-soft'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <span className="text-sm text-ink-soft">প্রতি ৩০ সেকেন্ডে নিজে থেকে হালনাগাদ হয়</span>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-line p-5">
          <p className="text-sm text-ink-soft flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-agree" /> এই মুহূর্তে সাইটে
          </p>
          <p className="font-display font-extrabold text-3xl mt-1">{bn(sum(data.online))} জন</p>
          <p className="mt-2 text-sm text-ink-soft">
            {DEVS.map((d) => `${d.name} ${bn(data.online[d.k])}`).join(', ')}
          </p>
          {data.onlinePages.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm border-t border-line pt-3">
              {data.onlinePages.map((p) => (
                <li key={p.path} className="flex justify-between gap-2">
                  <span className="truncate">{pageName(p.path, tn)}</span>
                  <b>{bn(p.n)}</b>
                </li>
              ))}
            </ul>
          )}
        </div>
        <DeviceSplit data={data.views} label="পেজ ভিউ" />
        <DeviceSplit data={data.visitors} label="আলাদা ভিজিটর" />
      </div>

      <div className="bg-white rounded-2xl border border-line p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display font-bold text-xl">প্রতিদিনের পেজ ভিউ</p>
          <div className="flex gap-4 text-sm">
            {DEVS.map((d) => (
              <span key={d.k} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded" style={{ background: d.color }} />
                {d.name}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-5 flex items-end gap-1 h-44">
          {data.days.map((d) => (
            <div key={d.day} className="flex-1 h-full flex flex-col justify-end group relative" title={`${new Date(d.day).toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short' })}: ${sum(d)}`}>
              {[...DEVS].reverse().map((dev) => (
                <span key={dev.k} style={{ height: `${(d[dev.k] / max) * 100}%`, background: dev.color }} className="block w-full first:rounded-t" />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-ink-soft">
          <span>{new Date(data.days[0].day).toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short' })}</span>
          <span>আজ</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-left min-w-[640px]">
          <thead className="text-sm text-ink-soft border-b border-line">
            <tr>
              <th className="p-3 font-semibold">পাতা</th>
              <th className="p-3 font-semibold text-right">মোট ভিউ</th>
              {DEVS.map((d) => (
                <th key={d.k} className="p-3 font-semibold text-right">
                  {d.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.pages.map((p) => (
              <tr key={p.path} className="border-b border-line last:border-0">
                <td className="p-3 font-display font-semibold">{pageName(p.path, tn)}</td>
                <td className="p-3 text-right font-bold">{bn(p.total.toLocaleString('en-IN'))}</td>
                {DEVS.map((d) => (
                  <td key={d.k} className="p-3 text-right text-ink-soft">
                    {bn(p[d.k].toLocaleString('en-IN'))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {data.pages.length === 0 && <p className="p-8 text-center text-ink-soft">এই সময়ে এখনও কোনো ভিজিট নেই।</p>}
      </div>
      <p className="text-sm text-ink-soft">বট ও সার্চ ইঞ্জিনের ভিজিট বাদ দেওয়া হয়। অ্যাডমিন পাতাগুলো গোনা হয় না। প্রতিটি ফলাফল ব্যক্তিগত বলে সব ফলাফল পাতা একসঙ্গে দেখানো হয়।</p>
    </div>
  )
}

interface AiTestResult {
  ok: boolean
  reply?: string
  provider?: string
  model?: string
  detail?: string
  hint?: string
  ms: number
  connected: { gemini: boolean; workers: boolean; geminiModel: string | null }
  lastError: { at: number; detail: string; hint: string } | null
}

function AiTest() {
  const { call } = useAdmin()
  const [busy, setBusy] = useState(false)
  const [r, setR] = useState<AiTestResult | null>(null)
  async function run() {
    setBusy(true)
    try {
      setR(await call((t) => api.post<AiTestResult>('/api/admin/ai-test', {}, t)))
    } catch (e) {
      setR({ ok: false, detail: (e as Error).message, ms: 0, connected: { gemini: false, workers: false, geminiModel: null }, lastError: null })
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-5 border-t border-line pt-4">
      <button type="button" className="btn btn-ghost !py-2" onClick={run} disabled={busy}>
        {busy ? 'পরীক্ষা হচ্ছে…' : 'AI সংযোগ পরীক্ষা করুন'}
      </button>
      {r && (
        <div className={`mt-3 rounded-xl p-4 text-sm ${r.ok ? 'bg-emerald-50' : 'bg-red-50'}`}>
          <p className="text-ink-soft">
            যুক্ত আছে: Gemini {r.connected.gemini ? '✓' : '✗'}, Workers AI {r.connected.workers ? '✓' : '✗'}
            {r.connected.geminiModel ? ` (GEMINI_MODEL = ${r.connected.geminiModel})` : ''}
          </p>
          {r.ok ? (
            <>
              <p className="mt-2 font-semibold text-emerald-800">
                কাজ করছে: {r.provider === 'gemini' ? 'Gemini' : 'Workers AI'} — {r.model} ({bn(r.ms)} ms)
              </p>
              <p className="mt-1">উত্তর: {r.reply}</p>
            </>
          ) : (
            <>
              <p className="mt-2 font-semibold text-red-800">{r.hint || 'সংযোগ হয়নি।'}</p>
              <pre className="mt-2 whitespace-pre-wrap break-words text-xs text-ink-soft">{r.detail}</pre>
            </>
          )}
          {r.lastError && (
            <p className="mt-3 text-xs text-ink-soft">
              ব্যবহারকারীর শেষ ব্যর্থ প্রশ্ন: {fmtTime(r.lastError.at)} — {r.lastError.hint}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------- settings ----------------
function SettingsPage() {
  usePageTitle('সেটিংস — অ্যাডমিন')
  const { call, token } = useAdmin()
  const [s, setS] = useState<Record<string, string> | null>(null)
  const [apiReady, setApiReady] = useState(false)
  const [mode, setMode] = useState('sandbox')
  const [mentorProvider, setMentorProvider] = useState<string | null>(null)
  const [qr, setQr] = useState<Record<string, number>>({})
  const [msg, setMsg] = useState('')

  useEffect(() => {
    call((t) => api.get<{ settings: Record<string, string>; bkashApiConfigured: boolean; bkashMode: string; mentorProvider: string | null; qr: Record<string, number> }>('/api/admin/settings', t))
      .then((r) => {
        setQr(r.qr || {})
        setMentorProvider(r.mentorProvider)
        setS(r.settings)
        setApiReady(r.bkashApiConfigured)
        setMode(r.bkashMode)
      })
      .catch(() => {})
  }, [call])

  if (!s) return <p className="text-ink-soft">লোড হচ্ছে…</p>
  const set = (k: string, v: string) => setS({ ...s, [k]: v })

  async function uploadQr(k: string, file: File | undefined) {
    if (!file) return
    setMsg('')
    if (file.size > 500_000) {
      setMsg('QR ছবিটি ৫০০KB-এর চেয়ে ছোট হতে হবে।')
      return
    }
    const dataUrl = await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = rej
      r.readAsDataURL(file)
    })
    try {
      await call((t) => api.put(`/api/admin/qr/${k}`, { dataUrl }, t))
      setQr({ ...qr, [k]: Date.now() })
    } catch (err) {
      setMsg((err as Error).message)
    }
  }
  async function removeQr(k: string) {
    await call((t) => api.del(`/api/admin/qr/${k}`, t))
    const next = { ...qr }
    delete next[k]
    setQr(next)
    set(`${k}_hide_number`, '0')
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setMsg('')
    try {
      await call((t) => api.put('/api/admin/settings', s, t))
      setMsg('সেটিংস সংরক্ষিত হয়েছে।')
    } catch (err) {
      setMsg((err as Error).message)
    }
  }

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">রিপোর্টের মূল্য</p>
        <label className="mt-3 flex items-center gap-3">
          <span className="font-display text-2xl">৳</span>
          <input type="number" min={1} className="field !w-40" value={s.price} onChange={(e) => set('price', e.target.value)} />
        </label>
      </section>

      {(['bkash', 'nagad', 'rocket'] as const).map((k) => (
        <section key={k} className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between">
            <p className="font-display font-bold text-xl" style={{ color: METHOD[k].color }}>
              {METHOD[k].name}
            </p>
            <label className="flex items-center gap-2 font-display font-semibold">
              <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s[`${k}_enabled`] === '1'} onChange={(e) => set(`${k}_enabled`, e.target.checked ? '1' : '0')} />
              চালু
            </label>
          </div>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <label>
              <span className="text-sm text-ink-soft">যে নম্বরে টাকা আসবে</span>
              <input className="field mt-1" value={s[`${k}_number`]} onChange={(e) => set(`${k}_number`, e.target.value)} />
            </label>
            <label>
              <span className="text-sm text-ink-soft">অ্যাকাউন্টের ধরন</span>
              <select className="field mt-1" value={s[`${k}_type`]} onChange={(e) => set(`${k}_type`, e.target.value)}>
                <option value="personal">পার্সোনাল (সেন্ড মানি)</option>
                <option value="merchant">মার্চেন্ট (পেমেন্ট)</option>
                <option value="agent">এজেন্ট (ক্যাশ আউট)</option>
              </select>
            </label>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl bg-mist p-4">
            {qr[k] ? (
              <img src={`/api/qr/${k}?v=${qr[k]}`} alt="" className="w-24 h-24 rounded-lg bg-white object-contain p-1" />
            ) : (
              <span className="w-24 h-24 rounded-lg border-2 border-dashed border-line grid place-items-center text-xs text-ink-soft text-center px-2">QR নেই</span>
            )}
            <div className="flex-1 min-w-[220px] space-y-2">
              <p className="text-sm text-ink-soft">{METHOD[k].name} অ্যাপের “My QR” থেকে QR কোডের স্ক্রিনশট নিয়ে, শুধু QR অংশটুকু কেটে এখানে দিন।</p>
              <div className="flex flex-wrap gap-3 text-sm font-semibold">
                <label className="cursor-pointer text-indigo underline">
                  {qr[k] ? 'QR বদলান' : 'QR আপলোড করুন'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => uploadQr(k, e.target.files?.[0])} />
                </label>
                {qr[k] && (
                  <button type="button" className="text-red-700 underline" onClick={() => removeQr(k)}>
                    QR মুছুন
                  </button>
                )}
              </div>
              <label className={`flex items-center gap-2 font-display font-semibold ${qr[k] ? '' : 'opacity-50'}`}>
                <input
                  type="checkbox"
                  className="w-5 h-5 accent-indigo"
                  disabled={!qr[k]}
                  checked={s[`${k}_hide_number`] === '1'}
                  onChange={(e) => set(`${k}_hide_number`, e.target.checked ? '1' : '0')}
                />
                নম্বর লুকিয়ে শুধু QR দেখান
              </label>
            </div>
          </div>
        </section>
      ))}

      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">বিকাশ স্বয়ংক্রিয় পেমেন্ট (API)</p>
        <p className="mt-1 text-sm text-ink-soft">
          {apiReady
            ? `API কী সেট করা আছে (${mode === 'production' ? 'লাইভ' : 'স্যান্ডবক্স'} মোড)। চালু করলে ব্যবহারকারী বিকাশ পাতায় পেমেন্ট করবেন এবং রিপোর্ট সঙ্গে সঙ্গে খুলে যাবে।`
            : 'API কী সেট করা নেই। বিকাশ মার্চেন্ট অ্যাকাউন্ট থেকে পাওয়া BKASH_APP_KEY, BKASH_APP_SECRET, BKASH_USERNAME, BKASH_PASSWORD Cloudflare-এর Environment variables-এ যোগ করুন।'}
        </p>
        <label className="mt-3 flex items-center gap-2 font-display font-semibold">
          <input
            type="checkbox"
            className="w-5 h-5 accent-indigo"
            disabled={!apiReady}
            checked={s.bkash_api_enabled === '1'}
            onChange={(e) => set('bkash_api_enabled', e.target.checked ? '1' : '0')}
          />
          স্বয়ংক্রিয় বিকাশ পেমেন্ট চালু
        </label>
      </section>

      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">AI পরামর্শক</p>
        <p className="mt-1 text-sm text-ink-soft">
          {mentorProvider === 'gemini'
            ? 'Google Gemini সংযুক্ত আছে।'
            : mentorProvider === 'workers'
              ? 'Cloudflare Workers AI সংযুক্ত আছে।'
              : 'কোনো AI সংযুক্ত নেই। Cloudflare-এর Variables-এ GEMINI_API_KEY যোগ করুন (aistudio.google.com থেকে বিনামূল্যে পাওয়া যায়), অথবা Bindings-এ "AI" নামে Workers AI যুক্ত করুন।'}
        </p>
        <label className="mt-3 flex items-center gap-2 font-display font-semibold">
          <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s.mentor_enabled === '1'} onChange={(e) => set('mentor_enabled', e.target.checked ? '1' : '0')} />
          AI পরামর্শক চালু
        </label>
        <label className="mt-3 flex items-center gap-3">
          <span className="text-sm text-ink-soft">প্রতিটি ব্যবহারকারী দিনে সর্বোচ্চ</span>
          <input type="number" min={1} max={200} className="field !w-24 !py-2" value={s.mentor_daily_limit} onChange={(e) => set('mentor_daily_limit', e.target.value)} />
          <span className="text-sm text-ink-soft">টি প্রশ্ন</span>
        </label>
        <AiTest />
      </section>

      <section className="bg-white rounded-2xl border border-line p-6">
        <div className="flex items-center justify-between">
          <p className="font-display font-bold text-xl" style={{ color: METHOD.supportkori.color }}>
            SupportKori
          </p>
          <label className="flex items-center gap-2 font-display font-semibold">
            <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s.supportkori_enabled === '1'} onChange={(e) => set('supportkori_enabled', e.target.checked ? '1' : '0')} />
            চালু
          </label>
        </div>
        <label className="block mt-4">
          <span className="text-sm font-semibold text-ink-soft">আপনার SupportKori পাতার লিংক</span>
          <input className="field mt-1" placeholder="https://supportkori.com/আপনার-নাম" value={s.supportkori_url ?? ''} onChange={(e) => set('supportkori_url', e.target.value)} />
        </label>
        <p className="mt-2 text-sm text-ink-soft">
          ক্রেতা এই লিংকে গিয়ে পেমেন্ট করবেন, বার্তায় নিজের ফলাফল কোড লিখবেন, তারপর সাইটে নিজের নাম জমা দেবেন। SupportKori ড্যাশবোর্ডে নাম আর কোড মিলিয়ে “পেমেন্ট” পাতা থেকে অনুমোদন দিন। আপনার মোবাইল নম্বর কোথাও দেখা যাবে না।
        </p>
      </section>

      <section className="bg-white rounded-2xl border border-line p-6">
        <div className="flex items-center justify-between">
          <p className="font-display font-bold text-xl">ইমেইলে যোগাযোগ</p>
          <label className="flex items-center gap-2 font-display font-semibold">
            <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s.email_enabled === '1'} onChange={(e) => set('email_enabled', e.target.checked ? '1' : '0')} />
            চালু
          </label>
        </div>
        <label className="block mt-4">
          <span className="text-sm font-semibold text-ink-soft">যে ঠিকানায় ইমেইল আসবে</span>
          <input type="email" className="field mt-1" value={s.payment_email ?? ''} onChange={(e) => set('payment_email', e.target.value)} />
        </label>
        <p className="mt-2 text-sm text-ink-soft">পেমেন্ট পাতার নিচে “ইমেইলে যোগাযোগ করুন” বোতাম থাকবে। ইমেইলের বিষয়ে ক্রেতার ফলাফল কোড নিজে থেকেই বসে যায়।</p>
      </section>

      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">মন্তব্য ও রেটিং</p>
        <label className="mt-3 flex items-center gap-2 font-display font-semibold">
          <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s.comments_enabled === '1'} onChange={(e) => set('comments_enabled', e.target.checked ? '1' : '0')} />
          ধরনের পাতা আর ফলাফলে মন্তব্য চালু
        </label>
        <label className="mt-3 flex items-center gap-2 font-display font-semibold">
          <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s.comments_moderation === '1'} onChange={(e) => set('comments_moderation', e.target.checked ? '1' : '0')} />
          প্রকাশের আগে অনুমোদন লাগবে
        </label>
        <p className="mt-2 text-sm text-ink-soft">চালু করলে নতুন মন্তব্য “মন্তব্য” পাতায় অপেক্ষমাণ থাকবে, আপনি অনুমোদন দিলে তবেই দেখা যাবে।</p>
      </section>

      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">লাইভ দর্শক</p>
        <label className="mt-3 flex items-center gap-2 font-display font-semibold">
          <input type="checkbox" className="w-5 h-5 accent-indigo" checked={s.live_counter_enabled === '1'} onChange={(e) => set('live_counter_enabled', e.target.checked ? '1' : '0')} />
          ধরনের পাতা আর ফলাফল পাতায় “এই পাতায় এখন X জন” দেখান
        </label>
        <p className="mt-2 text-sm text-ink-soft">বন্ধ থাকলেও “ভিজিটর” পাতায় আপনি সব হিসাব দেখতে পাবেন।</p>
      </section>

      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">পেমেন্ট পাতার নোট</p>
        <textarea
          className="field mt-3 min-h-24"
          value={s.payment_note}
          onChange={(e) => set('payment_note', e.target.value)}
          placeholder="যেমন: রাত ১১টার পর জমা দেওয়া পেমেন্ট পরদিন সকালে যাচাই হবে।"
        />
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button className="btn btn-primary">সেটিংস সংরক্ষণ করুন</button>
        {msg && <span className="text-ink-soft">{msg}</span>}
      </div>

      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">ডেটা ডাউনলোড (CSV)</p>
        <div className="mt-3 flex gap-3">
          <a className="btn btn-ghost !py-2" href={`/api/admin/export?what=payments&token=${encodeURIComponent(token ?? '')}`}>
            পেমেন্টের তালিকা
          </a>
          <a className="btn btn-ghost !py-2" href={`/api/admin/export?what=results&token=${encodeURIComponent(token ?? '')}`}>
            ফলাফলের তালিকা
          </a>
        </div>
      </section>
    </form>
  )
}

// ---------------- shell ----------------
export default function Admin() {
  const { site } = useContent()
  const [authed, setAuthed] = useState(!!adminToken.get())
  const [pending, setPending] = useState(0)
  const nav = useNavigate()

  const refreshPending = useCallback(() => {
    const t = adminToken.get()
    if (!t) return
    api
      .get<Overview>('/api/admin/overview', t)
      .then((o) => setPending(o.pending))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) {
          adminToken.set(null)
          setAuthed(false)
        }
      })
  }, [])

  useEffect(() => {
    if (!authed) return
    refreshPending()
    const i = setInterval(refreshPending, 30000)
    return () => clearInterval(i)
  }, [authed, refreshPending])

  if (!authed) return <Login onDone={() => setAuthed(true)} />

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between px-4 py-2.5 rounded-xl font-display font-semibold ${isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:text-white'}`

  return (
    <div className="min-h-dvh bg-mist md:grid md:grid-cols-[240px_1fr]">
      <aside className="bg-indigo text-white md:min-h-dvh p-4 md:p-5 flex md:flex-col gap-2 md:gap-1 overflow-x-auto">
        <Link to="/" className="hidden md:block font-display font-extrabold text-2xl px-4 py-3 mb-4">
          {site.name}
          <span className="block text-sm font-semibold text-turmeric">অ্যাডমিন প্যানেল</span>
        </Link>
        <NavLink end to="/admin" className={link}>
          সারসংক্ষেপ
        </NavLink>
        <NavLink to="/admin/payments" className={link}>
          পেমেন্ট
          {pending > 0 && <span className="ml-2 rounded-full bg-turmeric text-indigo-deep text-xs px-2 py-0.5">{bn(pending)}</span>}
        </NavLink>
        <NavLink to="/admin/traffic" className={link}>
          ভিজিটর
        </NavLink>
        <NavLink to="/admin/results" className={link}>
          ফলাফল
        </NavLink>
        <NavLink to="/admin/comments" className={link}>
          মন্তব্য
        </NavLink>
        <NavLink to="/admin/content" className={link}>
          কনটেন্ট ও ব্র্যান্ড
        </NavLink>
        <NavLink to="/admin/settings" className={link}>
          সেটিংস
        </NavLink>
        <button
          className="md:mt-auto px-4 py-2.5 text-left text-white/60 hover:text-white font-display font-semibold whitespace-nowrap"
          onClick={() => {
            adminToken.set(null)
            setAuthed(false)
            nav('/admin')
          }}
        >
          লগআউট
        </button>
      </aside>
      <main className="p-5 md:p-8 min-w-0">
        <Routes>
          <Route index element={<OverviewPage />} />
          <Route path="payments" element={<PaymentsPage onChange={refreshPending} />} />
          <Route path="results" element={<ResultsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="comments" element={<CommentsPage />} />
          <Route path="traffic" element={<TrafficPage />} />
          <Route
            path="content"
            element={
              <Suspense fallback={<p className="text-ink-soft">লোড হচ্ছে…</p>}>
                <ContentEditor />
              </Suspense>
            }
          />
        </Routes>
      </main>
    </div>
  )
}
