import { useEffect, useState } from 'react'
import { bn } from '../../shared/site'
import { api, type PublicSettings } from '../lib/api'
import { useContent } from '../lib/content'

type Method = 'bkash' | 'nagad' | 'rocket'

const META: Record<Method, { name: string; color: string; ussd: string; app: string }> = {
  bkash: { name: 'বিকাশ', color: 'var(--color-bkash)', ussd: '*247#', app: 'বিকাশ অ্যাপ' },
  nagad: { name: 'নগদ', color: 'var(--color-nagad)', ussd: '*167#', app: 'নগদ অ্যাপ' },
  rocket: { name: 'রকেট', color: 'var(--color-rocket)', ussd: '*322#', app: 'রকেট অ্যাপ' },
}
const ACTION: Record<string, string> = { personal: 'সেন্ড মানি', agent: 'ক্যাশ আউট', merchant: 'পেমেন্ট' }

/** Payment form: bKash API button (if enabled) + manual Send Money with TrxID */
export function UnlockPanel({ resultId, onSubmitted }: { resultId: string; onSubmitted: () => void }) {
  const { t } = useContent()
  const [settings, setSettings] = useState<PublicSettings | null>(null)
  const [method, setMethod] = useState<Method>('bkash')
  const [sender, setSender] = useState('')
  const [trxId, setTrxId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api
      .get<PublicSettings>('/api/settings')
      .then((s) => {
        setSettings(s)
        const first = (Object.keys(s.methods) as Method[]).find((k) => s.methods[k].enabled)
        if (first) setMethod(first)
      })
      .catch((e) => setError(e.message))
  }, [])

  if (!settings) return <p className="py-10 text-center text-ink-soft">{error || 'লোড হচ্ছে…'}</p>

  const enabled = (Object.keys(settings.methods) as Method[]).filter((k) => settings.methods[k].enabled)
  const m = settings.methods[method]
  const meta = META[method]
  const price = `৳${bn(settings.price)}`

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/api/payments', { resultId, method, sender, trxId })
      onSubmitted()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  async function payWithApi() {
    setBusy(true)
    setError('')
    try {
      const r = await api.post<{ url: string }>('/api/bkash/create', { resultId })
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
    <div>
      <div className="flex items-baseline justify-between">
        <p className="font-display font-bold text-2xl">{t('unlock.total')}</p>
        <p className="font-display font-extrabold text-4xl text-indigo">{price}</p>
      </div>

      <ul className="mt-4 rounded-2xl bg-mist p-4 space-y-1.5 text-sm">
        {t('unlock.items')
          .split('\n')
          .filter(Boolean)
          .map((x) => (
            <li key={x} className="flex gap-2">
              <svg className="mt-1 shrink-0" width="14" height="14" viewBox="0 0 20 20" aria-hidden>
                <circle cx="10" cy="10" r="9" fill="#2FA37A" />
                <path d="M6 10.2l2.6 2.6 5-5.2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              {x}
            </li>
          ))}
      </ul>

      {settings.bkashApi && (
        <div className="mt-6">
          <button className="btn w-full text-white text-lg" style={{ background: META.bkash.color }} onClick={payWithApi} disabled={busy}>
            {t('unlock.api')}
          </button>
          <p className="text-sm text-ink-soft mt-2 text-center">{t('unlock.apiNote')}</p>
          <div className="flex items-center gap-3 my-6 text-ink-soft text-sm">
            <span className="flex-1 h-px bg-line" />
            {t('unlock.or')}
            <span className="flex-1 h-px bg-line" />
          </div>
        </div>
      )}

      {enabled.length === 0 ? (
        <p className="mt-6 text-ink-soft">{t('unlock.none')}</p>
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
                style={method === k ? { borderColor: META[k].color, background: META[k].color, color: '#fff' } : { borderColor: 'var(--color-line)', color: META[k].color }}
              >
                {META[k].name}
              </button>
            ))}
          </div>

          <ol className="mt-6 space-y-4">
            <li className="flex gap-3">
              <span className="font-display font-extrabold text-xl w-6 shrink-0" style={{ color: meta.color }}>
                ১
              </span>
              <span>{t('unlock.step1', { app: meta.app, ussd: meta.ussd, action: ACTION[m.type] ?? 'সেন্ড মানি' })}</span>
            </li>
            <li className="flex gap-3">
              <span className="font-display font-extrabold text-xl w-6 shrink-0" style={{ color: meta.color }}>
                ২
              </span>
              <span className="flex-1 min-w-0">
                {t('unlock.step2', { price })}
                <span className="mt-2 flex items-center gap-2 rounded-xl bg-mist px-4 py-2.5">
                  <span className="font-display font-bold text-xl tracking-wider flex-1">{m.number}</span>
                  <button type="button" className="text-sm font-display font-bold text-indigo" onClick={copyNumber}>
                    {copied ? 'কপি হয়েছে' : 'কপি'}
                  </button>
                </span>
                <span className="block text-sm text-ink-soft mt-1">{t('unlock.reference', { code: resultId })}</span>
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-display font-extrabold text-xl w-6 shrink-0" style={{ color: meta.color }}>
                ৩
              </span>
              <span>{t('unlock.step3')}</span>
            </li>
          </ol>

          {settings.note && <p className="mt-5 rounded-xl bg-mist px-4 py-3 text-sm">{settings.note}</p>}

          <label className="block mt-6">
            <span className="font-display font-semibold">{t('unlock.sender')}</span>
            <input className="field mt-1.5" inputMode="tel" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="01XXXXXXXXX" required />
          </label>
          <label className="block mt-4">
            <span className="font-display font-semibold">{t('unlock.trx')}</span>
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
            {busy ? t('unlock.submitting') : t('unlock.submit')}
          </button>
          <p className="mt-3 text-sm text-ink-soft text-center">{t('unlock.footnote')}</p>
        </form>
      )}
    </div>
  )
}
