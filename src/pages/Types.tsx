import { Link } from 'react-router-dom'
import { GROUP_ORDER } from '../../shared/types'
import { TypeArt } from '../components/Character'
import { Scene } from '../components/Portrait'
import { Wave } from '../components/Wave'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

export default function Types() {
  const { t, types, groups } = useContent()
  usePageTitle(t('types.title'))
  return (
    <div>
      <section className="mx-auto max-w-3xl px-5 pt-14 pb-6 text-center">
        <h1 className="font-extrabold text-4xl sm:text-5xl text-ink">{t('types.title')}</h1>
        <p className="mt-4 text-lg text-ink-soft">{t('types.sub')}</p>
      </section>
      {GROUP_ORDER.map((gk) => {
        const g = groups[gk]
        return (
          <section key={gk} className="mt-4">
            <Wave fill={g.soft} />
            <div style={{ background: g.soft }} className="-mt-px">
              <div className="mx-auto max-w-6xl px-5 py-8">
                <div className="text-center max-w-2xl mx-auto">
                  <h2 className="font-extrabold text-3xl sm:text-4xl" style={{ color: g.deep }}>
                    {g.name}
                  </h2>
                  <p className="mt-2 text-ink-soft">{g.about}</p>
                </div>
                <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {types
                    .filter((x) => x.group === gk)
                    .map((x) => (
                      <Link key={x.code} to={`/types/${x.code.toLowerCase()}`} className="group bg-white rounded-3xl overflow-clip flex flex-col items-center text-center pb-6">
                        <span className="relative isolate w-full flex justify-center pt-5" style={{ background: g.soft }}>
                          <Scene g={g} className="absolute inset-0 w-full h-full -z-10" />
                          <TypeArt code={x.code} size={150} className="w-[150px] h-auto -mb-2 transition-transform group-hover:-translate-y-2" />
                        </span>
                        <span className="mt-4 px-5 font-extrabold text-2xl" style={{ color: g.deep }}>
                          {x.name}
                        </span>
                        <span className="px-5 text-sm font-semibold text-ink-soft">
                          {x.code} <span className="font-normal">{x.nameEn}</span>
                        </span>
                        <span className="mt-3 px-5 text-[0.95rem] text-ink-soft">{x.tagline}</span>
                      </Link>
                    ))}
                </div>
              </div>
            </div>
            <Wave fill={g.soft} flip />
          </section>
        )
      })}
    </div>
  )
}
