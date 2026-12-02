import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Character } from '../components/Character'
import { Emblem } from '../components/Emblem'
import { GROUP_ORDER } from '../../shared/types'
import { bn } from '../../shared/site'
import { api, type PublicSettings } from '../lib/api'
import { Rich, useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

function Quilt() {
  const { types } = useContent()
  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-[34px] bg-white border-2 border-dashed border-line">
      {GROUP_ORDER.flatMap((g, row) =>
        types
          .filter((t) => t.group === g)
          .map((t, col) => (
            <Link
              key={t.code}
              to={`/types/${t.code.toLowerCase()}`}
              className="quilt-tile group relative block rounded-[22px] hover:z-20 focus-visible:z-20"
              style={{ animationDelay: `${(row * 4 + col) * 45}ms` }}
              aria-label={`${t.name} (${t.code})`}
            >
              <Emblem code={t.code} size={120} className="w-full h-auto transition-transform group-hover:-rotate-3 group-hover:scale-[1.04]" />
              <span className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[85%] z-30 whitespace-nowrap rounded-full bg-ink text-white text-sm font-display font-semibold px-3 py-1 opacity-0 shadow-lg group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                {t.name} ({t.code})
              </span>
            </Link>
          )),
      )}
    </div>
  )
}

export default function Home() {
  usePageTitle()
  const { t, types, groups } = useContent()
  const [stats, setStats] = useState<{ total: number; today: number } | null>(null)
  const [price, setPrice] = useState<number | null>(null)
  useEffect(() => {
    api.get<{ total: number; today: number }>('/api/stats').then(setStats).catch(() => {})
    api.get<PublicSettings>('/api/settings').then((s) => setPrice(s.price)).catch(() => {})
  }, [])

  const steps = [1, 2, 3].map((i) => ({ title: t(`home.step${i}.title`), text: t(`home.step${i}.text`) })).filter((s) => s.title)
  const faq = [1, 2, 3, 4].map((i) => ({ q: t(`home.faq${i}.q`), a: t(`home.faq${i}.a`) })).filter((f) => f.q)
  const items = t('home.premium.items').split('\n').map((x) => x.trim()).filter(Boolean)

  return (
    <>
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 pt-12 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-[1.05fr_1fr] gap-12 md:gap-16 items-center">
          <div>
            <h1 className="font-display font-extrabold text-indigo text-[2.6rem] sm:text-[3.4rem] md:text-[4rem] leading-[1.12] whitespace-pre-line">{t('home.hero.title')}</h1>
            <p className="mt-6 text-lg sm:text-xl text-ink-soft max-w-[34ch]">{t('home.hero.sub')}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/test" className="btn btn-primary text-lg !px-8 !py-4">
                {t('home.hero.cta')}
              </Link>
              <span className="text-ink-soft">{t('home.hero.note')}</span>
            </div>
            {stats && stats.total > 0 && t('home.hero.stats') && (
              <p className="mt-8 text-ink-soft">{t('home.hero.stats', { total: bn(stats.total.toLocaleString('en-IN')), today: bn(stats.today) })}</p>
            )}
          </div>
          <Quilt />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo max-w-xl">{t('home.steps.title')}</h2>
        <ol className="mt-12 grid md:grid-cols-3 gap-10">
          {steps.map((s, i) => (
            <li key={i}>
              <span className="font-display font-extrabold text-6xl text-turmeric leading-none">{bn(i + 1)}</span>
              <h3 className="mt-3 font-display font-bold text-2xl">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo">{t('home.groups.title')}</h2>
            <p className="mt-4 text-ink-soft text-lg">{t('home.groups.sub')}</p>
          </div>
          <div className="mt-12 space-y-6">
            {GROUP_ORDER.map((gk) => {
              const g = groups[gk]
              return (
                <div key={gk} className="rounded-[28px] p-6 sm:p-8 grid lg:grid-cols-[240px_1fr] gap-6 lg:gap-10 items-center" style={{ background: g.soft }}>
                  <div>
                    <p className="font-display font-extrabold text-3xl" style={{ color: g.deep }}>
                      {g.name}
                    </p>
                    <p className="mt-1" style={{ color: g.deep }}>
                      {g.blurb}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {types
                      .filter((x) => x.group === gk)
                      .map((x) => (
                        <Link key={x.code} to={`/types/${x.code.toLowerCase()}`} className="group bg-white rounded-2xl p-4 flex flex-col items-center text-center">
                          <Character code={x.code} size={110} className="transition-transform group-hover:-translate-y-1" />
                          <span className="mt-2 font-display font-bold text-xl text-ink">{x.name}</span>
                          <span className="text-sm font-semibold" style={{ color: g.deep }}>
                            {x.code}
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

      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo">{t('home.premium.title')}</h2>
            <p className="mt-4 text-lg text-ink-soft">{t('home.premium.sub')}</p>
            <p className="mt-6 font-display text-2xl">{t('home.premium.price', { price: `৳${bn(price ?? 100)}` })}</p>
          </div>
          <ul className="bg-white rounded-[28px] p-7 sm:p-9 grid sm:grid-cols-2 gap-x-6 gap-y-4 border border-line">
            {items.map((x) => (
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

      {faq.length > 0 && (
        <section className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-indigo">{t('home.faq.title')}</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faq.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="cursor-pointer list-none flex justify-between gap-6 font-display font-semibold text-xl">
                  {f.q}
                  <span className="text-indigo text-2xl leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="mt-3 text-ink-soft prose-bn">
                  <Rich text={f.a} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="bg-indigo">
        <div className="mx-auto max-w-6xl px-5 py-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="font-display font-extrabold text-white text-3xl sm:text-4xl">{t('home.closing.title')}</p>
            <div className="stitch text-turmeric mt-4 w-48" />
          </div>
          <Link to="/test" className="btn bg-turmeric text-indigo-deep text-lg !px-8 !py-4 hover:bg-white">
            {t('home.hero.cta')}
          </Link>
        </div>
      </section>
    </>
  )
}
