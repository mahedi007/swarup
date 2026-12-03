import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Character } from '../components/Character'
import { Wave } from '../components/Wave'
import { GROUP_ORDER } from '../../shared/types'
import { bn } from '../../shared/site'
import { api, type PublicSettings } from '../lib/api'
import { Rich, useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

const HERO_CAST = ['ISFJ', 'ENTP', 'INFP', 'ESTJ', 'ENFJ', 'ISTP', 'INTJ', 'ESFP']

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
      {/* hero */}
      <section className="bg-mist relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-5 pt-14 md:pt-20 text-center">
          <h1 className="font-extrabold text-ink text-[2.4rem] sm:text-[3.2rem] md:text-[3.9rem] leading-[1.18] whitespace-pre-line">{t('home.hero.title')}</h1>
          <p className="mt-5 text-lg sm:text-xl text-ink-soft max-w-2xl mx-auto">{t('home.hero.sub')}</p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Link to="/test" className="btn btn-primary text-lg !px-10 !py-4">
              {t('home.hero.cta')}
            </Link>
            <span className="text-sm text-ink-soft">{t('home.hero.note')}</span>
          </div>
          {stats && stats.total > 0 && t('home.hero.stats') && (
            <p className="mt-4 text-sm text-ink-soft">{t('home.hero.stats', { total: bn(stats.total.toLocaleString('en-IN')), today: bn(stats.today) })}</p>
          )}
        </div>
        <div className="mt-10 flex justify-center items-end gap-0 sm:gap-1 px-2 -mb-2">
          {HERO_CAST.map((c, i) => (
            <Link
              key={c}
              to={`/types/${c.toLowerCase()}`}
              className={`block transition-transform hover:-translate-y-2 ${i >= 5 ? 'hidden md:block' : ''} ${i === 4 ? 'hidden sm:block' : ''}`}
              aria-label={types.find((x) => x.code === c)?.name}
            >
              <Character code={c} size={i % 2 ? 118 : 132} className="w-[74px] sm:w-[110px] md:w-[124px] h-auto" />
            </Link>
          ))}
        </div>
        <Wave fill="#fff" />
      </section>

      {/* steps */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <h2 className="font-extrabold text-3xl sm:text-4xl text-ink text-center">{t('home.steps.title')}</h2>
        <ol className="mt-12 grid md:grid-cols-3 gap-10">
          {steps.map((s, i) => (
            <li key={i} className="text-center px-4">
              <span className="mx-auto grid place-items-center w-14 h-14 rounded-full bg-indigo text-white font-extrabold text-2xl">{bn(i + 1)}</span>
              <h3 className="mt-4 font-bold text-xl text-ink">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* groups */}
      <section>
        <div className="mx-auto max-w-3xl px-5 text-center">
          <h2 className="font-extrabold text-3xl sm:text-4xl text-ink">{t('home.groups.title')}</h2>
          <p className="mt-3 text-ink-soft text-lg">{t('home.groups.sub')}</p>
        </div>
        <div className="mt-6">
          {GROUP_ORDER.map((gk) => {
            const g = groups[gk]
            return (
              <div key={gk}>
                <Wave fill={g.soft} />
                <div style={{ background: g.soft }} className="-mt-px">
                  <div className="mx-auto max-w-6xl px-5 py-8">
                    <div className="text-center">
                      <p className="font-extrabold text-3xl" style={{ color: g.deep }}>
                        {g.name}
                      </p>
                      <p className="mt-1 text-ink-soft">{g.blurb}</p>
                    </div>
                    <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                      {types
                        .filter((x) => x.group === gk)
                        .map((x) => (
                          <Link key={x.code} to={`/types/${x.code.toLowerCase()}`} className="group bg-white rounded-3xl px-4 pt-5 pb-6 flex flex-col items-center text-center shadow-[0_2px_0_rgba(0,0,0,0.03)]">
                            <Character code={x.code} size={120} className="transition-transform group-hover:-translate-y-1.5" />
                            <span className="mt-2 font-extrabold text-xl" style={{ color: g.deep }}>
                              {x.name}
                            </span>
                            <span className="text-sm font-semibold text-ink-soft">
                              {x.code} <span className="font-normal">{x.nameEn}</span>
                            </span>
                          </Link>
                        ))}
                    </div>
                  </div>
                </div>
                <Wave fill={g.soft} flip />
              </div>
            )
          })}
        </div>
      </section>

      {/* premium */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="font-extrabold text-3xl sm:text-4xl text-ink">{t('home.premium.title')}</h2>
          <p className="mt-4 text-lg text-ink-soft">{t('home.premium.sub')}</p>
          <p className="mt-6 text-2xl font-bold text-ink">{t('home.premium.price', { price: `৳${bn(price ?? 100)}` })}</p>
        </div>
        <ul className="bg-mist rounded-3xl p-7 sm:p-9 grid sm:grid-cols-2 gap-x-6 gap-y-4">
          {items.map((x) => (
            <li key={x} className="flex gap-3 items-start">
              <svg className="mt-1.5 shrink-0" width="18" height="18" viewBox="0 0 20 20" aria-hidden>
                <circle cx="10" cy="10" r="9" fill="#2FA37A" />
                <path d="M6 10.2l2.6 2.6 5-5.2" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </section>

      {faq.length > 0 && (
        <section className="bg-mist">
          <Wave fill="#fff" flip />
          <div className="mx-auto max-w-3xl px-5 py-12">
            <h2 className="font-extrabold text-3xl sm:text-4xl text-ink text-center">{t('home.faq.title')}</h2>
            <div className="mt-8 space-y-3">
              {faq.map((f) => (
                <details key={f.q} className="group bg-white rounded-2xl px-6 py-4">
                  <summary className="cursor-pointer list-none flex justify-between gap-6 font-bold text-lg">
                    {f.q}
                    <span className="text-indigo text-2xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <div className="mt-3 text-ink-soft prose-bn">
                    <Rich text={f.a} />
                  </div>
                </details>
              ))}
            </div>
          </div>
          <div className="mx-auto max-w-6xl px-5 pb-16 text-center">
            <p className="font-extrabold text-ink text-3xl sm:text-4xl">{t('home.closing.title')}</p>
            <Link to="/test" className="btn btn-primary text-lg !px-10 !py-4 mt-6">
              {t('home.hero.cta')}
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
