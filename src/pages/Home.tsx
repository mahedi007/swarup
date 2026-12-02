import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Emblem } from '../components/Emblem'
import { GROUPS, GROUP_ORDER, TYPES } from '../../shared/types'
import { bn } from '../../shared/site'
import { api, type PublicSettings } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'

function Quilt() {
  return (
    <div className="relative">
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-[34px] bg-white border-2 border-dashed border-line">
        {GROUP_ORDER.flatMap((g, row) =>
          TYPES.filter((t) => t.group === g).map((t, col) => (
            <Link
              key={t.code}
              to={`/types/${t.code.toLowerCase()}`}
              className="quilt-tile group relative block rounded-[22px]"
              style={{ animationDelay: `${(row * 4 + col) * 45}ms` }}
              aria-label={`${t.name} (${t.code})`}
            >
              <Emblem code={t.code} size={120} className="w-full h-auto transition-transform group-hover:-rotate-3 group-hover:scale-[1.04]" />
              <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-2 translate-y-full z-10 whitespace-nowrap rounded-full bg-ink text-white text-sm font-display font-semibold px-3 py-1 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                {t.name} ({t.code})
              </span>
            </Link>
          )),
        )}
      </div>
    </div>
  )
}

const STEPS = [
  { title: 'সৎভাবে উত্তর দিন', text: '৬০টি ছোট বাক্য। প্রতিটিতে কতটা একমত বা দ্বিমত, সেটা বেছে নিন। সঠিক বা ভুল উত্তর বলে কিছু নেই।' },
  { title: 'আপনার ধরন জানুন', text: 'পাঁচটি মাত্রায় আপনার অবস্থান শতাংশে দেখুন, আর জানুন ১৬টি ধরনের কোনটি আপনার।' },
  { title: 'আরও গভীরে যান', text: 'চাইলে বিকাশ বা নগদে ছোট্ট একটি পেমেন্টে খুলে নিন সম্পর্ক, ক্যারিয়ার আর ব্যক্তিগত উন্নতির পূর্ণ রিপোর্ট।' },
]

const FAQ = [
  {
    q: 'পরীক্ষা দিতে কি টাকা লাগে?',
    a: 'না। পরীক্ষা দেওয়া, আপনার ধরন জানা এবং মূল বিশ্লেষণ পড়া সম্পূর্ণ বিনামূল্যে। শুধু বিস্তারিত পূর্ণ রিপোর্টের জন্য একবার একটি ছোট পেমেন্ট দিতে হয়।',
  },
  {
    q: 'ফলাফল কতটা নির্ভরযোগ্য?',
    a: 'প্রশ্নগুলো ব্যক্তিত্ব মনোবিজ্ঞানের পরিচিত পাঁচটি মাত্রার ওপর ভিত্তি করে তৈরি। আপনি যত সৎভাবে উত্তর দেবেন, ফলাফল তত মিলবে। তবে এটা আত্ম-অনুসন্ধানের হাতিয়ার, কোনো মানসিক রোগ নির্ণয় নয়।',
  },
  {
    q: 'পেমেন্ট কীভাবে করব?',
    a: 'ফলাফল পাতায় "পূর্ণ রিপোর্ট খুলুন" বোতামে চাপ দিন। বিকাশ বা নগদ থেকে নির্দিষ্ট নম্বরে টাকা পাঠিয়ে ট্রানজেকশন আইডি জমা দিন। যাচাইয়ের পর রিপোর্ট খুলে যাবে।',
  },
  {
    q: 'আমার ফলাফল হারিয়ে গেলে কী করব?',
    a: 'প্রতিটি ফলাফলের একটি নিজস্ব লিংক থাকে। একই ডিভাইসে "আমার ফলাফল" পাতায় সব ফলাফল পাবেন। অন্য ডিভাইসে খুলতে ফলাফলের কোডটি লিখে খুঁজে নিন।',
  },
]

