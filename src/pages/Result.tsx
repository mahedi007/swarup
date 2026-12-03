import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { PremiumLists, ResultPayload } from '../../shared/report'
import { freeSections, type Item } from '../../shared/sections'
import { bn } from '../../shared/site'
import type { Group } from '../../shared/types'
import { Character, TypeArt } from '../components/Character'
import { Comments } from '../components/Comments'
import { FamousSlider } from '../components/FamousSlider'
import { Modal } from '../components/Modal'
import { Scene } from '../components/Portrait'
import { Deep, LockIcon } from '../components/result/Locked'
import { ExtraTraits } from '../components/result/ExtraTraits'
import { Mentor, RelationTool, TestsHub } from '../components/result/Tools'
import { UnlockPanel } from '../components/UnlockPanel'
import { api, ApiError, type PublicSettings } from '../lib/api'
import { useContent } from '../lib/content'
import { myResults } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

// ---------- small building blocks ----------

function Tips({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((x) => (
        <li key={x} className="flex gap-3">
          <span className="mt-[0.7em] w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  )
}

function Mark({ kind }: { kind: 's' | 'w' }) {
  return kind === 's' ? (
    <span className="w-8 h-8 rounded-full grid place-items-center shrink-0 bg-[#E3F4EB] text-agree" aria-hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  ) : (
    <span className="w-8 h-8 rounded-full grid place-items-center shrink-0 bg-[#FCEFD9] text-[#C27A12] font-extrabold" aria-hidden>
      !
    </span>
  )
}

function ItemGrid({ items, kind }: { items: Item[]; kind: 's' | 'w' }) {
  return (
    <ul className="space-y-5">
      {items.map((x) => (
        <li key={x.t} className="flex gap-4">
          <Mark kind={kind} />
          <span>
            <b className="block text-lg text-ink leading-snug">{x.t}</b>
            {x.d && <span className="text-ink-soft">{x.d}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}

function SectionTitle({ n, title, g }: { n: number; title: string; g: Group }) {
  return (
    <h2 className="flex items-center gap-4 font-extrabold text-3xl sm:text-[2.1rem] text-ink leading-tight">
      <span className="w-12 h-12 rounded-full grid place-items-center text-white text-xl shrink-0" style={{ background: g.color }}>
        {bn(n)}
      </span>
      {title}
    </h2>
  )
}

/** A list that is readable once paid, and a blurred stand-in with an unlock card before that. */
function LockedList({
  title,
  items,
  kind,
  open,
  filler,
  onUnlock,
  g,
}: {
  title: string
  items: Item[] | undefined
  kind: 's' | 'w'
  open: boolean
  filler: Item[]
  onUnlock: () => void
  g: Group
}) {
  const { t } = useContent()
  return (
    <div className="rounded-[1.75rem] bg-white border border-line p-6 sm:p-7 relative overflow-clip">
      <div className="flex items-center gap-3">
        <h3 className="font-extrabold text-xl text-ink flex-1">{title}</h3>
        {!open && (
          <span className="text-ink-soft">
            <LockIcon />
          </span>
        )}
      </div>
      <div className="mt-5">
        {open && items ? (
          <ItemGrid items={items} kind={kind} />
        ) : (
          <>
            <div className="locked-text" aria-hidden>
              <ItemGrid items={filler} kind={kind} />
            </div>
            <div className="absolute inset-x-0 bottom-0 top-16 grid place-items-center px-5 bg-gradient-to-b from-white/0 via-white/60 to-white/90">
              <div className="rounded-2xl bg-white shadow-[0_10px_30px_rgba(30,32,69,0.16)] px-6 py-5 text-center max-w-[18rem]">
                <p className="font-bold text-ink">{t('list.more', { n: bn(filler.length) })}</p>
                <button onClick={onUnlock} className="btn btn-primary !py-2 !px-5 mt-3 text-sm" style={{ background: g.color }}>
                  <LockIcon size={16} />
                  {t('result.lock.cta')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** Full-bleed band behind a section. */
function Band({ children, tone, flip, id }: { children: ReactNode; tone: string; flip?: boolean; id: string }) {
  return (
    <section id={id} className="relative isolate scroll-mt-24 pt-24 pb-16">
      <div className={`band ${flip ? 'band-flip' : ''}`} style={{ background: tone }} />
      {children}
    </section>
  )
}

// ---------- traits card ----------

function TraitsCard({ data, g }: { data: ResultPayload; g: Group }) {
  const { t, dimBy } = useContent()
  const [sel, setSel] = useState(0)
  const cur = data.traits[sel]
  const d = dimBy[cur.key]
  const color = d.colors[0]
  return (
    <div className="mt-8 rounded-[1.75rem] bg-white border border-line grid md:grid-cols-[1.1fr_1fr] overflow-clip">
      <div className="p-6 sm:p-8 space-y-2">
        <p className="text-sm text-ink-soft mb-3">{t('result.traits.pick')}</p>
        {data.traits.map((tr, i) => {
          const dim = dimBy[tr.key]
          const c = dim.colors[0]
          const pos = 100 - tr.pct0
          const active = i === sel
          return (
            <button
              key={tr.key}
              onClick={() => setSel(i)}
              aria-pressed={active}
              className="w-full text-left rounded-2xl px-4 py-3 transition-colors focus-visible:outline-2"
              style={{ background: active ? `${c}14` : 'transparent' }}
            >
              <span className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-ink-soft">{dim.label}</span>
                <span className="font-bold" style={{ color: c }}>
                  {bn(tr.pct)}% {dim.poles[tr.winner].name}
                </span>
              </span>
              <span className="relative mt-2 block h-2.5 rounded-full" style={{ background: `${c}26` }}>
                <span
                  className="absolute top-0 h-full rounded-full"
                  style={{ background: c, left: tr.winner === 0 ? 0 : `${pos}%`, right: tr.winner === 0 ? `${100 - pos}%` : 0 }}
                />
                <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-[3px]" style={{ left: `${pos}%`, borderColor: c }} />
              </span>
              <span className="mt-1.5 flex justify-between text-xs text-ink-soft">
                <span>{dim.poles[0].name}</span>
                <span>{dim.poles[1].name}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="p-6 sm:p-8 flex flex-col" style={{ background: `${color}12` }}>
        <p className="font-semibold text-ink-soft">{d.label}</p>
        <p className="mt-1 font-extrabold text-3xl leading-tight" style={{ color }}>
          {t('result.traits.meaning', { pct: bn(cur.pct), pole: d.poles[cur.winner].name })}
        </p>
        <p className="mt-2 text-lg font-semibold text-ink">{d.poles[cur.winner].short}</p>
        <p className="mt-3 text-ink-soft">{d.about}</p>
        {data.report && <p className="mt-4 text-ink">{data.report.traits[sel]?.text}</p>}
        <div className="mt-auto pt-6 flex justify-center">
          <Character code={data.code} size={120} bust bg className="w-28 h-auto" />
        </div>
      </div>
    </div>
  )
}

// ---------- page ----------

export default function Result() {
  const { id = '' } = useParams()
  const [search] = useSearchParams()
  const { t, typeBy, groups, strategies } = useContent()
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

  useEffect(() => {
    if (data?.payment?.status !== 'pending' || data.premium) return
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [data, load])

  const free = useMemo(() => (data && type ? freeSections(type, data.traits) : null), [data, type])

  if (error)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-extrabold text-3xl text-ink">ফলাফলটি পাওয়া গেল না</h1>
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

  if (!data || !type || !free) return <div className="py-32 text-center text-ink-soft text-xl">ফলাফল আনা হচ্ছে…</div>

  const g = groups[type.group]
  const strategy = strategies[`${data.traits[0].letter}${data.identity}`]
  const R = data.report
  const open = !!R
  const L: PremiumLists | undefined = R?.lists
  const unlock = () => setPayOpen(true)
  const pending = data.payment?.status === 'pending' ? data.payment : null
  const rejected = data.payment?.status === 'rejected' ? data.payment : null
  const payState = search.get('payment')
  const shareUrl = `${location.origin}/types/${data.type.toLowerCase()}`
  const shareText = t('result.share.text', { type: type.name, code: data.code })
  const teaser = [type.overview[0], type.strengths[0].text, type.weaknesses[0].text].join(' ')
  // blurred stand-ins for locked lists use the free items, never the paid ones
  const fillS = [...free.career.s, ...free.growth.s].slice(0, 5)
  const fillW = [...free.career.w, ...free.rel.w].slice(0, 5)
  const sections = [
    ['traits', t('result.sec1')],
    ['career', t('result.sec2')],
    ['growth', t('result.sec3')],
    ['relations', t('result.sec4')],
    ...(open ? [['tools', t('result.sec5')]] : []),
  ]

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  const UnlockBox = () =>
    pending ? (
      <div className="rounded-2xl border-2 border-dashed border-turmeric bg-[#fffaf0] p-4 text-sm">
        <p className="font-bold text-ink">{t('result.pending.title')}</p>
        <p className="mt-1 text-ink-soft">{t('result.pending.text', { trx: pending.trxId })}</p>
      </div>
    ) : (
      <div>
        {rejected && (
          <p className="mb-3 rounded-xl bg-red-50 text-red-700 px-3 py-2 text-sm">
            {t('result.rejected', { trx: rejected.trxId, reason: rejected.note ? `: ${rejected.note}` : '' })}
          </p>
        )}
        <button onClick={unlock} className="btn btn-primary w-full" style={{ background: g.color }}>
          <LockIcon size={16} />
          {t('result.lock.cta')}
        </button>
        <p className="mt-2 text-center text-sm text-ink-soft">
          ৳{bn(price)} {t('result.lock.once')}
        </p>
      </div>
    )

  const Share = ({ compact }: { compact?: boolean }) => (
    <div className={`grid grid-cols-3 gap-2 text-sm ${compact ? '' : 'max-w-md'}`}>
      <button className="rounded-xl bg-mist py-2 font-semibold hover:bg-line" onClick={copyLink}>
        {copied ? 'কপি হয়েছে' : compact ? 'লিংক' : t('result.share.copy')}
      </button>
      <a
        className="rounded-xl bg-mist py-2 font-semibold hover:bg-line text-center"
        target="_blank"
        rel="noreferrer"
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`}
      >
        {t('result.share.fb')}
      </a>
      <a className="rounded-xl bg-mist py-2 truncate px-1 font-semibold hover:bg-line text-center" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}>
        {t('result.share.wa')}
      </a>
    </div>
  )

  return (
    <div className={`overflow-x-clip ${!open && !pending ? 'pb-20 lg:pb-0' : ''}`}>
      {payState === 'success' && data.premium && <p className="bg-agree text-white text-center py-3 font-semibold no-print">{t('result.paid')}</p>}
      {(payState === 'failed' || payState === 'cancel') && !data.premium && (
        <p className="bg-red-600 text-white text-center py-3 font-semibold no-print">পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন অথবা ম্যানুয়াল পদ্ধতিতে পেমেন্ট করুন।</p>
      )}

      {/* hero */}
      <section className="relative isolate overflow-clip" style={{ background: g.soft }}>
        <Scene g={g} className="absolute inset-0 w-full h-full -z-10" />
        <div className="mx-auto max-w-6xl px-5 pt-12 md:pt-16 grid md:grid-cols-[1.15fr_1fr] gap-4 items-end">
          <div className="pb-10 md:pb-20 text-center md:text-left">
            <p className="font-semibold text-lg text-ink">{data.name ? t('result.labelNamed', { name: data.name }) : `${t('result.hero.label')}:`}</p>
            <h1 className="font-extrabold text-[3.2rem] sm:text-[4.6rem] leading-[1.02] mt-2" style={{ color: g.deep }}>
              {type.name}
            </h1>
            <p className="mt-3 font-extrabold text-2xl tracking-wide" style={{ color: g.color }}>
              {data.code}
              <span className="ml-3 font-semibold text-xl text-ink-soft tracking-normal">{type.nameEn}</span>
            </p>
            <p className="mt-4 text-lg max-w-[42ch] mx-auto md:mx-0 text-ink">{type.tagline}</p>
          </div>
          <div className="flex justify-center md:justify-end md:pr-10">
            <TypeArt code={data.code} size={270} className="w-48 md:w-[270px] h-auto drop-shadow-[0_8px_0_rgba(0,0,0,0.06)]" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 grid lg:grid-cols-[1fr_290px] gap-x-12">
        <div className="min-w-0">
          {/* 1. traits */}
          <section id="traits" className="scroll-mt-24 pt-14 pb-10">
            <SectionTitle n={1} title={t('result.sec1')} g={g} />
            <p className="mt-4 text-lg text-ink-soft max-w-[60ch]">{type.summary}</p>
            <TraitsCard data={data} g={g} />
            {strategy && (
              <p className="mt-6 text-ink-soft">
                {t('result.strategy')}: <b className="text-ink">{strategy.name}</b> ({strategy.letters})
              </p>
            )}
            {R && (
              <div className="mt-8 rounded-3xl p-6" style={{ background: g.soft }}>
                <p className="font-extrabold text-xl" style={{ color: g.deep }}>
                  {t('deep.inner')}
                </p>
                <p className="mt-2 text-lg">{R.inner}</p>
              </div>
            )}
            <ExtraTraits items={R?.extraTraits ?? null} typeName={type.name} color={g.color} onUnlock={unlock} />
          </section>

          {/* 2. career */}
          <Band id="career" tone="#F5F6F8">
            <SectionTitle n={2} title={t('result.sec2')} g={g} />
            <p className="mt-4 text-lg max-w-[60ch]">{t('result.career.intro', { type: type.name })}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {type.careers.map((c) => (
                <span key={c} className="px-4 py-1.5 rounded-full font-semibold bg-white" style={{ color: g.deep }}>
                  {c}
                </span>
              ))}
            </div>
            <div className="mt-8 grid md:grid-cols-2 gap-5">
              <div className="rounded-[1.75rem] bg-white p-6 sm:p-7">
                <h3 className="font-extrabold text-xl text-ink">{t('result.strengths')}</h3>
                <div className="mt-5">
                  <ItemGrid items={free.career.s.slice(0, 4)} kind="s" />
                </div>
              </div>
              <div className="rounded-[1.75rem] bg-white p-6 sm:p-7">
                <h3 className="font-extrabold text-xl text-ink">{t('result.weaknesses')}</h3>
                <div className="mt-5">
                  <ItemGrid items={free.career.w.slice(0, 4)} kind="w" />
                </div>
              </div>
            </div>
            <div className="mt-5 grid md:grid-cols-2 gap-5">
              <LockedList title={t('list.careerIdeas')} items={L?.careerIdeas} kind="s" open={open} filler={fillS} onUnlock={unlock} g={g} />
              <LockedList title={t('list.workStyles')} items={L?.workStyles} kind="s" open={open} filler={fillS} onUnlock={unlock} g={g} />
            </div>
            <Deep title={t('deep.career1')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <>
                  <p>{R.career.text}</p>
                  <div className="mt-4 rounded-2xl bg-[#fdf3e3] p-4">
                    <p className="font-bold text-[#9a5f0c]">{t('list.careerAvoid')}</p>
                    <ul className="mt-2 space-y-1">
                      {R.career.avoid.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </Deep>
            <Deep title={t('deep.career2')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <dl className="space-y-3">
                  {[
                    [t('report.colleague'), R.workplace.colleague],
                    [t('report.manager'), R.workplace.manager],
                    [t('report.subordinate'), R.workplace.subordinate],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-bold text-ink">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Deep>
          </Band>

          {/* 3. growth */}
          <Band id="growth" tone="#fff" flip>
            <SectionTitle n={3} title={t('result.sec3')} g={g} />
            <p className="mt-4 text-lg max-w-[60ch]">{t('result.growth.intro')}</p>
            <div className="mt-8 grid md:grid-cols-2 gap-5">
              <div className="rounded-[1.75rem] border border-line p-6 sm:p-7">
                <h3 className="font-extrabold text-xl text-ink">{t('result.strengths')}</h3>
                <div className="mt-5">
                  <ItemGrid items={free.growth.s.slice(0, 4)} kind="s" />
                </div>
              </div>
              <div className="rounded-[1.75rem] border border-line p-6 sm:p-7">
                <h3 className="font-extrabold text-xl text-ink">{t('result.weaknesses')}</h3>
                <div className="mt-5">
                  <ItemGrid items={free.growth.w.slice(0, 4)} kind="w" />
                </div>
              </div>
            </div>
            <div className="mt-5 grid md:grid-cols-2 gap-5">
              <LockedList title={t('list.energize')} items={L?.energize} kind="s" open={open} filler={fillS} onUnlock={unlock} g={g} />
              <LockedList title={t('list.drain')} items={L?.drain} kind="w" open={open} filler={fillW} onUnlock={unlock} g={g} />
            </div>
            <Deep title={t('deep.growth1')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <div className="space-y-4">
                  {R.strengths.map((s) => (
                    <p key={s.title}>
                      <b className="text-ink">{s.title}:</b> <span className="text-agree font-semibold">{t('report.use')}</span> {s.use}
                    </p>
                  ))}
                  {R.weaknesses.map((s) => (
                    <p key={s.title}>
                      <b className="text-ink">{s.title}:</b> <span className="text-disagree font-semibold">{t('report.fix')}</span> {s.fix}
                    </p>
                  ))}
                </div>
              )}
            </Deep>
            <Deep title={t('deep.growth2')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <>
                  <p className="font-bold text-ink">{t('report.signs')}</p>
                  <p>{R.stress.signs}</p>
                  <p className="mt-3 font-bold text-ink">{t('report.recovery')}</p>
                  <p>{R.stress.recovery}</p>
                  <p className="mt-4 text-ink-soft">{t('report.growthIntro')}</p>
                  <ol className="mt-2 space-y-2">
                    {R.growth.map((x, i) => (
                      <li key={x} className="flex gap-3">
                        <span className="font-extrabold w-6 shrink-0" style={{ color: g.color }}>
                          {bn(i + 1)}
                        </span>
                        <span>{x}</span>
                      </li>
                    ))}
                  </ol>
                  <Link to={`/result/${data.id}/guide`} className="btn btn-ghost mt-5 no-print">
                    {t('tools.guide.title')} দেখুন
                  </Link>
                </>
              )}
            </Deep>
          </Band>

          {/* 4. relationships */}
          <Band id="relations" tone="#F5F6F8">
            <SectionTitle n={4} title={t('result.sec4')} g={g} />
            <p className="mt-4 text-lg max-w-[60ch]">{t('result.rel.intro')}</p>
            <p className="mt-3 text-ink-soft max-w-[64ch]">{type.overview[1] ?? type.overview[0]}</p>
            <div className="mt-8 grid md:grid-cols-2 gap-5">
              <div className="rounded-[1.75rem] bg-white p-6 sm:p-7">
                <h3 className="font-extrabold text-xl text-ink">{t('result.strengths')}</h3>
                <div className="mt-5">
                  <ItemGrid items={free.rel.s.slice(0, 4)} kind="s" />
                </div>
              </div>
              <div className="rounded-[1.75rem] bg-white p-6 sm:p-7">
                <h3 className="font-extrabold text-xl text-ink">{t('result.weaknesses')}</h3>
                <div className="mt-5">
                  <ItemGrid items={free.rel.w.slice(0, 4)} kind="w" />
                </div>
              </div>
            </div>
            <div className="mt-5 grid md:grid-cols-2 gap-5">
              <LockedList title={t('list.superpowers')} items={L?.superpowers} kind="s" open={open} filler={fillS} onUnlock={unlock} g={g} />
              <LockedList title={t('list.pitfalls')} items={L?.pitfalls} kind="w" open={open} filler={fillW} onUnlock={unlock} g={g} />
            </div>
            <Deep title={t('deep.rel1')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <>
                  <p>{R.love.text}</p>
                  <Tips items={R.love.tips} color={g.color} />
                </>
              )}
            </Deep>
            <Deep title={t('deep.rel2')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <>
                  <p>{R.friendship.text}</p>
                  <Tips items={R.friendship.tips} color={g.color} />
                  <p className="mt-4 font-bold text-ink">{t('report.family')}</p>
                  <p>{R.family}</p>
                  <div className="mt-4 grid sm:grid-cols-2 gap-4">
                    {[
                      [t('report.natural'), R.matches.natural],
                      [t('report.growthMatch'), R.matches.growth],
                    ].map(([label, codes]) => (
                      <div key={label as string}>
                        <p className="font-bold text-ink">{label as string}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(codes as string[]).map((c) => (
                            <Link key={c} to={`/types/${c.toLowerCase()}`} className="flex items-center gap-2 rounded-2xl bg-mist pr-3 hover:bg-line">
                              <Character code={c} size={40} bust />
                              <span className="text-sm font-bold">{typeBy[c]?.name}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Deep>
          </Band>

          {/* 5. tools, or what unlocking adds */}
          {open ? (
            <Band id="tools" tone="#fff" flip>
              <SectionTitle n={5} title={t('result.sec5')} g={g} />
              <div className="mt-8 space-y-12 no-print">
                <div>
                  <h3 className="font-extrabold text-2xl text-ink">{t('tools.relation.title')}</h3>
                  <p className="mt-1 text-ink-soft mb-5">{t('tools.relation.sub')}</p>
                  <RelationTool resultId={data.id} color={g.color} />
                </div>
                <div>
                  <h3 className="font-extrabold text-2xl text-ink">{t('tools.tests.title')}</h3>
                  <p className="mt-1 text-ink-soft mb-5">{t('tools.tests.sub')}</p>
                  <TestsHub resultId={data.id} color={g.deep} />
                </div>
                <div>
                  <h3 className="font-extrabold text-2xl text-ink">{t('tools.mentor.title')}</h3>
                  <p className="mt-1 text-ink-soft mb-5">{t('tools.mentor.sub')}</p>
                  <Mentor resultId={data.id} color={g.color} />
                </div>
                <div className="rounded-3xl p-6 flex flex-wrap items-center gap-5" style={{ background: g.soft }}>
                  <div className="flex-1 min-w-[220px]">
                    <h3 className="font-extrabold text-2xl" style={{ color: g.deep }}>
                      {t('tools.guide.title')}
                    </h3>
                    <p className="mt-1">{t('tools.guide.sub')}</p>
                  </div>
                  <Link to={`/result/${data.id}/guide`} className="btn btn-primary">
                    গাইড খুলুন
                  </Link>
                </div>
              </div>
            </Band>
          ) : null}

          {/* what's included */}
          <div className="relative isolate pt-6 pb-16 no-print">
            <div className="rounded-[2rem] p-7 sm:p-10 grid md:grid-cols-[1fr_auto] gap-8 items-center" style={{ background: g.deep, color: '#fff' }}>
              <div>
                <p className="font-extrabold text-2xl sm:text-3xl">{open ? t('result.unlocked.title') : t('result.lock.title')}</p>
                <p className="mt-2 text-white/80 max-w-[56ch]">{open ? t('result.unlocked.text') : t('result.lock.text')}</p>
                <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-3">
                  {t('unlock.items')
                    .split('\n')
                    .filter(Boolean)
                    .map((x) => (
                      <li key={x} className="flex gap-3">
                        <span className="mt-1 w-5 h-5 rounded-full grid place-items-center shrink-0" style={{ background: open ? '#fff' : g.color }}>
                          {open ? (
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={g.deep} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 12.5l4.5 4.5L19 7.5" />
                            </svg>
                          ) : (
                            <LockIcon size={11} />
                          )}
                        </span>
                        <span>{x}</span>
                      </li>
                    ))}
                </ul>
              </div>
              {!open && (
                <div className="w-full md:w-72 rounded-3xl bg-white text-ink p-5 [&_.btn]:whitespace-nowrap">
                  <p className="text-center font-extrabold text-4xl">৳{bn(price)}</p>
                  <div className="mt-4">
                    <UnlockBox />
                  </div>
                </div>
              )}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="font-bold text-ink">{t('result.share.title')}</span>
              <Share />
              <Link to="/test" className="text-ink-soft underline ml-auto">
                {t('result.retake')}
              </Link>
            </div>
          </div>
        </div>

        {/* sticky "on this page" card */}
        <aside className="hidden lg:block no-print pt-14">
          <div className="sticky top-24 rounded-[1.75rem] bg-white shadow-[0_10px_40px_rgba(30,32,69,0.12)] overflow-clip">
            <div className="flex items-center gap-3 p-5" style={{ background: g.soft }}>
              <span className="w-16 h-16 rounded-full bg-white grid place-items-center overflow-hidden shrink-0">
                <Character code={data.code} size={64} bust />
              </span>
              <span className="min-w-0">
                <span className="block font-extrabold text-lg leading-tight" style={{ color: g.deep }}>
                  {type.name}
                </span>
                <span className="text-sm font-bold" style={{ color: g.color }}>
                  {data.code}
                </span>
              </span>
            </div>
            <nav className="p-5" aria-label={t('result.onpage')}>
              <p className="font-bold text-ink mb-2">{t('result.onpage')}</p>
              <ol className="space-y-0.5">
                {sections.map(([sid, label], i) => (
                  <li key={sid}>
                    <a href={`#${sid}`} className="flex items-center gap-3 py-1.5 text-ink-soft hover:text-ink">
                      <span className="w-6 h-6 rounded-full grid place-items-center text-xs font-bold border-2" style={{ borderColor: g.color, color: g.deep }}>
                        {bn(i + 1)}
                      </span>
                      {label}
                    </a>
                  </li>
                ))}
              </ol>
              <div className="mt-5">
                {open ? (
                  <button className="w-full rounded-xl border border-line py-2 text-sm font-semibold hover:border-indigo" onClick={() => window.print()}>
                    {t('result.print')}
                  </button>
                ) : (
                  <UnlockBox />
                )}
              </div>
              <p className="mt-5 text-sm text-ink-soft">
                {t('result.share.code')}: <b className="text-ink tracking-wide">{data.id}</b>
              </p>
              <div className="mt-2">
                <Share compact />
              </div>
            </nav>
          </div>
        </aside>
      </div>

      {/* mobile unlock bar */}
      {!open && !pending && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-line px-4 py-3 flex items-center gap-3 no-print">
          <span className="flex-1 leading-tight">
            <b className="block text-2xl text-ink">৳{bn(price)}</b>
            <span className="text-xs text-ink-soft">{t('result.lock.once')}</span>
          </span>
          <button onClick={unlock} className="btn btn-primary !py-2 !px-4 text-sm" style={{ background: g.color }}>
            <LockIcon size={14} />
            {t('result.lock.cta')}
          </button>
        </div>
      )}

      <FamousSlider code={data.type} />
      <Comments code={data.type} resultId={data.id} />

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title={t('unlock.title')}>
        <UnlockPanel
          resultId={data.id}
          onSubmitted={() => {
            setPayOpen(false)
            load()
          }}
        />
      </Modal>
    </div>
  )
}
