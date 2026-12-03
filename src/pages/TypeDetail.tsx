import { useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { FamousPerson } from '../../shared/famous'
import type { Group } from '../../shared/types'
import { Character } from '../components/Character'
import { Wave } from '../components/Wave'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'
import NotFound from './NotFound'

function Avatar({ person, g }: { person: FamousPerson; g: Group }) {
  if (person.image) {
    return <img src={person.image} alt={person.name} loading="lazy" className="w-full aspect-square object-cover rounded-2xl bg-white" />
  }
  const initial = Array.from(person.name.trim())[0] ?? '?'
  return (
    <svg viewBox="0 0 120 120" className="w-full h-auto rounded-2xl" aria-hidden>
      <rect width="120" height="120" fill="#fff" />
      <circle cx="60" cy="46" r="22" fill={g.color} opacity="0.9" />
      <path d="M18 120 C22 88 40 76 60 76 C80 76 98 88 102 120 Z" fill={g.color} opacity="0.9" />
      <circle cx="60" cy="60" r="52" fill="none" stroke={g.deep} strokeWidth="2" strokeDasharray="5 5" opacity="0.35" />
      <text x="60" y="54" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="Noto Sans Bengali, sans-serif">
        {initial}
      </text>
    </svg>
  )
}

function FamousCarousel({ people, g, title, note }: { people: FamousPerson[]; g: Group; title: string; note: string }) {
  const row = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => row.current?.scrollBy({ left: dir * (row.current.clientWidth * 0.8), behavior: 'smooth' })
  if (!people.length) return null
  return (
    <section id="famous" className="scroll-mt-32">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-extrabold text-3xl text-ink">{title}</h2>
        <div className="flex gap-2">
          <button onClick={() => scroll(-1)} className="w-10 h-10 rounded-full border-2 border-line grid place-items-center hover:border-indigo" aria-label="আগের">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <button onClick={() => scroll(1)} className="w-10 h-10 rounded-full border-2 border-line grid place-items-center hover:border-indigo" aria-label="পরের">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      <div ref={row} className="mt-6 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
        {people.map((p) => (
          <figure key={p.name} className="snap-start shrink-0 w-[46%] sm:w-[30%] lg:w-[23%] rounded-3xl p-3" style={{ background: g.soft }}>
            <Avatar person={p} g={g} />
            <figcaption className="px-1 pt-3 pb-1">
              <span className="block font-bold text-lg text-ink leading-snug">{p.name}</span>
              <span className="text-sm text-ink-soft">{p.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-3 text-sm text-ink-soft">{note}</p>
    </section>
  )
}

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
  ]

  return (
    <div>
      <section style={{ background: g.soft }}>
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
            <Character code={type.code} size={260} className="w-48 md:w-[260px] h-auto -mb-3" />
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

        <FamousCarousel people={people} g={g} title={t('type.famous.title', { type: type.name })} note={t('type.famous.note')} />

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
    </div>
  )
}
