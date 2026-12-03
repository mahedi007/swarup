import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { ReportExtraTrait } from '../../shared/report'
import { bn } from '../../shared/site'
import { Character } from '../components/Character'
import { api } from '../lib/api'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

interface GuideData {
  id: string
  code: string
  type: string
  name: string | null
  strengths: { title: string; text: string; use: string }[]
  weaknesses: { title: string; text: string; fix: string }[]
  edges: { label: string; pole: string; pct: number; title: string; text: string; practice: string }[]
  topTraits: ReportExtraTrait[]
  lowTraits: ReportExtraTrait[]
  stress: { signs: string; recovery: string }
  weeks: { goal: string; actions: string[] }[]
  prompts: string[]
}

function Part({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14 print-break-avoid">
      <p className="text-sm font-bold text-ink-soft">অধ্যায় {bn(n)}</p>
      <h2 className="font-extrabold text-3xl text-ink">{title}</h2>
      <div className="mt-4 prose-bn">{children}</div>
    </section>
  )
}

export default function Guide() {
  const { id = '' } = useParams()
  const { typeBy, groups, site, t } = useContent()
  const [d, setD] = useState<GuideData | null>(null)
  const [err, setErr] = useState('')
  usePageTitle(t('tools.guide.title'))

  useEffect(() => {
    api.get<GuideData>(`/api/premium/${id}/guide`).then(setD).catch((e) => setErr(e.message))
  }, [id])

  if (!d) return <div className="py-32 text-center text-ink-soft">{err || 'গাইড তৈরি হচ্ছে…'}</div>
  const type = typeBy[d.type]
  const g = groups[type.group]

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="flex justify-between gap-3 no-print">
        <Link to={`/result/${id}#tools`} className="text-ink-soft hover:text-indigo font-semibold">
          ফলাফলে ফিরে যান
        </Link>
        <button className="btn btn-primary !py-2" onClick={() => window.print()}>
          PDF / প্রিন্ট
        </button>
      </div>

      <header className="mt-8 rounded-3xl p-8 sm:p-10 text-center" style={{ background: g.soft }}>
        <Character code={d.code} size={170} className="mx-auto" />
        <p className="mt-4 font-semibold" style={{ color: g.deep }}>
          {site.name}
        </p>
        <h1 className="font-extrabold text-4xl text-ink mt-1">{t('tools.guide.title')}</h1>
        <p className="mt-2 text-xl font-bold" style={{ color: g.deep }}>
          {d.name ? `${d.name}, ` : ''}
          {type.name} ({d.code})
        </p>
        <p className="mt-2 text-ink-soft">{new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </header>

      <p className="mt-10 text-lg">
        এই গাইড আপনার নিজের উত্তর থেকে তৈরি। একবারে পুরোটা পড়ার দরকার নেই — একটি অধ্যায় পড়ুন, একটি অভ্যাস বেছে নিন, আর চার সপ্তাহ পর আবার ফিরে আসুন।
      </p>

      <Part n={1} title="আপনার শক্তিকে কাজে লাগান">
        {d.strengths.map((s) => (
          <div key={s.title} className="mt-4">
            <p className="font-bold text-lg text-ink">{s.title}</p>
            <p className="text-ink-soft">{s.text}</p>
            <p className="mt-1">{s.use}</p>
          </div>
        ))}
      </Part>

      <Part n={2} title="যেখানে বেড়ে ওঠার সুযোগ">
        {d.weaknesses.map((s) => (
          <div key={s.title} className="mt-4">
            <p className="font-bold text-lg text-ink">{s.title}</p>
            <p className="text-ink-soft">{s.text}</p>
            <p className="mt-1">{s.fix}</p>
          </div>
        ))}
      </Part>

      <Part n={3} title="পাঁচ মাত্রায় আপনার উন্নতির কৌশল">
        {d.edges.map((e) => (
          <div key={e.label} className="mt-5 rounded-2xl bg-mist p-5">
            <p className="text-sm text-ink-soft">
              {e.label}: {bn(e.pct)}% {e.pole}
            </p>
            <p className="font-bold text-lg text-ink">{e.title}</p>
            <p>{e.text}</p>
            <p className="mt-2">
              <b style={{ color: g.deep }}>অনুশীলন: </b>
              {e.practice}
            </p>
          </div>
        ))}
      </Part>

      <Part n={4} title="আপনার ১২টি বৈশিষ্ট্য থেকে শিক্ষা">
        <p className="font-bold text-ink">সবচেয়ে উজ্জ্বল</p>
        {d.topTraits.map((x) => (
          <p key={x.key} className="mt-2">
            <b>
              {x.name} ({bn(x.score)}):
            </b>{' '}
            {x.text}
          </p>
        ))}
        <p className="font-bold text-ink mt-6">যত্ন নেওয়ার জায়গা</p>
        {d.lowTraits.map((x) => (
          <p key={x.key} className="mt-2">
            <b>
              {x.name} ({bn(x.score)}):
            </b>{' '}
            {x.text}
          </p>
        ))}
      </Part>

      <Part n={5} title="চাপ চিনুন, চাপ সামলান">
        <p className="font-bold text-ink">আপনার চাপের লক্ষণ</p>
        <p>{d.stress.signs}</p>
        <p className="font-bold text-ink mt-4">ঘুরে দাঁড়ানোর উপায়</p>
        <p>{d.stress.recovery}</p>
      </Part>

      <Part n={6} title="চার সপ্তাহের পরিকল্পনা">
        {d.weeks.map((w, i) => (
          <div key={i} className="mt-5 rounded-2xl border border-line p-5">
            <p className="text-sm font-bold" style={{ color: g.deep }}>
              সপ্তাহ {bn(i + 1)}
            </p>
            <p className="font-bold text-lg text-ink">{w.goal}</p>
            <ul className="mt-2 space-y-1">
              {w.actions.map((a) => (
                <li key={a} className="flex gap-3">
                  <span className="mt-1 w-4 h-4 border-2 border-ink-soft rounded shrink-0" aria-hidden />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Part>

      <Part n={7} title="আত্মজিজ্ঞাসার প্রশ্ন">
        <p className="text-ink-soft">সপ্তাহে একটি প্রশ্ন বেছে নিয়ে ১০ মিনিট লিখুন। উত্তর সুন্দর হওয়ার দরকার নেই, সৎ হওয়াই যথেষ্ট।</p>
        <ol className="mt-3 space-y-4">
          {d.prompts.map((p, i) => (
            <li key={p}>
              <b>
                {bn(i + 1)}. {p}
              </b>
              <div className="mt-2 h-16 border-b border-dashed border-line" />
            </li>
          ))}
        </ol>
      </Part>

      <p className="mt-14 text-center text-ink-soft text-sm">
        {site.name} — {site.tagline}
      </p>
    </div>
  )
}
