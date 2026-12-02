import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { ResultPayload } from '../../shared/report'
import { bn } from '../../shared/site'
import type { PType } from '../../shared/types'
import { Character } from '../components/Character'
import { Modal } from '../components/Modal'
import { PremiumReportView, useChapters } from '../components/PremiumReport'
import { TraitBars } from '../components/TraitBars'
import { UnlockPanel } from '../components/UnlockPanel'
import { api, ApiError, type PublicSettings } from '../lib/api'
import { useContent } from '../lib/content'
import { myResults } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

function LockIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="2.2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  )
}

/** Blurred stand-in for the premium report. Uses only free text, so nothing paid is exposed. */
function BlurredReport({ type, name }: { type: PType; name: string }) {
  const chapters = useChapters()
  const pool = [
    ...type.overview,
    ...type.strengths.map((s) => `${s.title}: ${s.text} ${s.text}`),
    ...type.weaknesses.map((s) => `${s.title}: ${s.text} ${s.text}`),
    `${name} হিসেবে আপনার সম্পর্ক, কাজ আর দৈনন্দিন সিদ্ধান্তে এই বৈশিষ্ট্যগুলো কীভাবে প্রকাশ পায়, তার বিস্তারিত বিশ্লেষণ।`,
  ]
  return (
    <div aria-hidden className="p-6 sm:p-10 space-y-10 select-none pointer-events-none">
      {chapters.slice(0, 7).map((c, i) => (
        <div key={c.id}>
          <p className="font-display font-bold text-[1.7rem] text-indigo blur-[3px]">{c.title}</p>
          <p className="mt-3 text-lg locked-text">{pool[i % pool.length]}</p>
          {i % 2 === 0 && <p className="mt-3 text-lg locked-text">{pool[(i + 3) % pool.length]}</p>}
          {i === 2 && (
            <ul className="mt-4 space-y-2 locked-text">
              {type.careers.slice(0, 4).map((c2) => (
                <li key={c2}>— {c2}, আপনার স্বভাবের সাথে যেভাবে মেলে</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

export default function Result() {
  const { id = '' } = useParams()
  const [search] = useSearchParams()
  const { t, typeBy, groups, strategies } = useContent()
  const chapters = useChapters()
  const [data, setData] = useState<ResultPayload | null>(null)
  const [error, setError] = useState('')
  const [price, setPrice] = useState(100)
  const [copied, setCopied] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const type = data ? typeBy[data.type] : null
  usePageTitle(type ? `${type.name} (${data!.code})` : undefined)

  const load = useCallback(() => {
    api
      .get<ResultPayload>(`/api/results/${id}`)
      .then((r) => {
        setData(r)
        myResults.add({ id: r.id, code: r.code, at: r.createdAt })
      })
      .catch((e: ApiError) => setError(e.message))
  }, [id])

  useEffect(() => {
    load()
    api
      .get<PublicSettings>('/api/settings')
      .then((s) => setPrice(s.price))
      .catch(() => {})
  }, [load])

  // keep checking while a payment is waiting for review
  useEffect(() => {
    if (data?.payment?.status !== 'pending' || data.premium) return
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [data, load])

  if (error)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display font-bold text-3xl text-indigo">ফলাফলটি পাওয়া গেল না</h1>
        <p className="mt-3 text-ink-soft">{error} লিংকটি ঠিকমতো কপি হয়েছে কি না দেখুন, অথবা নতুন করে পরীক্ষা দিন।</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link to="/me" className="btn btn-ghost">
            {t('nav.me')}
          </Link>
          <Link to="/test" className="btn btn-primary">
            {t('nav.cta')}
          </Link>
        </div>
      </div>
    )

  if (!data || !type) return <div className="py-32 text-center text-ink-soft font-display text-xl">ফলাফল আনা হচ্ছে…</div>

  const g = groups[type.group]
  const strategy = strategies[`${data.traits[0].letter}${data.identity}`]
  const payState = search.get('payment')
  const shareUrl = `${location.origin}/types/${data.type.toLowerCase()}`
  const shareText = t('result.share.text', { type: type.name, code: data.code })
  const pending = data.payment?.status === 'pending' ? data.payment : null
  const rejected = data.payment?.status === 'rejected' ? data.payment : null

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  const priceLabel = `৳${bn(price)}`

  const LockCard = ({ compact = false }: { compact?: boolean }) =>
    pending ? (
      <div className={`bg-white rounded-[28px] border-2 border-dashed border-turmeric text-left ${compact ? 'p-5' : 'p-7'}`}>
        <p className="font-display font-bold text-xl">{t('result.pending.title')}</p>
        <p className="mt-2 text-ink-soft">{t('result.pending.text', { trx: pending.trxId })}</p>
      </div>
    ) : (
      <div className={`bg-white rounded-[28px] border border-line text-center shadow-[0_28px_70px_-24px_rgba(29,32,69,0.45)] ${compact ? 'p-5' : 'p-7 sm:p-8'}`}>
        <span className="mx-auto grid place-items-center w-14 h-14 rounded-full text-white" style={{ background: g.color }}>
          <LockIcon />
        </span>
        <p className="mt-4 font-display font-extrabold text-2xl text-indigo">{t('result.lock.title')}</p>
        <p className="mt-2 text-ink-soft">{t('result.lock.text')}</p>
        {rejected && (
          <p className="mt-4 rounded-xl bg-red-50 text-red-700 px-4 py-3 text-sm text-left">
            {t('result.rejected', { trx: rejected.trxId, reason: rejected.note ? `: ${rejected.note}` : '' })}
          </p>
        )}
        <p className="mt-5 font-display">
          <span className="text-4xl font-extrabold text-ink">{priceLabel}</span> <span className="text-ink-soft">{t('result.lock.once')}</span>
        </p>
        <button className="btn btn-primary w-full mt-5 text-lg !py-4" onClick={() => setPayOpen(true)}>
          {t('result.lock.cta')}
        </button>
      </div>
    )

  return (
    <div>
      {payState === 'success' && data.premium && <p className="bg-agree text-white text-center py-3 font-display font-semibold no-print">{t('result.paid')}</p>}
      {(payState === 'failed' || payState === 'cancel') && !data.premium && (
        <p className="bg-red-600 text-white text-center py-3 font-display font-semibold no-print">পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন অথবা ম্যানুয়াল পদ্ধতিতে পেমেন্ট করুন।</p>
      )}

      {/* hero */}
      <section style={{ background: g.soft }}>
        <div className="mx-auto max-w-6xl px-5 py-10 md:py-14 flex flex-col md:flex-row items-center gap-6 md:gap-12">
          <Character code={data.code} size={240} bg={false} className="shrink-0 w-48 h-48 md:w-60 md:h-60" />
          <div className="text-center md:text-left">
            <p className="font-display font-semibold text-lg" style={{ color: g.deep }}>
              {data.name ? t('result.labelNamed', { name: data.name }) : t('result.label')}
            </p>
            <h1 className="font-display font-extrabold text-[3rem] sm:text-[4.2rem] leading-[1.05] mt-1" style={{ color: g.deep }}>
              {type.name}
            </h1>
            <p className="mt-2 font-display font-bold text-2xl text-ink">
              {data.code} <span className="font-semibold text-ink-soft text-xl">{type.nameEn}</span>
            </p>
            <p className="mt-3 text-lg max-w-[46ch]">{type.tagline}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-12 grid lg:grid-cols-[1fr_320px] gap-12">
        <div className="min-w-0">
          <section>
            <h2 className="font-display font-bold text-3xl text-indigo">{t('result.traits.title')}</h2>
            <p className="mt-2 text-ink-soft">{t('result.traits.sub')}</p>
            <div className="mt-8">
              <TraitBars traits={data.traits} />
            </div>
          </section>

          <section className="mt-16">
            <h2 className="font-display font-bold text-3xl text-indigo">{t('result.intro.title', { type: type.name })}</h2>
            <div className="mt-4 prose-bn text-lg">
              {type.overview.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section className="mt-14 grid sm:grid-cols-2 gap-6">
            <div className="rounded-[24px] p-6 bg-[#eef8f2]">
              <h3 className="font-display font-bold text-2xl text-agree">{t('result.strengths')}</h3>
              <ul className="mt-4 space-y-3">
                {type.strengths.map((s, i) => (
                  <li key={i}>
                    <b className="font-display text-lg">{s.title}</b>
                    <p className="text-ink-soft">{s.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[24px] p-6 bg-[#f3f0fb]">
              <h3 className="font-display font-bold text-2xl text-disagree">{t('result.weaknesses')}</h3>
              <ul className="mt-4 space-y-3">
                {type.weaknesses.map((s, i) => (
                  <li key={i}>
                    <b className="font-display text-lg">{s.title}</b>
                    <p className="text-ink-soft">{s.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-14">
            <h2 className="font-display font-bold text-2xl text-indigo">{t('result.careers')}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {type.careers.map((c) => (
                <span key={c} className="px-4 py-1.5 rounded-full border-2 font-display font-semibold" style={{ borderColor: g.color, color: g.deep }}>
                  {c}
                </span>
              ))}
            </div>
            {strategy && (
              <p className="mt-6 text-ink-soft">
                {t('result.strategy')}: <b className="text-ink font-display">{strategy.name}</b> ({strategy.letters})
              </p>
            )}
          </section>

          {/* premium */}
          <section className="mt-16 print-break scroll-mt-24" id="report">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-indigo">{t('result.report.title')}</h2>
              {data.premium && (
                <button className="btn btn-ghost no-print" onClick={() => window.print()}>
                  {t('result.print')}
                </button>
              )}
            </div>
            {data.report ? (
              <PremiumReportView report={data.report} type={data.type} />
            ) : (
              <div className="relative rounded-[28px] border border-line overflow-clip bg-white">
                <BlurredReport type={type} name={type.name} />
                <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/55 to-white/90" />
                <div className="absolute inset-0 px-4 pt-10 sm:pt-16">
                  <div className="sticky top-24 mx-auto max-w-md">
                    <LockCard />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* sidebar */}
        <aside className="no-print">
          <div className="lg:sticky lg:top-24 space-y-6">
            {data.premium ? (
              <nav className="rounded-[24px] border border-line p-5" aria-label={t('result.toc')}>
                <p className="font-display font-bold text-lg mb-2">{t('result.toc')}</p>
                <ul className="space-y-1">
                  {chapters.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} className="block py-1 text-ink-soft hover:text-indigo">
                        {c.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <div className="rounded-[24px] border border-line p-5">
              <p className="font-display font-bold text-lg">{t('result.share.title')}</p>
              <p className="text-sm text-ink-soft mt-1">
                {t('result.share.code')}: <b className="text-ink tracking-wide">{data.id}</b>
              </p>
              <div className="mt-4 grid gap-2">
                <button className="btn btn-ghost !py-2.5" onClick={copyLink}>
                  {copied ? 'লিংক কপি হয়েছে' : t('result.share.copy')}
                </button>
                <a
                  className="btn btn-ghost !py-2.5"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`}
                >
                  {t('result.share.fb')}
                </a>
                <a className="btn btn-ghost !py-2.5" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}>
                  {t('result.share.wa')}
                </a>
              </div>
              <p className="mt-3 text-xs text-ink-soft">{t('result.share.note')}</p>
            </div>
          </div>
        </aside>
      </div>

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title={t('unlock.title')}>
        <UnlockPanel
          resultId={data.id}
          onSubmitted={() => {
            setPayOpen(false)
            load()
            document.getElementById('report')?.scrollIntoView({ behavior: 'smooth' })
          }}
        />
      </Modal>
    </div>
  )
}
