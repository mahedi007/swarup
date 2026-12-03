import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bn } from '../../shared/site'
import { api } from '../lib/api'
import { usePageTitle } from '../lib/usePageTitle'

interface TestDef {
  id: string
  title: string
  about: string
  kind: 'profile' | 'level'
  items: string[]
}
interface Category {
  key: string
  name: string
  about: string
  tips: string[]
}
interface MiniResult {
  kind: 'profile' | 'level'
  scores?: { key: string; name: string; pct: number }[]
  top?: Category
  level?: { name: string; about: string; tips: string[]; score: number; max: number }
}

const SCALE = ['পুরোপুরি দ্বিমত', 'দ্বিমত', 'নিরপেক্ষ', 'একমত', 'পুরোপুরি একমত']

export default function MiniTest() {
  const { id = '', testId = '' } = useParams()
  const [test, setTest] = useState<TestDef | null>(null)
  const [answers, setAnswers] = useState<(number | undefined)[]>([])
  const [result, setResult] = useState<MiniResult | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  usePageTitle(test?.title)

  useEffect(() => {
    api
      .get<{ tests: TestDef[]; done: Record<string, MiniResult> }>(`/api/premium/${id}/tools`)
      .then((d) => {
        const tt = d.tests.find((x) => x.id === testId)
        if (!tt) return setErr('টেস্টটি খুঁজে পাওয়া যায়নি।')
        setTest(tt)
        setAnswers(new Array(tt.items.length).fill(undefined))
        if (d.done[testId]) setResult(d.done[testId])
      })
      .catch((e) => setErr(e.message))
  }, [id, testId])

  async function submit() {
    setBusy(true)
    setErr('')
    try {
      const r = await api.post<MiniResult>(`/api/premium/${id}/tools`, { testId, answers })
      setResult(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!test) return <div className="py-32 text-center text-ink-soft">{err || 'লোড হচ্ছে…'}</div>
  const done = answers.filter((a) => a !== undefined).length

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link to={`/result/${id}#tools`} className="text-ink-soft hover:text-indigo font-semibold">
        ফলাফলে ফিরে যান
      </Link>
      <h1 className="mt-4 font-extrabold text-3xl sm:text-4xl text-ink">{test.title}</h1>
      <p className="mt-2 text-ink-soft">{test.about}</p>

      {result ? (
        <div className="mt-8 rounded-3xl bg-mist p-6 sm:p-8">
          {result.kind === 'profile' && result.top && result.scores && (
            <>
              <p className="text-ink-soft">আপনার প্রধান ধরন</p>
              <p className="font-extrabold text-3xl text-indigo mt-1">{result.top.name}</p>
              <p className="mt-3 text-lg">{result.top.about}</p>
              <div className="mt-6 space-y-3">
                {[...result.scores]
                  .sort((a, b) => b.pct - a.pct)
                  .map((s) => (
                    <div key={s.key}>
                      <div className="flex justify-between text-sm font-semibold">
                        <span>{s.name}</span>
                        <span>{bn(s.pct)}%</span>
                      </div>
                      <div className="mt-1 h-2.5 rounded-full bg-white">
                        <div className="h-full rounded-full bg-indigo" style={{ width: `${s.pct}%` }} />
                      </div>
                    </div>
                  ))}
              </div>
              <p className="mt-6 font-bold">পরামর্শ</p>
              <ul className="mt-2 list-disc pl-5 space-y-1">
                {result.top.tips.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          )}
          {result.kind === 'level' && result.level && (
            <>
              <p className="text-ink-soft">
                আপনার স্কোর {bn(result.level.score)} / {bn(result.level.max)}
              </p>
              <p className="font-extrabold text-3xl text-indigo mt-1">{result.level.name}</p>
              <div className="mt-3 h-3 rounded-full bg-white">
                <div className="h-full rounded-full bg-gradient-to-r from-agree via-turmeric to-red-500" style={{ width: `${(result.level.score / result.level.max) * 100}%` }} />
              </div>
              <p className="mt-4 text-lg">{result.level.about}</p>
              <ul className="mt-3 list-disc pl-5 space-y-1">
                {result.level.tips.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-ink-soft">এটি একটি আত্মমূল্যায়ন, কোনো চিকিৎসা নির্ণয় নয়।</p>
            </>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              className="btn btn-ghost"
              onClick={() => {
                setResult(null)
                setAnswers(new Array(test.items.length).fill(undefined))
              }}
            >
              আবার দিন
            </button>
            <Link to={`/result/${id}#tools`} className="btn btn-primary">
              অন্য টেস্টগুলো দেখুন
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            {test.items.map((q, i) => (
              <div key={i} className="rounded-3xl border border-line p-5">
                <p className="font-semibold text-lg text-ink">
                  {bn(i + 1)}. {q}
                </p>
                <div className="mt-3 grid grid-cols-5 gap-1.5" role="radiogroup">
                  {SCALE.map((label, v) => (
                    <button
                      key={v}
                      role="radio"
                      aria-checked={answers[i] === v}
                      onClick={() => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))}
                      className={`rounded-xl py-2 px-1 text-xs sm:text-sm font-semibold border-2 transition-colors ${answers[i] === v ? 'bg-indigo border-indigo text-white' : 'border-line text-ink-soft hover:border-indigo'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {err && <p className="mt-4 text-red-700">{err}</p>}
          <button className="btn btn-primary mt-6 w-full sm:w-auto" onClick={submit} disabled={busy || done < test.items.length}>
            {busy ? 'হিসাব হচ্ছে…' : done < test.items.length ? `আরও ${bn(test.items.length - done)}টি বাকি` : 'ফলাফল দেখুন'}
          </button>
        </>
      )}
    </div>
  )
}
