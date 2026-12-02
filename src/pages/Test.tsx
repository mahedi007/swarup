import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QUESTIONS, QUESTIONS_PER_PAGE } from '../../shared/questions'
import { bn } from '../../shared/site'
import { api } from '../lib/api'
import { myResults, progress } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

const VALUES = [3, 2, 1, 0, -1, -2, -3]
const SIZES = [52, 44, 36, 28, 36, 44, 52]
const LABELS = ['পুরোপুরি একমত', 'একমত', 'কিছুটা একমত', 'নিরপেক্ষ', 'কিছুটা দ্বিমত', 'দ্বিমত', 'পুরোপুরি দ্বিমত']
const PAGES = Math.ceil(QUESTIONS.length / QUESTIONS_PER_PAGE)

function Scale({ qid, value, onPick }: { qid: number; value: number | undefined; onPick: (v: number) => void }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 [--dot-scale:0.78] sm:[--dot-scale:1]" role="radiogroup" aria-label="উত্তর বেছে নিন">
      <span className="hidden sm:block w-20 text-right font-display font-bold text-agree">একমত</span>
      {VALUES.map((v, i) => {
        const color = v > 0 ? 'var(--color-agree)' : v < 0 ? 'var(--color-disagree)' : '#9aa0b8'
        const selected = value === v
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={LABELS[i]}
            title={LABELS[i]}
            id={i === 0 ? `q-${qid}-first` : undefined}
            onClick={() => onPick(v)}
            className="dot grid place-items-center"
            style={{ width: `calc(${SIZES[i]}px * var(--dot-scale))`, height: `calc(${SIZES[i]}px * var(--dot-scale))`, borderColor: color, background: selected ? color : 'transparent' }}
          >
            {selected && (
              <svg width="45%" height="45%" viewBox="0 0 20 20" aria-hidden>
                <path d="M4.5 10.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        )
      })}
      <span className="hidden sm:block w-20 font-display font-bold text-disagree">দ্বিমত</span>
    </div>
  )
}

export default function Test() {
  usePageTitle('ব্যক্তিত্ব পরীক্ষা')
  const nav = useNavigate()
  const saved = useMemo(() => progress.get(), [])
  const [answers, setAnswers] = useState<Record<number, number>>(saved.answers)
  const [page, setPage] = useState(Math.min(saved.page, PAGES))
  const [info, setInfo] = useState({ name: '', gender: 'skip', age: 'skip', email: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const refs = useRef<Record<number, HTMLDivElement | null>>({})

  useEffect(() => progress.set({ answers, page }), [answers, page])
  useEffect(() => window.scrollTo({ top: 0 }), [page])

  const pageQs = QUESTIONS.slice(page * QUESTIONS_PER_PAGE, (page + 1) * QUESTIONS_PER_PAGE)
  const answeredCount = Object.keys(answers).length
  const pct = Math.round((answeredCount / QUESTIONS.length) * 100)
  const pageDone = pageQs.every((q) => answers[q.id] !== undefined)
  const onInfo = page >= PAGES

  function pick(qid: number, v: number, idx: number) {
    const first = answers[qid] === undefined
    setAnswers((a) => ({ ...a, [qid]: v }))
    if (first) {
      const next = pageQs[idx + 1]
      if (next) {
        setTimeout(() => refs.current[next.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
      }
    }
  }

  function goNext() {
    if (!pageDone) {
      const missing = pageQs.find((q) => answers[q.id] === undefined)
      if (missing) refs.current[missing.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setPage((p) => p + 1)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await api.post<{ id: string; code: string }>('/api/results', { answers, ...info })
      myResults.add({ id: res.id, code: res.code, at: Date.now() })
      progress.clear()
      nav(`/result/${res.id}`)
    } catch (err) {
      setError((err as Error).message)
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white">
      {/* progress */}
      <div className="sticky top-[68px] z-30 bg-white border-b border-line">
        <div className="mx-auto max-w-3xl px-5 py-3 flex items-center gap-4">
          <div className="flex-1 h-2.5 rounded-full bg-mist overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-indigo transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
          <span className="font-display font-bold text-indigo tabular-nums w-14 text-right">{bn(pct)}%</span>
        </div>
      </div>

      {page === 0 && (
        <div className="bg-mist">
          <div className="mx-auto max-w-3xl px-5 py-10">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-indigo">শুরু করার আগে</h1>
            <ul className="mt-5 grid sm:grid-cols-3 gap-5 text-ink-soft">
              <li>
                <b className="block font-display text-ink text-lg">সৎ থাকুন</b>
                আপনি যেমন হতে চান নয়, আপনি যেমন আছেন — সেভাবে উত্তর দিন।
              </li>
              <li>
                <b className="block font-display text-ink text-lg">মাঝামাঝি কম বাছুন</b>
                নিরপেক্ষ উত্তর যত কম দেবেন, ফলাফল তত স্পষ্ট হবে।
              </li>
              <li>
                <b className="block font-display text-ink text-lg">বেশি ভাববেন না</b>
                প্রথমে মনে যা আসে, সেটাই সাধারণত সবচেয়ে সঠিক।
              </li>
            </ul>
          </div>
        </div>
      )}

      {!onInfo ? (
        <div className="mx-auto max-w-3xl px-5 pb-16">
          <p className="pt-8 text-center text-ink-soft font-display">
            ধাপ {bn(page + 1)} / {bn(PAGES)}
          </p>
          {pageQs.map((q, idx) => {
            const answered = answers[q.id] !== undefined
            const firstOpen = pageQs.findIndex((x) => answers[x.id] === undefined)
            const active = idx === firstOpen
            return (
              <div
                key={q.id}
                ref={(el) => {
                  refs.current[q.id] = el
                }}
                className={`py-10 border-b border-line last:border-0 transition-opacity duration-200 ${answered && !active ? 'opacity-45 hover:opacity-100' : ''}`}
              >
                <p className="text-center font-display font-semibold text-xl sm:text-[1.55rem] leading-snug max-w-[34ch] mx-auto mb-7">{q.text}</p>
                <Scale qid={q.id} value={answers[q.id]} onPick={(v) => pick(q.id, v, idx)} />
                <div className="flex sm:hidden justify-between mt-3 px-1 text-sm font-display font-bold">
                  <span className="text-agree">একমত</span>
                  <span className="text-disagree">দ্বিমত</span>
                </div>
              </div>
            )
          })}

          <div className="mt-6 flex justify-between gap-4">
            <button className="btn btn-ghost" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
              আগের ধাপ
            </button>
            <button className="btn btn-primary" onClick={goNext} aria-disabled={!pageDone}>
              {page === PAGES - 1 ? 'শেষ ধাপে যান' : 'পরের ধাপ'}
            </button>
          </div>
          {!pageDone && <p className="mt-3 text-right text-sm text-ink-soft">এগোতে এই ধাপের সবগুলো বাক্যের উত্তর দিন।</p>}
        </div>
      ) : (
        <form onSubmit={submit} className="mx-auto max-w-xl px-5 py-14">
          <h1 className="font-display font-extrabold text-3xl text-indigo">আর একটু বাকি</h1>
          <p className="mt-2 text-ink-soft">নিচের তথ্যগুলো ঐচ্ছিক। নাম দিলে রিপোর্টে আপনার নাম থাকবে।</p>

          <label className="block mt-8">
            <span className="font-display font-semibold">আপনার নাম</span>
            <input className="field mt-1.5" value={info.name} maxLength={60} onChange={(e) => setInfo({ ...info, name: e.target.value })} placeholder="যেমন: তানভীর" />
          </label>

          <fieldset className="mt-6">
            <legend className="font-display font-semibold">লিঙ্গ</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                ['female', 'নারী'],
                ['male', 'পুরুষ'],
                ['other', 'অন্যান্য'],
                ['skip', 'বলতে চাই না'],
              ].map(([v, l]) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setInfo({ ...info, gender: v })}
                  className={`px-4 py-2 rounded-full border-2 font-display font-semibold ${info.gender === v ? 'border-indigo bg-indigo text-white' : 'border-line'}`}
                  aria-pressed={info.gender === v}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="font-display font-semibold">বয়স</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                ['<18', '১৮-র কম'],
                ['18-24', '১৮–২৪'],
                ['25-34', '২৫–৩৪'],
                ['35-44', '৩৫–৪৪'],
                ['45+', '৪৫+'],
              ].map(([v, l]) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setInfo({ ...info, age: v })}
                  className={`px-4 py-2 rounded-full border-2 font-display font-semibold ${info.age === v ? 'border-indigo bg-indigo text-white' : 'border-line'}`}
                  aria-pressed={info.age === v}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block mt-6">
            <span className="font-display font-semibold">ইমেইল</span>
            <input type="email" className="field mt-1.5" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} placeholder="ফলাফলের লিংক হারালে খুঁজে পেতে সাহায্য করবে" />
          </label>

          {error && <p className="mt-5 rounded-xl bg-red-50 text-red-700 px-4 py-3">{error}</p>}

          <div className="mt-8 flex justify-between gap-4">
            <button type="button" className="btn btn-ghost" onClick={() => setPage(PAGES - 1)}>
              আগের ধাপ
            </button>
            <button className="btn btn-primary text-lg !px-8" disabled={submitting || answeredCount < QUESTIONS.length}>
              {submitting ? 'ফলাফল তৈরি হচ্ছে…' : 'ফলাফল দেখুন'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
