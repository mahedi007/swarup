import { Link, useParams } from 'react-router-dom'
import { Character } from '../components/Character'
import { Emblem } from '../components/Emblem'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'
import NotFound from './NotFound'

export default function TypeDetail() {
  const { code = '' } = useParams()
  const { t, typeBy, types, groups } = useContent()
  const type = typeBy[code.toUpperCase()]
  usePageTitle(type ? `${type.name} (${type.code})` : undefined)
  if (!type) return <NotFound />
  const g = groups[type.group]
  const siblings = types.filter((x) => x.group === type.group && x.code !== type.code)

  return (
    <div>
      <section style={{ background: g.soft }}>
        <div className="mx-auto max-w-6xl px-5 py-12 flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="relative shrink-0">
            <Character code={type.code} size={260} bg={false} className="w-52 h-52 md:w-[260px] md:h-[260px]" />
            <Emblem code={type.code} size={64} className="absolute -left-2 top-2 rotate-[-8deg]" />
          </div>
          <div className="text-center md:text-left">
            <p className="font-display font-semibold" style={{ color: g.deep }}>
              {t('type.member', { group: g.name })}
            </p>
            <h1 className="font-display font-extrabold text-5xl sm:text-6xl leading-tight" style={{ color: g.deep }}>
              {type.name}
            </h1>
            <p className="font-display font-bold text-2xl mt-1">
              {type.code} <span className="text-ink-soft font-semibold text-xl">{type.nameEn}</span>
            </p>
            <p className="mt-4 text-lg max-w-[48ch]">{type.summary}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 py-14">
        <div className="prose-bn text-lg">
          {type.overview.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <h2 className="mt-14 font-display font-bold text-3xl text-indigo">{t('type.strengths')}</h2>
        <ul className="mt-4 space-y-4">
          {type.strengths.map((s, i) => (
            <li key={i}>
              <b className="font-display text-xl">{s.title}</b>
              <p className="text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-display font-bold text-3xl text-indigo">{t('type.weaknesses')}</h2>
        <ul className="mt-4 space-y-4">
          {type.weaknesses.map((s, i) => (
            <li key={i}>
              <b className="font-display text-xl">{s.title}</b>
              <p className="text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-display font-bold text-3xl text-indigo">{t('type.careers')}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {type.careers.map((c) => (
            <span key={c} className="px-4 py-1.5 rounded-full border-2 font-display font-semibold" style={{ borderColor: g.color, color: g.deep }}>
              {c}
            </span>
          ))}
        </div>

        <div className="mt-14 rounded-[28px] bg-indigo text-white p-8">
          <p className="font-display font-bold text-2xl">{t('type.cta.title', { type: type.name })}</p>
          <p className="mt-2 text-white/80">{t('type.cta.text')}</p>
          <Link to="/test" className="btn bg-turmeric text-indigo-deep mt-5 hover:bg-white">
            {t('home.hero.cta')}
          </Link>
        </div>

        <h2 className="mt-14 font-display font-bold text-2xl text-indigo">{t('type.siblings', { group: g.name })}</h2>
        <div className="mt-4 grid sm:grid-cols-3 gap-4">
          {siblings.map((x) => (
            <Link key={x.code} to={`/types/${x.code.toLowerCase()}`} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: g.soft }}>
              <Character code={x.code} size={60} bg={false} />
              <span>
                <span className="block font-display font-bold text-lg leading-tight">{x.name}</span>
                <span className="text-sm text-ink-soft">{x.code}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
