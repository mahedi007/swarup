import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { KID_DIMS, KID_POLES, KID_QUESTIONS, KID_TYPES, scoreKids, type KidOption } from '../../shared/kids'
import { bn } from '../../shared/site'
import { Character } from '../components/Character'
import { Scene } from '../components/Portrait'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'
import NotFound from './NotFound'

// Kids' answers live only in this browser tab. Nothing about a child is sent to the server.

const KID_COLORS = ['#F2B233', '#E8736B', '#4FA3D9', '#5BBE8A']

function OptionCard({ o, onPick, color, picked }: { o: KidOption; onPick: () => void; color: string; picked: boolean }) {
  return (
    <button
      onClick={onPick}
      className="group w-full rounded-[2rem] bg-white border-4 p-6 sm:p-8 flex flex-col items-center gap-4 text-center transition-transform hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-4"
      style={{ borderColor: picked ? color : '#EEE9E1' }}
    >
      <span className="w-24 h-24 sm:w-28 sm:h-28 rounded-full grid place-items-center text-5xl sm:text-6xl" style={{ background: `${color}22` }} aria-hidden>
        {o.icon}
      </span>
      <span className="text-xl sm:text-2xl font-bold text-ink leading-snug">{o.text}</span>
    </button>
  )
}

export default function Kids() {
  const { t } = useContent()
  usePageTitle(t('nav.kids'))
  const navigate = useNavigate()
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState<Record<number, 0 | 1>>({})
  const total = KID_QUESTIONS.length

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  function pick(id: number, pole: 0 | 1) {
    const next = { ...answers, [id]: pole }
    setAnswers(next)
    if (step + 1 < total) {
      setTimeout(() => setStep(step + 1), 220)
    } else {
      const r = scoreKids(next)
      navigate(`/kids/${r.code.toLowerCase()}?p=${r.dims.map((d) => d.pct).join('-')}`)
    }
  }

  if (step < 0)
    return (
      <div>
        <section className="relative isolate overflow-clip bg-[#FFF4DE]">
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full -z-10" aria-hidden>
            <circle cx="330" cy="60" r="30" fill="#F2B233" opacity="0.5" />
            <polygon points="0,220 80,170 160,206 250,160 330,200 400,180 400,300 0,300" fill="#5BBE8A" opacity="0.3" />
            <polygon points="0,250 100,232 220,250 320,230 400,246 400,300 0,300" fill="#5BBE8A" opacity="0.45" />
            <circle cx="50" cy="70" r="5" fill="#E8736B" opacity="0.5" />
            <circle cx="90" cy="40" r="3" fill="#4FA3D9" opacity="0.6" />
            <circle cx="260" cy="40" r="4" fill="#E8736B" opacity="0.5" />
          </svg>
          <div className="mx-auto max-w-5xl px-5 pt-12 pb-6 grid md:grid-cols-[1.2fr_1fr] gap-6 items-end">
            <div className="pb-6 md:pb-16 text-center md:text-left">
              <h1 className="font-extrabold text-4xl sm:text-6xl text-ink leading-tight">{t('kids.title')}</h1>
              <p className="mt-4 text-xl text-ink max-w-[40ch] mx-auto md:mx-0">{t('kids.sub')}</p>
              <button onClick={() => setStep(0)} className="btn mt-8 text-xl !px-10 !py-4 text-white" style={{ background: '#E8736B' }}>
                {t('kids.start')}
              </button>
            </div>
            <div className="flex justify-center items-end gap-1">
              <Character code="ENFP" kid size={150} className="w-28 sm:w-[150px] h-auto" />
              <Character code="ISTJ" kid size={130} className="w-24 sm:w-[130px] h-auto" />
              <Character code="ISFP" kid size={150} className="w-28 sm:w-[150px] h-auto" />
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-3xl px-5 py-12">
          <div className="rounded-3xl bg-mist p-6 flex gap-4">
            <span className="text-3xl" aria-hidden>
              👨‍👩‍👧
            </span>
            <p className="text-lg text-ink">{t('kids.parents')}</p>
          </div>
          <h2 className="mt-12 font-extrabold text-2xl text-ink">{t('kids.all')}</h2>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.values(KID_TYPES).map((k) => (
              <Link key={k.code} to={`/kids/${k.code.toLowerCase()}`} className="rounded-2xl bg-white border border-line p-3 flex flex-col items-center text-center hover:border-indigo">
                <Character code={k.code} kid bust size={72} />
                <span className="mt-1 font-bold text-ink">{k.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    )

  const cur = KID_QUESTIONS[step]
  const color = KID_COLORS[step % KID_COLORS.length]
  return (
    <div className="min-h-[80vh] bg-[#FFF9EF]">
      <div className="mx-auto max-w-3xl px-5 py-8">
        <div className="flex items-center gap-4">
          <button onClick={() => setStep(step - 1)} className="text-ink-soft font-semibold underline disabled:opacity-0" disabled={step === 0}>
            {t('kids.back')}
          </button>
          <div className="flex-1 h-4 rounded-full bg-white overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step}>
            <span className="block h-full rounded-full transition-all" style={{ width: `${(step / total) * 100}%`, background: color }} />
          </div>
          <span className="font-bold text-ink-soft">{t('kids.q', { n: bn(step + 1), total: bn(total) })}</span>
        </div>
        <h1 className="mt-10 text-center font-extrabold text-3xl sm:text-4xl text-ink leading-snug">{cur.q}</h1>
        <div className="mt-10 grid sm:grid-cols-2 gap-5">
          <OptionCard o={cur.a} color={color} picked={answers[cur.id] === cur.a.pole} onPick={() => pick(cur.id, cur.a.pole)} />
          <OptionCard o={cur.b} color={color} picked={answers[cur.id] === cur.b.pole} onPick={() => pick(cur.id, cur.b.pole)} />
        </div>
      </div>
    </div>
  )
}

function ListCard({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div className="rounded-[1.75rem] bg-white p-6 border-4" style={{ borderColor: `${color}55` }}>
      <h2 className="font-extrabold text-2xl" style={{ color }}>
        {title}
      </h2>
      <ul className="mt-4 space-y-3">
        {items.map((x) => (
          <li key={x} className="flex gap-3 text-lg">
            <span className="mt-2 w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function KidResult() {
  const { code = '' } = useParams()
  const [search] = useSearchParams()
  const { t, groups, typeBy } = useContent()
  const k = KID_TYPES[code.toUpperCase()]
  usePageTitle(k ? `${k.name} — ${t('nav.kids')}` : undefined)
  const pcts = useMemo(
    () =>
      (search.get('p') || '')
        .split('-')
        .map(Number)
        .filter((n) => n >= 50 && n <= 100),
    [search],
  )
  if (!k) return <NotFound />
  const g = groups[typeBy[k.code]?.group ?? 'thinker']
  const letters = k.code.split('')
  const poles = letters.map((l) => KID_POLES[l])

  return (
    <div className="bg-[#FFF9EF]">
      <section className="relative isolate overflow-clip" style={{ background: g.soft }}>
        <Scene g={g} className="absolute inset-0 w-full h-full -z-10" />
        <div className="mx-auto max-w-5xl px-5 pt-12 grid md:grid-cols-[1.2fr_1fr] gap-4 items-end">
          <div className="pb-8 md:pb-16 text-center md:text-left">
            <p className="text-xl font-bold text-ink">{t('kids.you')}</p>
            <h1 className="font-extrabold text-5xl sm:text-6xl leading-tight mt-1" style={{ color: g.deep }}>
              {k.name}
            </h1>
            <p className="mt-3 text-2xl font-bold" style={{ color: g.color }}>
              {k.tagline}
            </p>
            <p className="mt-4 text-xl text-ink max-w-[42ch] mx-auto md:mx-0">{k.about}</p>
          </div>
          <div className="flex justify-center md:justify-end md:pr-8">
            <Character code={k.code} kid size={230} className="w-44 md:w-[230px] h-auto" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-12 space-y-6">
        <div className="grid md:grid-cols-3 gap-5">
          <ListCard title={t('kids.shine')} items={poles.map((p) => p.shine)} color="#E8736B" />
          <ListCard title={t('kids.learn')} items={poles.map((p) => p.learn)} color="#4FA3D9" />
          <ListCard title={t('kids.play')} items={poles.map((p) => p.play)} color="#2FA37A" />
        </div>

        <div className="rounded-[1.75rem] bg-white p-6 sm:p-8">
          <h2 className="font-extrabold text-2xl text-ink">{t('kids.scales')}</h2>
          <div className="mt-6 grid sm:grid-cols-2 gap-x-10 gap-y-6">
            {KID_DIMS.map((d, i) => {
              const pole = d.letters.indexOf(letters[i]) as 0 | 1
              const pct = pcts[i]
              const c = KID_COLORS[i]
              return (
                <div key={d.key}>
                  <p className="text-lg font-bold" style={{ color: c }}>
                    {pct ? `${bn(pct)}% ` : ''}
                    {d.names[pole]}
                  </p>
                  <div className="mt-2 h-4 rounded-full overflow-hidden flex" style={{ background: `${c}26` }}>
                    <span className="h-full rounded-full" style={{ width: `${pct || 70}%`, background: c, marginLeft: pole ? 'auto' : 0 }} />
                  </div>
                  <div className="mt-1 flex justify-between text-sm text-ink-soft">
                    <span>{d.names[0]}</span>
                    <span>{d.names[1]}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-[1.75rem] p-6 sm:p-8" style={{ background: g.soft }}>
          <h2 className="font-extrabold text-2xl" style={{ color: g.deep }}>
            {t('kids.tips')}
          </h2>
          <ul className="mt-4 grid sm:grid-cols-2 gap-4">
            {poles.map((p) => (
              <li key={p.tip} className="rounded-2xl bg-white p-4">
                {p.tip}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-ink-soft">{t('kids.note')}</p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-4 no-print">
          <Link to="/kids" className="btn text-white text-lg" style={{ background: '#E8736B' }}>
            {t('kids.retake')}
          </Link>
          <button className="btn btn-ghost" onClick={() => window.print()}>
            {t('result.print')}
          </button>
        </div>
      </div>
    </div>
  )
}
