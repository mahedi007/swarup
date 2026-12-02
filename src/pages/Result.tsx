import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { ResultPayload } from '../../shared/report'
import { bn } from '../../shared/site'
import { GROUPS, STRATEGIES, TYPE_BY_CODE } from '../../shared/types'
import { Emblem } from '../components/Emblem'
import { CHAPTERS, PremiumReportView } from '../components/PremiumReport'
import { TraitBars } from '../components/TraitBars'
import { api, ApiError, type PublicSettings } from '../lib/api'
import { myResults } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

const METHOD_NAME: Record<string, string> = { bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট' }

function Lock() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  )
}

function UnlockCard({ id, price, pending, rejected }: { id: string; price: number; pending?: ResultPayload['payment']; rejected?: ResultPayload['payment'] }) {
  if (pending) {
    return (
      <div className="rounded-[24px] border-2 border-dashed border-turmeric bg-[#fffaf0] p-6">
        <p className="font-display font-bold text-xl">আপনার পেমেন্ট যাচাই হচ্ছে</p>
        <p className="mt-2 text-ink-soft">
          {METHOD_NAME[pending.method] ?? pending.method} ট্রানজেকশন আইডি <b className="text-ink">{pending.trxId}</b> আমরা পেয়েছি। যাচাই শেষ হলেই এই পাতায় পূর্ণ রিপোর্ট খুলে যাবে, পাতাটি খোলা রাখলে নিজে থেকেই আপডেট হবে।
        </p>
        <p className="mt-3 text-sm text-ink-soft">সাধারণত কয়েক মিনিট থেকে কয়েক ঘণ্টা লাগে।</p>
      </div>
    )
  }
  return (
    <div className="rounded-[24px] bg-indigo text-white p-6 sm:p-7">
      <p className="font-display font-bold text-2xl">পূর্ণ রিপোর্ট খুলুন</p>
      <p className="mt-2 text-white/80">আপনার উত্তরের ভিত্তিতে লেখা ১১টি অধ্যায় — সম্পর্ক, ক্যারিয়ার, চাপ সামলানো আর উন্নতির পরিকল্পনা।</p>
      {rejected && (
        <p className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-sm">
          আগের পেমেন্টটি ({rejected.trxId}) যাচাই করা যায়নি{rejected.note ? `: ${rejected.note}` : ''}। সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।
        </p>
      )}
      <p className="mt-5 font-display">
        <span className="text-4xl font-extrabold">৳{bn(price)}</span>
        <span className="text-white/75"> একবারই</span>
      </p>
      <Link to={`/unlock/${id}`} className="btn bg-turmeric text-indigo-deep w-full mt-5 text-lg hover:bg-white">
        বিকাশ বা নগদে পেমেন্ট করুন
      </Link>
    </div>
  )
}

