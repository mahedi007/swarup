import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { bn } from '../../shared/site'
import { api, ApiError } from '../lib/api'
import { useContent } from '../lib/content'

interface CommentItem {
  id: string
  name: string
  body: string
  rating: number
  reply: string | null
  createdAt: number
  verified: boolean
}
interface CommentList {
  enabled: boolean
  moderated: boolean
  items: CommentItem[]
  more: boolean
  count: number
  average: number
  breakdown: number[]
}

function Star({ filled, size = 22 }: { filled: number; size?: number }) {
  // filled: 0..1
  const id = `s${Math.round(filled * 100)}`
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id={id}>
          <stop offset={filled} stopColor="#F2B233" />
          <stop offset={filled} stopColor="#E4E2EA" />
        </linearGradient>
      </defs>
      <path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.2l-5.8 3.2 1.2-6.5L2.6 9.4l6.5-.8z" fill={`url(#${id})`} />
    </svg>
  )
}

function Stars({ value, size }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" aria-label={`৫-এর মধ্যে ${bn(value)}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={size} filled={Math.max(0, Math.min(1, value - i))} />
      ))}
    </span>
  )
}

const LEVEL = ['একদম মেলেনি', 'অল্প মিলেছে', 'মোটামুটি', 'বেশ মিলেছে', 'হুবহু আমি']

const when = (ms: number) => new Date(ms).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })

/** Ratings and comments for a type. Shown on type pages and under results. */
export function Comments({ code, resultId }: { code: string; resultId?: string }) {
  const { t, typeBy, groups } = useContent()
  const type = typeBy[code]
  const g = groups[type?.group ?? 'thinker']
  const [data, setData] = useState<CommentList | null>(null)
  const [page, setPage] = useState(0)
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [name, setName] = useState('')
  const [body, setBody] = useState('')
  const [trap, setTrap] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(
    (p: number) => {
      api
        .get<CommentList>(`/api/comments?type=${code}&page=${p}`)
        .then((r) => setData((prev) => (p > 0 && prev ? { ...r, items: [...prev.items, ...r.items] } : r)))
        .catch(() => {})
    },
    [code],
  )
  useEffect(() => {
    setPage(0)
    load(0)
  }, [load])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setMsg(null)
    if (!rating) {
      setMsg({ ok: false, text: '১ থেকে ৫ তারার মধ্যে একটি রেটিং দিন।' })
      return
    }
    setBusy(true)
    try {
      const r = await api.post<{ status: string }>('/api/comments', { type: code, resultId, name, body, rating, website: trap })
      setMsg({ ok: true, text: r.status === 'pending' ? t('comments.form.pending') : t('comments.form.done') })
      setBody('')
      setRating(0)
      setPage(0)
      load(0)
    } catch (err) {
      setMsg({ ok: false, text: (err as ApiError).message })
    } finally {
      setBusy(false)
    }
  }

  if (!type) return null
  const total = data?.count ?? 0
  const shown = hover || rating

  return (
    <section id="comments" className="scroll-mt-32 mx-auto max-w-6xl px-5 py-16 no-print">
      <h2 className="font-extrabold text-3xl sm:text-4xl text-ink">{t('comments.title', { type: type.name })}</h2>
      <p className="mt-2 text-ink-soft max-w-[60ch]">{t('comments.sub')}</p>

      <div className="mt-8 grid lg:grid-cols-[320px_1fr] gap-10 items-start">
        {/* summary + form */}
        <div className="lg:sticky lg:top-24 space-y-6">
          <div className="rounded-3xl border border-line p-6">
            <div className="flex items-center gap-4">
              <span className="font-extrabold text-5xl text-ink">{bn(data?.average ? data.average.toFixed(1) : '০')}</span>
              <span>
                <Stars value={data?.average ?? 0} />
                <span className="block text-sm text-ink-soft mt-1">{t('comments.avg', { count: bn(total) })}</span>
              </span>
            </div>
            <div className="mt-4 space-y-1.5">
              {(data?.breakdown ?? [0, 0, 0, 0, 0]).map((n, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className="w-4 text-ink-soft">{bn(5 - i)}</span>
                  <span className="flex-1 h-2 rounded-full bg-mist overflow-hidden">
                    <span className="block h-full rounded-full" style={{ width: total ? `${(n / total) * 100}%` : 0, background: '#F2B233' }} />
                  </span>
                  <span className="w-8 text-right text-ink-soft">{bn(n)}</span>
                </div>
              ))}
            </div>
          </div>

          {data && !data.enabled ? (
            <p className="rounded-3xl bg-mist p-6 text-ink-soft">{t('comments.off')}</p>
          ) : (
            <form onSubmit={submit} className="rounded-3xl p-6" style={{ background: g.soft }}>
              <p className="font-extrabold text-xl text-ink">{t('comments.form.title')}</p>
              <p className="mt-3 text-sm font-semibold text-ink-soft">{t('comments.form.rating')}</p>
              <div className="mt-1 flex items-center gap-1" onMouseLeave={() => setHover(0)} role="radiogroup">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${bn(n)} তারা`}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setRating(n)}
                    className="p-0.5 rounded focus-visible:outline-2"
                  >
                    <Star size={30} filled={shown >= n ? 1 : 0} />
                  </button>
                ))}
              </div>
              <p className="h-5 text-sm font-semibold" style={{ color: g.deep }}>
                {shown ? LEVEL[shown - 1] : ''}
              </p>
              <input className="field mt-3 !bg-white" placeholder={t('comments.form.name')} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required />
              <textarea className="field mt-3 min-h-28 !bg-white" placeholder={t('comments.form.body')} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1200} required />
              <input className="hidden" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" aria-hidden />
              <button className="btn btn-primary w-full mt-4" disabled={busy} style={{ background: g.color }}>
                {busy ? 'পাঠানো হচ্ছে…' : t('comments.form.submit')}
              </button>
              {msg && <p className={`mt-3 text-sm font-semibold ${msg.ok ? 'text-agree' : 'text-red-700'}`}>{msg.text}</p>}
            </form>
          )}
        </div>

        {/* list */}
        <div>
          {data && data.items.length === 0 && <p className="rounded-3xl border-2 border-dashed border-line p-10 text-center text-ink-soft">{t('comments.empty')}</p>}
          <ul className="divide-y divide-line">
            {data?.items.map((c) => (
              <li key={c.id} className="py-6 first:pt-0">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full grid place-items-center font-extrabold text-white shrink-0" style={{ background: g.color }}>
                    {Array.from(c.name.trim())[0]}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-ink">
                      {c.name}
                      {c.verified && (
                        <span className="ml-2 align-middle text-xs font-semibold rounded-full px-2 py-0.5" style={{ background: g.soft, color: g.deep }}>
                          ✓ {t('comments.verified', { type: code })}
                        </span>
                      )}
                    </span>
                    <span className="text-sm text-ink-soft">{when(c.createdAt)}</span>
                  </span>
                  <span className="ml-auto">
                    <Stars value={c.rating} size={18} />
                  </span>
                </div>
                <p className="mt-3 text-lg whitespace-pre-line">{c.body}</p>
                {c.reply && (
                  <div className="mt-3 ml-4 border-l-4 pl-4" style={{ borderColor: g.color }}>
                    <p className="text-sm font-bold" style={{ color: g.deep }}>
                      {t('comments.reply')}
                    </p>
                    <p className="text-ink-soft">{c.reply}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {data?.more && (
            <button
              className="btn btn-ghost mt-4"
              onClick={() => {
                const n = page + 1
                setPage(n)
                load(n)
              }}
            >
              {t('comments.more')}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
