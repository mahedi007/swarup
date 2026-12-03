import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { ResultPayload } from '../../shared/report'
import { bn } from '../../shared/site'
import { Character } from '../components/Character'
import { Modal } from '../components/Modal'
import { Deep, LockIcon } from '../components/result/Locked'
import { ExtraTraits } from '../components/result/ExtraTraits'
import { Mentor, RelationTool, TestsHub } from '../components/result/Tools'
import { TraitBars } from '../components/TraitBars'
import { UnlockPanel } from '../components/UnlockPanel'
import { Wave } from '../components/Wave'
import { api, ApiError, type PublicSettings } from '../lib/api'
import { useContent } from '../lib/content'
import { myResults } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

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

  if (!data || !type) return <div className="py-32 text-center text-ink-soft text-xl">ফলাফল আনা হচ্ছে…</div>

  const g = groups[type.group]
  const strategy = strategies[`${data.traits[0].letter}${data.identity}`]
  const R = data.report
  const open = !!R
  const unlock = () => setPayOpen(true)
  const pending = data.payment?.status === 'pending' ? data.payment : null
  const rejected = data.payment?.status === 'rejected' ? data.payment : null
  const payState = search.get('payment')
  const shareUrl = `${location.origin}/types/${data.type.toLowerCase()}`
  const shareText = t('result.share.text', { type: type.name, code: data.code })
  const teaser = [type.overview[0], type.strengths[0].text, type.weaknesses[0].text].join(' ')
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
        <button onClick={unlock} className="btn btn-primary w-full">
          <LockIcon size={16} />
          {t('result.lock.cta')}
        </button>
        <p className="mt-2 text-center text-sm text-ink-soft">
          ৳{bn(price)} {t('result.lock.once')}
        </p>
      </div>
    )

  return (
    <div>
      {payState === 'success' && data.premium && <p className="bg-agree text-white text-center py-3 font-semibold no-print">{t('result.paid')}</p>}
      {(payState === 'failed' || payState === 'cancel') && !data.premium && (
        <p className="bg-red-600 text-white text-center py-3 font-semibold no-print">পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন অথবা ম্যানুয়াল পদ্ধতিতে পেমেন্ট করুন।</p>
      )}

      {/* hero */}
      <section style={{ background: g.soft }}>
        <div className="mx-auto max-w-6xl px-5 pt-10 grid md:grid-cols-[1fr_auto] gap-6 items-end">
          <div className="pb-8 md:pb-14 text-center md:text-left">
            <p className="font-semibold text-lg" style={{ color: g.deep }}>
              {data.name ? t('result.labelNamed', { name: data.name }) : t('result.label')}
            </p>
            <h1 className="font-extrabold text-[3rem] sm:text-[4rem] leading-[1.1] mt-1" style={{ color: g.deep }}>
              {type.name}
            </h1>
            <p className="mt-2 font-bold text-2xl text-ink">
              {data.code} <span className="font-semibold text-ink-soft text-xl">{type.nameEn}</span>
            </p>
            <p className="mt-3 text-lg max-w-[46ch] mx-auto md:mx-0">{type.tagline}</p>
          </div>
          <div className="flex justify-center">
            <Character code={data.code} size={250} className="w-44 md:w-[250px] h-auto -mb-3" />
          </div>
        </div>
      </section>
      <Wave fill={g.soft} flip className="-mt-px" />

      <div className="mx-auto max-w-6xl px-5 pb-16 grid lg:grid-cols-[250px_1fr] gap-10">
        {/* sidebar */}
        <aside className="no-print">
          <div className="lg:sticky lg:top-24 space-y-5">
            <nav className="rounded-3xl bg-mist p-5" aria-label={t('result.onpage')}>
              <p className="font-bold text-ink mb-2">{t('result.onpage')}</p>
              <ol className="space-y-1">
                {sections.map(([sid, label], i) => (
                  <li key={sid}>
                    <a href={`#${sid}`} className="flex gap-2 py-1 text-ink-soft hover:text-indigo">
                      <span className="font-bold" style={{ color: g.deep }}>
                        {bn(i + 1)}.
                      </span>
                      {label}
                    </a>
                  </li>
                ))}
              </ol>
              {!open && (
                <div className="mt-4">
                  <UnlockBox />
                </div>
              )}
            </nav>
            <div className="rounded-3xl border border-line p-5">
              <p className="font-bold text-ink">{t('result.share.title')}</p>
              <p className="text-sm text-ink-soft mt-1">
                {t('result.share.code')}: <b className="text-ink tracking-wide">{data.id}</b>
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <button className="rounded-xl bg-mist py-2 font-semibold hover:bg-line" onClick={copyLink}>
                  {copied ? 'কপি হয়েছে' : t('result.share.copy')}
                </button>
                <a className="rounded-xl bg-mist py-2 font-semibold hover:bg-line text-center" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`}>
                  {t('result.share.fb')}
                </a>
                <a className="rounded-xl bg-mist py-2 font-semibold hover:bg-line text-center" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}>
                  {t('result.share.wa')}
                </a>
              </div>
              {open && (
                <button className="mt-3 w-full rounded-xl border border-line py-2 text-sm font-semibold hover:border-indigo" onClick={() => window.print()}>
                  {t('result.print')}
                </button>
              )}
            </div>
          </div>
        </aside>

        <div className="min-w-0 pt-2">
          {/* 1. traits */}
          <section id="traits" className="scroll-mt-24">
            <h2 className="font-extrabold text-3xl text-ink">
              {bn(1)}. {t('result.sec1')}
            </h2>
            <p className="mt-2 text-ink-soft">{t('result.traits.sub')}</p>
            <div className="mt-8">
              <TraitBars traits={data.traits} />
            </div>
            {strategy && (
              <p className="mt-8 text-ink-soft">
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
          <section id="career" className="scroll-mt-24 mt-16">
            <h2 className="font-extrabold text-3xl text-ink">
              {bn(2)}. {t('result.sec2')}
            </h2>
            <p className="mt-2 text-ink-soft">{t('result.career.sub')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {type.careers.map((c) => (
                <span key={c} className="px-4 py-1.5 rounded-full font-semibold" style={{ background: g.soft, color: g.deep }}>
                  {c}
                </span>
              ))}
            </div>
            <Deep title={t('deep.career1')} open={open} teaser={teaser} onUnlock={unlock} accent={g.color}>
              {R && (
                <>
                  <p>{R.career.text}</p>
                  <div className="mt-4 grid sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-[#eef8f2] p-4">
                      <p className="font-bold text-agree">{t('report.best')}</p>
                      <ul className="mt-2 space-y-1">
                        {R.career.best.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl bg-[#fdf0ef] p-4">
                      <p className="font-bold text-red-700">{t('report.avoid')}</p>
                      <ul className="mt-2 space-y-1">
                        {R.career.avoid.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </div>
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
          </section>

          {/* 3. growth */}
          <section id="growth" className="scroll-mt-24 mt-16">
            <h2 className="font-extrabold text-3xl text-ink">
              {bn(3)}. {t('result.sec3')}
            </h2>
            <p className="mt-2 text-ink-soft">{t('result.growth.sub')}</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-5">
              <div className="rounded-3xl p-6 bg-[#eef8f2]">
                <h3 className="font-extrabold text-xl text-agree">{t('result.strengths')}</h3>
                <ul className="mt-3 space-y-3">
                  {type.strengths.map((s, i) => (
                    <li key={i}>
                      <b>{s.title}</b>
                      <p className="text-ink-soft">{s.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl p-6 bg-[#f6f1fa]">
                <h3 className="font-extrabold text-xl text-disagree">{t('result.weaknesses')}</h3>
                <ul className="mt-3 space-y-3">
                  {type.weaknesses.map((s, i) => (
                    <li key={i}>
                      <b>{s.title}</b>
                      <p className="text-ink-soft">{s.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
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
          </section>

          {/* 4. relationships */}
          <section id="relations" className="scroll-mt-24 mt-16">
            <h2 className="font-extrabold text-3xl text-ink">
              {bn(4)}. {t('result.sec4')}
            </h2>
            <p className="mt-2 text-ink-soft">{t('result.rel.sub')}</p>
            <p className="mt-4 text-lg">{type.overview[1] ?? type.overview[0]}</p>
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
          </section>

          {/* 5. tools */}
          {open ? (
            <section id="tools" className="scroll-mt-24 mt-16 no-print">
              <h2 className="font-extrabold text-3xl text-ink">
                {bn(5)}. {t('result.sec5')}
              </h2>
              <div className="mt-8 space-y-12">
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
            </section>
          ) : (
            <section className="mt-16 rounded-3xl p-8 text-center no-print" style={{ background: g.soft }}>
              <span className="mx-auto grid place-items-center w-14 h-14 rounded-full text-white" style={{ background: g.color }}>
                <LockIcon size={24} />
              </span>
              <p className="mt-4 font-extrabold text-2xl text-ink">{t('result.lock.title')}</p>
              <p className="mt-2 text-ink-soft max-w-xl mx-auto">{t('result.lock.text')}</p>
              <ul className="mt-5 max-w-xl mx-auto text-left space-y-2">
                {t('unlock.items')
                  .split('\n')
                  .filter(Boolean)
                  .map((x) => (
                    <li key={x} className="flex gap-3">
                      <span className="mt-[0.65em] w-2 h-2 rounded-full shrink-0 bg-agree" />
                      {x}
                    </li>
                  ))}
              </ul>
              <div className="mt-6 max-w-xs mx-auto">
                <UnlockBox />
              </div>
            </section>
          )}
        </div>
      </div>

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
