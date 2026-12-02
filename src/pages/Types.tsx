import { Link } from 'react-router-dom'
import { GROUP_ORDER } from '../../shared/types'
import { Character } from '../components/Character'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

export default function Types() {
  const { t, types, groups } = useContent()
  usePageTitle(t('types.title'))
  return (
    <div>
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-indigo">{t('types.title')}</h1>
          <p className="mt-4 text-lg text-ink-soft max-w-2xl">{t('types.sub')}</p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-5 py-14 space-y-16">
        {GROUP_ORDER.map((gk) => {
          const g = groups[gk]
          return (
            <section key={gk}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-display font-extrabold text-3xl" style={{ color: g.deep }}>
                  {g.name}
                </h2>
                <span className="text-ink-soft">{g.about}</span>
              </div>
              <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {types
                  .filter((x) => x.group === gk)
                  .map((x) => (
                    <Link key={x.code} to={`/types/${x.code.toLowerCase()}`} className="group rounded-[26px] p-6 flex flex-col items-center text-center" style={{ background: g.soft }}>
                      <Character code={x.code} size={150} bg={false} className="transition-transform group-hover:-translate-y-1.5" />
                      <span className="mt-3 font-display font-extrabold text-2xl" style={{ color: g.deep }}>
                        {x.name}
                      </span>
                      <span className="font-display font-semibold text-ink-soft">{x.code}</span>
                      <span className="mt-2 text-[0.97rem]">{x.tagline}</span>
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