export default function Home() {
  usePageTitle()
  const [stats, setStats] = useState<{ total: number; today: number } | null>(null)
  const [price, setPrice] = useState<number | null>(null)
  useEffect(() => {
    api.get<{ total: number; today: number }>('/api/stats').then(setStats).catch(() => {})
    api.get<PublicSettings>('/api/settings').then((s) => setPrice(s.price)).catch(() => {})
  }, [])

  return (
    <>
      {/* hero */}
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 pt-12 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-[1.05fr_1fr] gap-12 md:gap-16 items-center">
          <div>
            <h1 className="font-display font-extrabold text-indigo text-[2.6rem] sm:text-[3.4rem] md:text-[4rem] leading-[1.12]">
              আপনি আসলে
              <br />
              কেমন মানুষ?
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-ink-soft max-w-[34ch]">
              ৬০টি সহজ প্রশ্ন, প্রায় ১০ মিনিট। জেনে নিন ১৬ ধরনের ব্যক্তিত্বের কোনটি আপনার — আর কেন আপনি যেভাবে ভাবেন, ভালোবাসেন আর কাজ করেন।
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/test" className="btn btn-primary text-lg !px-8 !py-4">
                পরীক্ষা শুরু করুন
              </Link>
              <span className="text-ink-soft">বিনামূল্যে, কোনো রেজিস্ট্রেশন ছাড়াই</span>
            </div>
            {stats && stats.total > 0 && (
              <p className="mt-8 text-ink-soft">
                <span className="font-display font-bold text-ink text-xl">{bn(stats.total.toLocaleString('en-IN'))}</span> জন ইতিমধ্যে পরীক্ষা দিয়েছেন
                {stats.today > 0 && <>, আজই {bn(stats.today)} জন</>}।
              </p>
            )}
          </div>
          <Quilt />
        </div>
      </section>

      {/* steps */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo max-w-xl">তিন ধাপে নিজেকে নতুন করে চেনা</h2>
        <ol className="mt-12 grid md:grid-cols-3 gap-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="font-display font-extrabold text-6xl text-turmeric leading-none">{bn(i + 1)}</span>
              <h3 className="mt-3 font-display font-bold text-2xl">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* groups */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo">চারটি দল, ষোলোটি ধরন</h2>
            <p className="mt-4 text-ink-soft text-lg">
              প্রতিটি ধরন চারটি অক্ষরের একটি সমন্বয়। কাছাকাছি স্বভাবের ধরনগুলো মিলে তৈরি হয় চারটি বড় দল।
            </p>
          </div>
          <div className="mt-12 space-y-6">
            {GROUP_ORDER.map((gk) => {
              const g = GROUPS[gk]
              return (
                <div key={gk} className="rounded-[28px] p-6 sm:p-8 grid lg:grid-cols-[260px_1fr] gap-6 lg:gap-10 items-center" style={{ background: g.soft }}>
                  <div>
                    <p className="font-display font-extrabold text-3xl" style={{ color: g.deep }}>
                      {g.name}
                    </p>
                    <p className="mt-1" style={{ color: g.deep }}>
                      {g.blurb}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {TYPES.filter((t) => t.group === gk).map((t) => (
                      <Link
                        key={t.code}
                        to={`/types/${t.code.toLowerCase()}`}
                        className="bg-white rounded-2xl p-4 flex flex-col items-center text-center hover:shadow-[0_6px_0_0] transition-shadow"
                        style={{ color: g.color }}
                      >
                        <Emblem code={t.code} size={84} />
                        <span className="mt-2 font-display font-bold text-xl text-ink">{t.name}</span>
                        <span className="text-sm font-semibold tracking-wide" style={{ color: g.deep }}>
                          {t.code}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* premium teaser */}
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo">শুধু ধরন নয়, পুরো মানুষটাকে জানুন</h2>
            <p className="mt-4 text-lg text-ink-soft">
              পূর্ণ রিপোর্ট আপনার উত্তরের শতাংশ ধরে ধরে লেখা হয়, তাই একই ধরনের দুজন মানুষের রিপোর্টও আলাদা হয়।
            </p>
            <p className="mt-6 font-display text-2xl">
              একবার মাত্র <span className="font-extrabold text-indigo">৳{bn(price ?? 100)}</span>, বিকাশ বা নগদে
            </p>
          </div>
          <ul className="bg-white rounded-[28px] p-7 sm:p-9 grid sm:grid-cols-2 gap-x-6 gap-y-4 border border-line">
            {[
              'আপনার ভেতরের জগৎ',
              'পাঁচ মাত্রার গভীর বিশ্লেষণ',
              'শক্তিকে কাজে লাগানোর উপায়',
              'দুর্বলতা সামলানোর কৌশল',
              'প্রেম ও দাম্পত্য',
              'বন্ধুত্ব ও পরিবার',
              'মানানসই ক্যারিয়ার',
              'কর্মক্ষেত্রে আপনি',
              'চাপের লক্ষণ ও সমাধান',
              'ব্যক্তিগত উন্নতির পরিকল্পনা',
            ].map((x) => (
              <li key={x} className="flex gap-3 items-start">
                <svg className="mt-1.5 shrink-0" width="18" height="18" viewBox="0 0 20 20" aria-hidden>
                  <circle cx="10" cy="10" r="8" fill="none" stroke="#2E9E6B" strokeWidth="2" strokeDasharray="3 2.4" />
                  <path d="M6.5 10.2l2.3 2.3 4.7-4.8" fill="none" stroke="#2E9E6B" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* faq */}
      <section className="mx-auto max-w-3xl px-5 py-20">
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo">যা জানতে চান</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="cursor-pointer list-none flex justify-between gap-6 font-display font-semibold text-xl">
                {f.q}
                <span className="text-indigo text-2xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* closing */}
      <section className="bg-indigo">
        <div className="mx-auto max-w-6xl px-5 py-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="font-display font-extrabold text-white text-3xl sm:text-4xl">দশ মিনিট দিন নিজেকে।</p>
            <div className="stitch text-turmeric mt-4 w-48" />
          </div>
          <Link to="/test" className="btn bg-turmeric text-indigo-deep text-lg !px-8 !py-4 hover:bg-white">
            পরীক্ষা শুরু করুন
          </Link>
        </div>
      </section>
    </>
  )
}
