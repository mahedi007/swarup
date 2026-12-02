import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { ResultPayload } from '../../shared/report'
import { bn } from '../../shared/site'
import { TYPE_BY_CODE } from '../../shared/types'
import { Emblem } from '../components/Emblem'
import { CHAPTERS } from '../components/PremiumReport'
import { api, type PublicSettings } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'

type Method = 'bkash' | 'nagad' | 'rocket'

const META: Record<Method, { name: string; color: string; ussd: string; app: string }> = {
  bkash: { name: 'বিকাশ', color: 'var(--color-bkash)', ussd: '*247#', app: 'বিকাশ অ্যাপ' },
  nagad: { name: 'নগদ', color: 'var(--color-nagad)', ussd: '*167#', app: 'নগদ অ্যাপ' },
  rocket: { name: 'রকেট', color: 'var(--color-rocket)', ussd: '*322#', app: 'রকেট অ্যাপ' },
}

const ACTION: Record<string, string> = { personal: 'সেন্ড মানি', agent: 'ক্যাশ আউট', merchant: 'পেমেন্ট' }

export default function Unlock() {
  usePageTitle('পূর্ণ রিপোর্ট খুলুন')
  const { id = '' } = useParams()
  const nav = useNavigate()
  const [result, setResult] = useState<ResultPayload | null>(null)
  const [settings, setSettings] = useState<PublicSettings | null>(null)
  const [method, setMethod] = useState<Method>('bkash')
  const [sender, setSender] = useState('')
  const [trxId, setTrxId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.get<ResultPayload>(`/api/results/${id}`).then(setResult).catch((e) => setError(e.message))
    api
      .get<PublicSettings>('/api/settings')
      .then((s) => {
        setSettings(s)
        const first = (Object.keys(s.methods) as Method[]).find((k) => s.methods[k].enabled)
        if (first) setMethod(first)
      })
      .catch((e) => setError(e.message))
  }, [id])

  if (result?.premium) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display font-bold text-3xl text-indigo">এই রিপোর্টটি আগেই খোলা হয়েছে</h1>
        <Link to={`/result/${id}`} className="btn btn-primary mt-6">
          রিপোর্ট দেখুন
        </Link>
      </div>
    )
  }

  if (!settings || !result) {
    return <div className="py-32 text-center text-ink-soft font-display text-xl">{error || 'লোড হচ্ছে…'}</div>
  }

  const type = TYPE_BY_CODE[result.type]
  const m = settings.methods[method]
  const meta = META[method]
  const enabled = (Object.keys(settings.methods) as Method[]).filter((k) => settings.methods[k].enabled)
  const pending = result.payment?.status === 'pending'

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/api/payments', { resultId: id, method, sender, trxId })
      nav(`/result/${id}#report`)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  async function payWithApi() {
    setBusy(true)
    setError('')
    try {
      const r = await api.post<{ url: string }>('/api/bkash/create', { resultId: id })
      location.href = r.url
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(m.number)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="bg-mist min-h-[70vh]">
      <div className="mx-auto max-w-5xl px-5 py-12 grid md:grid-cols-[1fr_1.15fr] gap-10 items-start">
        <div>
          <Link to={`/result/${id}`} className="text-ink-soft hover:text-indigo font-display font-semibold">
            ফলাফলে ফিরে যান
          </Link>
          <div className="mt-6 flex items-center gap-4">
            <Emblem code={result.code} size={80} />
            <div>
              <p className="font-display font-extrabold text-3xl text-indigo leading-tight">{type.name}</p>
              <p className="text-ink-soft">{result.code}, পূর্ণ রিপোর্ট</p>
            </div>
          </div>
          <p className="mt-8 font-display font-bold text-lg">রিপোর্টে যা থাকছে</p>
          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2">
            {CHAPTERS.map((c) => (
              <li key={c.id} className="flex gap-2.5 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-agree" />
                {c.title}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-ink-soft">একবার পেমেন্টে রিপোর্টটি স্থায়ীভাবে খোলা থাকবে। লিংক থাকলে যেকোনো ডিভাইস থেকে দেখতে পারবেন, PDF হিসেবেও রাখতে পারবেন।</p>
        </div>

        <div className="bg-white rounded-[28px] border border-line p-6 sm:p-8">
          <div className="flex items-baseline justify-between">
            <p className="font-display font-bold text-2xl">মোট</p>
            <p className="font-display font-extrabold text-4xl text-indigo">৳{bn(settings.price)}</p>
          </div>

          {pending ? (
            <div className="mt-6 rounded-2xl bg-[#fffaf0] border-2 border-dashed border-turmeric p-5">
              <p className="font-display font-bold">একটি পেমেন্ট যাচাইয়ের অপেক্ষায় আছে</p>
              <p className="text-ink-soft mt-1">TrxID {result.payment?.trxId} যাচাই হলে রিপোর্ট খুলে যাবে।</p>
              <Link to={`/result/${id}`} className="btn btn-primary mt-4">
                ফলাফলে ফিরে যান
              </Link>
            </div>
          ) : (
            <>
              {settings.bkashApi && (
                <div className="mt-6">
                  <button className="btn w-full text-white text-lg" style={{ background: META.bkash.color }} onClick={payWithApi} disabled={busy}>
                    বিকাশ দিয়ে সরাসরি পেমেন্ট করুন
                  </button>
                  <p className="text-sm text-ink-soft mt-2 text-center">বিকাশের নিরাপদ পাতায় পিন দিলেই রিপোর্ট সঙ্গে সঙ্গে খুলে যাবে।</p>
                  <div className="flex items-center gap-3 my-6 text-ink-soft text-sm">
                    <span className="flex-1 h-px bg-line" />
                    অথবা নিজে টাকা পাঠিয়ে
                    <span className="flex-1 h-px bg-line" />
                  </div>
                </div>
              )}

              {enabled.length === 0 ? (
                <p className="mt-6 text-ink-soft">এই মুহূর্তে কোনো পেমেন্ট মাধ্যম চালু নেই। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
              ) : (
                <form onSubmit={submit}>
                  <div className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${enabled.length}, 1fr)` }} role="tablist">
                    {enabled.map((k) => (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={method === k}
                        key={k}
                        onClick={() => setMethod(k)}
                        className="rounded-2xl border-2 py-3 font-display font-bold text-lg transition-colors"
                        style={
                          method === k
                            ? { borderColor: META[k].color, background: META[k].color, color: '#fff' }
                            : { borderColor: 'var(--color-line)', color: META[k].color }
                        }
                      >
                        {META[k].name}
                      </button>
                    ))}
                  </div>

                  <ol className="mt-6 space-y-4">
                    <li className="flex gap-3">
                      <span className="font-display font-extrabold text-xl w-6" style={{ color: meta.color }}>১</span>
                      <span>
                        {meta.app} খুলুন অথবা <b>{meta.ussd}</b> ডায়াল করুন, তারপর <b>{ACTION[m.type] ?? 'সেন্ড মানি'}</b> বেছে নিন।
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-display font-extrabold text-xl w-6" style={{ color: meta.color }}>২</span>
                      <span className="flex-1">
                        এই নম্বরে <b>৳{bn(settings.price)}</b> পাঠান:
                        <span className="mt-2 flex items-center gap-2 rounded-xl bg-mist px-4 py-2.5">
                          <span className="font-display font-bold text-xl tracking-wider flex-1">{m.number}</span>
                          <button type="button" className="text-sm font-display font-bold text-indigo" onClick={copyNumber}>
                            {copied ? 'কপি হয়েছে' : 'কপি'}
                          </button>
                        </span>
                        <span className="block text-sm text-ink-soft mt-1">
                          রেফারেন্সে লিখুন: <b>{id}</b>
                        </span>
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="font-display font-extrabold text-xl w-6" style={{ color: meta.color }}>৩</span>
                      <span>পেমেন্টের পর মেসেজে পাওয়া ট্রানজেকশন আইডি (TrxID) নিচে লিখুন।</span>
                    </li>
                  </ol>

                  {settings.note && <p className="mt-5 rounded-xl bg-mist px-4 py-3 text-sm">{settings.note}</p>}

                  <label className="block mt-6">
                    <span className="font-display font-semibold">যে নম্বর থেকে পাঠিয়েছেন</span>
                    <input className="field mt-1.5" inputMode="tel" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="01XXXXXXXXX" required />
                  </label>
                  <label className="block mt-4">
                    <span className="font-display font-semibold">ট্রানজেকশন আইডি (TrxID)</span>
                    <input
                      className="field mt-1.5 uppercase tracking-wider"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="যেমন: 9KD7X2LMQ4"
                      autoCapitalize="characters"
                      required
                    />
                  </label>

                  {error && <p className="mt-4 rounded-xl bg-red-50 text-red-700 px-4 py-3">{error}</p>}

                  <button className="btn btn-primary w-full mt-6 text-lg" disabled={busy}>
                    {busy ? 'জমা হচ্ছে…' : 'পেমেন্টের তথ্য জমা দিন'}
                  </button>
                  <p className="mt-3 text-sm text-ink-soft text-center">তথ্য মিলিয়ে দেখার পর রিপোর্ট খুলে দেওয়া হবে। ভুল বা ভুয়া ট্রানজেকশন আইডি বাতিল করা হয়।</p>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