export default function Result() {
  const { id = '' } = useParams()
  const [search] = useSearchParams()
  const [data, setData] = useState<ResultPayload | null>(null)
  const [error, setError] = useState('')
  const [price, setPrice] = useState(100)
  const [copied, setCopied] = useState(false)
  const type = data ? TYPE_BY_CODE[data.type] : null
  usePageTitle(type ? `${type.name} (${data!.code})` : 'ফলাফল')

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
    api.get<PublicSettings>('/api/settings').then((s) => setPrice(s.price)).catch(() => {})
  }, [load])

  // keep checking while a payment is waiting for review
  useEffect(() => {
    if (data?.payment?.status !== 'pending' || data.premium) return
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [data, load])

  if (error)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display font-bold text-3xl text-indigo">ফলাফলটি পাওয়া গেল না</h1>
        <p className="mt-3 text-ink-soft">{error} লিংকটি ঠিকমতো কপি হয়েছে কি না দেখুন, অথবা নতুন করে পরীক্ষা দিন।</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link to="/me" className="btn btn-ghost">আমার ফলাফল</Link>
          <Link to="/test" className="btn btn-primary">পরীক্ষা দিন</Link>
        </div>
      </div>
    )

  if (!data || !type) return <div className="py-32 text-center text-ink-soft font-display text-xl">ফলাফল আনা হচ্ছে…</div>

  const g = GROUPS[type.group]
  const strategy = STRATEGIES[`${data.traits[0].letter}${data.identity}`]
  const payState = search.get('payment')
  const shareUrl = `${location.origin}/types/${data.type.toLowerCase()}`
  const shareText = `আমি একজন "${type.name}" (${data.code})! আপনি কোন ধরনের, জেনে নিন:`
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

  return (
    <div>
      {payState === 'success' && data.premium && (
        <p className="bg-agree text-white text-center py-3 font-display font-semibold no-print">পেমেন্ট সফল হয়েছে। আপনার পূর্ণ রিপোর্ট এখন খোলা।</p>
      )}
      {(payState === 'failed' || payState === 'cancel') && !data.premium && (
        <p className="bg-red-600 text-white text-center py-3 font-display font-semibold no-print">
          পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন অথবা ম্যানুয়াল পদ্ধতিতে পেমেন্ট করুন।
        </p>
      )}

      {/* hero */}
      <section style={{ background: g.soft }}>
        <div className="mx-auto max-w-6xl px-5 py-12 md:py-16 flex flex-col md:flex-row items-center md:items-end gap-8 md:gap-12">
          <Emblem code={data.code} size={200} className="shrink-0 w-40 h-40 md:w-[200px] md:h-[200px]" />
          <div className="text-center md:text-left">
            <p className="font-display font-semibold text-lg" style={{ color: g.deep }}>
              {data.name ? `${data.name}, আপনার ব্যক্তিত্বের ধরন` : 'আপনার ব্যক্তিত্বের ধরন'}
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

      <div className="mx-auto max-w-6xl px-5 py-12 grid lg:grid-cols-[1fr_330px] gap-12">
        <div className="min-w-0">
          <section>
            <h2 className="font-display font-bold text-3xl text-indigo">আপনার পাঁচটি মাত্রা</h2>
            <p className="mt-2 text-ink-soft">প্রতিটি মাত্রা একটি বর্ণালি। শতাংশ বলছে আপনি কোন দিকে, আর কতটা ঝুঁকে আছেন।</p>
            <div className="mt-8">
              <TraitBars traits={data.traits} />
            </div>
          </section>

          <section className="mt-16">
            <h2 className="font-display font-bold text-3xl text-indigo">{type.name}-এর পরিচয়</h2>
            <div className="mt-4 prose-bn text-lg">
              {type.overview.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
          </section>

          <section className="mt-14 grid sm:grid-cols-2 gap-6">
            <div className="rounded-[24px] p-6 bg-[#eef8f2]">
              <h3 className="font-display font-bold text-2xl text-agree">আপনার শক্তি</h3>
              <ul className="mt-4 space-y-3">
                {type.strengths.map((s) => (
                  <li key={s.title}>
                    <b className="font-display text-lg">{s.title}</b>
                    <p className="text-ink-soft">{s.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[24px] p-6 bg-[#f3f0fb]">
              <h3 className="font-display font-bold text-2xl text-disagree">যেখানে সতর্ক থাকবেন</h3>
              <ul className="mt-4 space-y-3">
                {type.weaknesses.map((s) => (
                  <li key={s.title}>
                    <b className="font-display text-lg">{s.title}</b>
                    <p className="text-ink-soft">{s.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-14">
            <h2 className="font-display font-bold text-2xl text-indigo">মানানসই কাজের ক্ষেত্র</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {type.careers.map((c) => (
                <span key={c} className="px-4 py-1.5 rounded-full border-2 font-display font-semibold" style={{ borderColor: g.color, color: g.deep }}>
                  {c}
                </span>
              ))}
            </div>
            <p className="mt-6 text-ink-soft">
              আপনার কৌশল: <b className="text-ink font-display">{strategy.name}</b> ({strategy.letters})
            </p>
          </section>

          {/* premium */}
          <section className="mt-16 print-break" id="report">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-indigo">পূর্ণ রিপোর্ট</h2>
              {data.premium && (
                <button className="btn btn-ghost no-print" onClick={() => window.print()}>
                  PDF হিসেবে সংরক্ষণ করুন
                </button>
              )}
            </div>
            {data.report ? (
              <PremiumReportView report={data.report} type={data.type} />
            ) : (
              <div className="relative">
                <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                  {CHAPTERS.map((c, i) => (
                    <li key={c.id} className="flex items-center gap-3 py-2 border-b border-line">
                      <span className="font-display font-bold text-ink-soft w-6">{bn(i + 1)}</span>
                      <span className="flex-1 font-display font-semibold">{c.title}</span>
                      <span className="text-ink-soft">
                        <Lock />
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-8 locked-blur" aria-hidden>
                  <p className="font-display font-bold text-2xl">আপনার ভেতরের জগৎ</p>
                  <p className="mt-2 text-lg">
                    এখানে আপনার উত্তরের ভিত্তিতে লেখা একটি গভীর বিশ্লেষণ রয়েছে, যেখানে দেখানো হয়েছে আপনি কীভাবে ভাবেন, কী আপনাকে চালিত করে এবং কোন পরিস্থিতিতে আপনি সবচেয়ে
                    স্বচ্ছন্দ। প্রতিটি অনুচ্ছেদ আপনার পাঁচটি মাত্রার শতাংশ অনুযায়ী আলাদা।
                  </p>
                </div>
                <div className="lg:hidden mt-8">
                  <UnlockCard id={data.id} price={price} pending={pending} rejected={rejected} />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* sidebar */}
        <aside className="no-print">
          <div className="lg:sticky lg:top-24 space-y-6">
            {data.premium ? (
              <nav className="rounded-[24px] border border-line p-5" aria-label="রিপোর্টের অধ্যায়">
                <p className="font-display font-bold text-lg mb-2">অধ্যায়সমূহ</p>
                <ul className="space-y-1">
                  {CHAPTERS.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} className="block py-1 text-ink-soft hover:text-indigo">
                        {c.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : (
              <div className="hidden lg:block">
                <UnlockCard id={data.id} price={price} pending={pending} rejected={rejected} />
              </div>
            )}
            <div className="rounded-[24px] border border-line p-5">
              <p className="font-display font-bold text-lg">ফলাফল সংরক্ষণ ও শেয়ার</p>
              <p className="text-sm text-ink-soft mt-1">
                ফলাফলের কোড: <b className="text-ink tracking-wide">{data.id}</b>
              </p>
              <div className="mt-4 grid gap-2">
                <button className="btn btn-ghost !py-2.5" onClick={copyLink}>
                  {copied ? 'লিংক কপি হয়েছে' : 'এই পাতার লিংক কপি করুন'}
                </button>
                <a className="btn btn-ghost !py-2.5" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`}>
                  ফেসবুকে শেয়ার করুন
                </a>
                <a className="btn btn-ghost !py-2.5" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}>
                  হোয়াটসঅ্যাপে পাঠান
                </a>
              </div>
              <p className="mt-3 text-xs text-ink-soft">শেয়ার করলে শুধু আপনার ধরনের সাধারণ পাতা যাবে, আপনার ব্যক্তিগত ফলাফল নয়।</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
