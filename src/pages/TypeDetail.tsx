import { Link, useParams } from 'react-router-dom'
import { GROUPS, TYPES, TYPE_BY_CODE } from '../../shared/types'
import { Emblem } from '../components/Emblem'
import { usePageTitle } from '../lib/usePageTitle'
import NotFound from './NotFound'

export default function TypeDetail() {
  const { code = '' } = useParams()
  const type = TYPE_BY_CODE[code.toUpperCase()]
  usePageTitle(type ? `${type.name} (${type.code})` : undefined)
  if (!type) return <NotFound />
  const g = GROUPS[type.group]
  const siblings = TYPES.filter((t) => t.group === type.group && t.code !== type.code)

  return (
    <div>
      <section style={{ background: g.soft }}>
        <div className="mx-auto max-w-6xl px-5 py-14 flex flex-col md:flex-row items-center gap-10">
          <Emblem code={type.code} size={220} className="shrink-0 w-44 h-44 md:w-[220px] md:h-[220px]" />
          <div className="text-center md:text-left">
            <p className="font-display font-semibold" style={{ color: g.deep }}>
              {g.name} দলের সদস্য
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
          {type.overview.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>

        <h2 className="mt-14 font-display font-bold text-3xl text-indigo">শক্তি</h2>
        <ul className="mt-4 space-y-4">
          {type.strengths.map((s) => (
            <li key={s.title}>
              <b className="font-display text-xl">{s.title}</b>
              <p className="text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-display font-bold text-3xl text-indigo">দুর্বলতা</h2>
        <ul className="mt-4 space-y-4">
          {type.weaknesses.map((s) => (
            <li key={s.title}>
              <b className="font-display text-xl">{s.title}</b>
              <p className="text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-display font-bold text-3xl text-indigo">মানানসই কাজের ক্ষেত্র</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {type.careers.map((c) => (
            <span key={c} className="px-4 py-1.5 rounded-full border-2 font-display font-semibold" style={{ borderColor: g.color, color: g.deep }}>
              {c}
            </span>
          ))}
        </div>

        <div className="mt-14 rounded-[28px] bg-indigo text-white p-8">
          <p className="font-display font-bold text-2xl">আপনিও কি একজন {type.name}?</p>
          <p className="mt-2 text-white/80">১০ মিনিটের পরীক্ষায় জেনে নিন আপনার ধরন, আর পাঁচটি মাত্রায় আপনার অবস্থান।</p>
          <Link to="/test" className="btn bg-turmeric text-indigo-deep mt-5 hover:bg-white">
            পরীক্ষা শুরু করুন
          </Link>
        </div>

        <h2 className="mt-14 font-display font-bold text-2xl text-indigo">{g.name} দলের অন্যরা</h2>
        <div className="mt-4 grid sm:grid-cols-3 gap-4">
          {siblings.map((t) => (
            <Link key={t.code} to={`/types/${t.code.toLowerCase()}`} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: g.soft }}>
              <Emblem code={t.code} size={56} />
              <span>
                <span className="block font-display font-bold text-lg leading-tight">{t.name}</span>
                <span className="text-sm text-ink-soft">{t.code}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
