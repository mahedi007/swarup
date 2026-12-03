import { Link, useParams } from 'react-router-dom'
import { Character, TypeArt } from '../components/Character'
import { Scene } from '../components/Portrait'
import { Comments } from '../components/Comments'
import { FamousSlider } from '../components/FamousSlider'
import { Wave } from '../components/Wave'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'
import NotFound from './NotFound'

export default function TypeDetail() {
  const { code = '' } = useParams()
  const { t, typeBy, types, groups, famous } = useContent()
  const type = typeBy[code.toUpperCase()]
  usePageTitle(type ? `${type.name} (${type.code})` : undefined)
  if (!type) return <NotFound />
  const g = groups[type.group]
  const siblings = types.filter((x) => x.group === type.group && x.code !== type.code)
  const people = famous[type.code] ?? []
  const nav = [
    ['intro', t('type.nav.intro')],
    ['sw', t('type.nav.sw')],
    ['career', t('type.nav.career')],
    ...(people.length ? [['famous', t('type.nav.famous')]] : []),
    ['comments', t('type.nav.comments')],
  ]

  return (
    <div>
      <section className="relative isolate overflow-clip" style={{ background: g.soft }}>
        <Scene g={g} className="absolute inset-0 w-full h-full -z-10" />
        <div className="mx-auto max-w-6xl px-5 pt-10 md:pt-14 grid md:grid-cols-[1.2fr_1fr] gap-6 items-end">
          <div className="pb-6 md:pb-14 text-center md:text-left">
            <p className="font-semibold" style={{ color: g.deep }}>
              {t('type.member', { group: g.name })}
            </p>
            <h1 className="font-extrabold text-5xl sm:text-6xl leading-tight mt-1" style={{ color: g.deep }}>
              {type.name}
            </h1>
            <p className="font-bold text-xl mt-2 text-ink">
              {type.code} <span className="text-ink-soft font-semibold">{type.nameEn}</span>
            </p>
            <p className="mt-4 text-lg max-w-[46ch] mx-auto md:mx-0 text-ink">{type.tagline}</p>
          </div>
          <div className="flex justify-center md:justify-end">
            <TypeArt code={type.code} size={260} className="w-48 md:w-[260px] h-auto md:mr-10" />
          </div>
        </div>
      </section>
      <div className="relative -mt-px">
        <Wave fill={g.soft} flip />
      </div>

      <nav className="sticky top-[68px] z-30 bg-white/95 backdrop-blur border-b border-line">
        <div className="mx-auto max-w-3xl px-5 flex gap-1 overflow-x-auto no-scrollbar">
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="shrink-0 px-3 py-3 font-semibold text-ink-soft hover:text-indigo border-b-2 border-transparent hover:border-indigo">
              {label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-3xl px-5 py-12 space-y-16">
        <section id="intro" className="scroll-mt-32">
          <p className="text-xl font-semibold text-ink leading-relaxed">{type.summary}</p>
          <div className="prose-bn text-lg mt-5">
            {type.overview.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section id="sw" className="scroll-mt-32 grid sm:grid-cols-2 gap-6">
          <div>
            <h2 className="font-extrabold text-2xl text-ink">{t('type.strengths')}</h2>
            <ul className="mt-4 space-y-4">
              {type.strengths.map((s, i) => (
                <li key={i}>
                  <b className="text-lg" style={{ color: g.deep }}>
                    {s.title}
                  </b>
                  <p className="text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-extrabold text-2xl text-ink">{t('type.weaknesses')}</h2>
            <ul className="mt-4 space-y-4">
              {type.weaknesses.map((s, i) => (
                <li key={i}>
                  <b className="text-lg text-ink">{s.title}</b>
                  <p className="text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="career" className="scroll-mt-32">
          <h2 className="font-extrabold text-2xl text-ink">{t('type.careers')}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {type.careers.map((c) => (
              <span key={c} className="px-4 py-1.5 rounded-full font-semibold" style={{ background: g.soft, color: g.deep }}>
                {c}
              </span>
            ))}
          </div>
        </section>

        <div className="rounded-3xl p-8 text-center" style={{ background: g.soft }}>
          <p className="font-extrabold text-2xl text-ink">{t('type.cta.title', { type: type.name })}</p>
          <p className="mt-2 text-ink-soft">{t('type.cta.text')}</p>
          <Link to="/test" className="btn btn-primary mt-5">
            {t('home.hero.cta')}
          </Link>
        </div>

        <section>
          <h2 className="font-extrabold text-2xl text-ink">{t('type.siblings', { group: g.name })}</h2>
          <div className="mt-4 grid sm:grid-cols-3 gap-4">
            {siblings.map((x) => (
              <Link key={x.code} to={`/types/${x.code.toLowerCase()}`} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: g.soft }}>
                <Character code={x.code} size={56} bust />
                <span>
                  <span className="block font-bold text-lg leading-tight">{x.name}</span>
                  <span className="text-sm text-ink-soft">{x.code}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <FamousSlider code={type.code} />
      <Comments code={type.code} />
    </div>
  )
}
