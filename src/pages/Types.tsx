import { Link } from 'react-router-dom'
import { GROUPS, GROUP_ORDER, TYPES } from '../../shared/types'
import { Emblem } from '../components/Emblem'
import { usePageTitle } from '../lib/usePageTitle'

export default function Types() {
  usePageTitle('১৬টি ব্যক্তিত্বের ধরন')
  return (
    <div>
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-indigo">১৬টি ব্যক্তিত্বের ধরন</h1>
          <p className="mt-4 text-lg text-ink-soft max-w-2xl">
            প্রতিটি ধরনের নিজস্ব শক্তি আছে, নিজস্ব চ্যালেঞ্জও। কোনো ধরন ভালো বা খারাপ নয়। নিজের ধরন জানতে পরীক্ষা দিন, অথবা নিচে সবগুলো ঘুরে দেখুন।
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-5 py-14 space-y-16">
        {GROUP_ORDER.map((gk) => {
          const g = GROUPS[gk]
          return (
            <section key={gk}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-display font-extrabold text-3xl" style={{ color: g.deep }}>
                  {g.name}
                </h2>
                <span className="text-ink-soft">{g.about}</span>
              </div>
              <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {TYPES.filter((t) => t.group === gk).map((t) => (
                  <Link
                    key={t.code}
                    to={`/types/${t.code.toLowerCase()}`}
                    className="rounded-[26px] p-6 flex flex-col items-start transition-transform hover:-translate-y-1"
                    style={{ background: g.soft }}
                  >
                    <Emblem code={t.code} size={96} />
                    <span className="mt-4 font-display font-extrabold text-2xl" style={{ color: g.deep }}>
                      {t.name}
                    </span>
                    <span className="font-display font-semibold text-ink-soft">{t.code}</span>
                    <span className="mt-2 text-[0.97rem]">{t.tagline}</span>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
