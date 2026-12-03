import { useEffect, useState } from 'react'
import { bn } from '../../shared/site'
import { api, type PublicSettings } from '../lib/api'
import { useContent } from '../lib/content'

type Wallet = 'bkash' | 'nagad' | 'rocket'
type Method = Wallet | 'supportkori'

const META: Record<Wallet, { name: string; color: string; ussd: string; app: string }> = {
  bkash: { name: 'বিকাশ', color: 'var(--color-bkash)', ussd: '*247#', app: 'বিকাশ অ্যাপ' },
  nagad: { name: 'নগদ', color: 'var(--color-nagad)', ussd: '*167#', app: 'নগদ অ্যাপ' },
  rocket: { name: 'রকেট', color: 'var(--color-rocket)', ussd: '*322#', app: 'রকেট অ্যাপ' },
}
const SK = { name: 'SupportKori', color: '#2E7D6B' }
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
  const [codeCopied, setCodeCopied] = useState(false)

  useEffect(() => {
    api
      .get<PublicSettings>('/api/settings')
      .then((s) => {
        setSettings(s)
        const first = (Object.keys(s.methods) as Wallet[]).find((k) => s.methods[k].enabled)
        if (first) setMethod(first)
        else if (s.supportkori) setMethod('supportkori')
      })
      .catch((e) => setError(e.message))
  }, [])

  if (!settings) return <p className="py-10 text-center text-ink-soft">{error || 'লোড হচ্ছে…'}</p>

  const price = `৳${bn(settings.price)}`
  const enabled: Method[] = [...(Object.keys(settings.methods) as Wallet[]).filter((k) => settings.methods[k].enabled), ...(settings.supportkori ? (['supportkori'] as const) : [])]
  const isSK = method === 'supportkori'
  const m = isSK ? { enabled: true, number: '', type: 'personal', qr: null } : settings.methods[method]
  const meta = isSK ? { ...SK, ussd: '', app: '' } : META[method]
  const label = (k: Method) => (k === 'supportkori' ? SK : META[k])
  const mail = settings.email
    ? `mailto:${settings.email}?subject=${encodeURIComponent(`পূর্ণ রিপোর্ট আনলক — কোড ${resultId}`)}&body=${encodeURIComponent(t('unlock.mailBody', { code: resultId, price }))}`
    : null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/api/payments', { resultId, method, sender, trxId: isSK ? '' : trxId })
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
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(resultId)
      setCodeCopied(true)
      setTimeout(() => setCodeCopied(false), 1800)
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
          <div className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(enabled.length, 2)}, 1fr)` }} role="tablist">
            {enabled.map((k) => (
              <button
                type="button"
                role="tab"
                aria-selected={method === k}
                key={k}
                onClick={() => setMethod(k)}
                className="rounded-2xl border-2 py-3 px-1 font-display font-bold text-lg transition-colors truncate"
                style={method === k ? { borderColor: label(k).color, background: label(k).color, color: '#fff' } : { borderColor: 'var(--color-line)', color: label(k).color }}
              >
                {label(k).name}
              </button>
            ))}
          </div>

          {isSK ? (
            <ol className="mt-6 space-y-4">
              <li className="flex gap-3">
                <span className="font-display font-extrabold text-xl w-6 shrink-0" style={{ color: SK.color }}>
                  ১
                </span>
                <span className="flex-1 min-w-0">
                  {t('unlock.sk1', { price })}
                  <span className="mt-2 flex items-center gap-2 rounded-xl bg-mist px-4 py-2.5">
                    <span className="flex-1">
                      <span className="block text-xs text-ink-soft">{t('unlock.sk.code')}</span>
                      <span className="font-display font-bold text-xl tracking-wider">{resultId}</span>
                    </span>
                    <button type="button" className="text-sm font-display font-bold text-indigo" onClick={copyCode}>
                      {codeCopied ? 'কপি হয়েছে' : 'কপি'}
                    </button>
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-display font-extrabold text-xl w-6 shrink-0" style={{ color: SK.color }}>
                  ২
                </span>
                <span className="flex-1 min-w-0">
                  {t('unlock.sk2')}
                  <a href={settings.supportkori!} target="_blank" rel="noopener noreferrer" className="btn w-full mt-3 text-white" style={{ background: SK.color }}>
                    {t('unlock.sk.open')}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4" />
                    </svg>
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-display font-extrabold text-xl w-6 shrink-0" style={{ color: SK.color }}>
                  ৩
                </span>
                <span>{t('unlock.sk3')}</span>
              </li>
            </ol>
          ) : (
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
                {t(m.number ? 'unlock.step2' : 'unlock.step2qr', { price })}
                {m.qr && (
                  <span className="mt-3 flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-mist p-4">
                    <img src={m.qr} alt={`${meta.name} QR কোড`} className="w-44 h-44 rounded-xl bg-white p-2 object-contain shrink-0" />
                    <span className="text-sm text-ink-soft">
                      {t('unlock.qrHelp', { app: meta.app })}
                      <a href={m.qr} download={`${method}-qr.png`} className="mt-3 flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2 font-display font-bold text-ink">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />
                        </svg>
                        {t('unlock.qrSave')}
                      </a>
                    </span>
                  </span>
                )}
                {m.number && (
                  <span className="mt-2 flex items-center gap-2 rounded-xl bg-mist px-4 py-2.5">
                    <span className="font-display font-bold text-xl tracking-wider flex-1">{m.number}</span>
                    <button type="button" className="text-sm font-display font-bold text-indigo" onClick={copyNumber}>
                      {copied ? 'কপি হয়েছে' : 'কপি'}
                    </button>
                  </span>
                )}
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
          )}

          {settings.note && <p className="mt-5 rounded-xl bg-mist px-4 py-3 text-sm">{settings.note}</p>}

          {isSK ? (
            <label className="block mt-6">
              <span className="font-display font-semibold">{t('unlock.sk.name')}</span>
              <input className="field mt-1.5" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="যেমন: রাইসা আহমেদ" maxLength={60} required />
            </label>
          ) : (
          <>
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
          </>
          )}

          {error && <p className="mt-4 rounded-xl bg-red-50 text-red-700 px-4 py-3">{error}</p>}

          <button className="btn btn-primary w-full mt-6 text-lg" disabled={busy}>
            {busy ? t('unlock.submitting') : t('unlock.submit')}
          </button>
          <p className="mt-3 text-sm text-ink-soft text-center">{t('unlock.footnote')}</p>
        </form>
      )}

      {mail && (
        <div className="mt-6 rounded-2xl border border-line p-4 flex flex-wrap items-center gap-3">
          <span className="flex-1 min-w-[180px] text-sm">
            <b className="block text-ink">{t('unlock.mail.title')}</b>
            <span className="text-ink-soft">{t('unlock.mail.text')}</span>
          </span>
          <a href={mail} className="btn btn-ghost !py-2 text-sm">
            {t('unlock.mail.cta')}
          </a>
        </div>
      )}
    </div>
  )
}
