import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { bn } from '../../../shared/site'
import { api } from '../../lib/api'
import { useContent } from '../../lib/content'
import { Character } from '../Character'

// ---------------- relationship analysis ----------------
interface RelationResult {
  contextName: string
  intro: string
  me: string
  other: string
  exact: boolean
  score: number
  band: string
  rows: { key: string; label: string; me: string; them: string | null; same: boolean; mesh: string; clash: string }[]
  tips: string[]
}

const CONTEXTS: [string, string][] = [
  ['partner', 'জীবনসঙ্গী / প্রেম'],
  ['friend', 'বন্ধু'],
  ['family', 'পরিবার'],
  ['coworker', 'সহকর্মী / বস'],
]

export function RelationTool({ resultId, color }: { resultId: string; color: string }) {
  const { types, typeBy } = useContent()
  const [context, setContext] = useState('partner')
  const [otherType, setOtherType] = useState('')
  const [code, setCode] = useState('')
  const [res, setRes] = useState<RelationResult | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const out = useRef<HTMLDivElement>(null)

  async function run(by: 'type' | 'code', value: string) {
    setBusy(true)
    setErr('')
    try {
      const r = await api.post<RelationResult>(`/api/premium/${resultId}/relation`, by === 'type' ? { context, otherType: value } : { context, otherResultId: value })
      setRes(r)
      setTimeout(() => out.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <p className="font-bold text-ink">সম্পর্কের ধরন</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {CONTEXTS.map(([k, l]) => (
          <button
            key={k}
            onClick={() => setContext(k)}
            className={`px-4 py-1.5 rounded-full font-semibold border-2 ${context === k ? 'text-white' : 'border-line text-ink-soft'}`}
            style={context === k ? { background: color, borderColor: color } : undefined}
          >
            {l}
          </button>
        ))}
      </div>

      <p className="mt-6 font-bold text-ink">অন্যজনের ধরন বেছে নিন</p>
      <div className="mt-2 grid grid-cols-4 sm:grid-cols-8 gap-2">
        {types.map((x) => (
          <button
            key={x.code}
            onClick={() => {
              setOtherType(x.code)
              run('type', x.code)
            }}
            disabled={busy}
            className={`rounded-2xl border-2 p-1 flex flex-col items-center bg-white ${otherType === x.code ? '' : 'border-transparent'}`}
            style={otherType === x.code ? { borderColor: color } : undefined}
            title={x.name}
          >
            <Character code={x.code} size={48} bust />
            <span className="text-xs font-bold">{x.code}</span>
          </button>
        ))}
      </div>

      <form
        className="mt-5 flex flex-wrap gap-2 items-center"
        onSubmit={(e) => {
          e.preventDefault()
          if (code.trim()) {
            setOtherType('')
            run('code', code.trim())
          }
        }}
      >
        <span className="text-ink-soft text-sm w-full">অথবা তিনি পরীক্ষা দিয়ে থাকলে তাঁর ফলাফলের কোড লিখুন — শতাংশ ধরে আরও নিখুঁত বিশ্লেষণ হবে।</span>
        <input className="field !w-auto flex-1 min-w-[180px] !py-2 tracking-wider" placeholder="যেমন: k7m2xq9prt" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn btn-ghost !py-2" disabled={busy}>
          বিশ্লেষণ করুন
        </button>
      </form>
      {err && <p className="mt-3 text-red-700">{err}</p>}

      {res && (
        <div ref={out} className="mt-8 rounded-3xl border border-line p-6 scroll-mt-28">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center -space-x-3">
              <Character code={res.me} size={70} bust bg />
              <Character code={res.other} size={70} bust bg />
            </div>
            <div className="flex-1 min-w-[200px]">
              <p className="text-sm text-ink-soft">
                {res.contextName}: আপনি ({typeBy[res.me.slice(0, 4)]?.name}) ও {res.exact ? 'তিনি' : 'একজন'} {typeBy[res.other.slice(0, 4)]?.name}
              </p>
              <p className="font-extrabold text-3xl text-ink">
                {bn(res.score)}% <span className="text-lg font-bold text-ink-soft">মিল</span>
              </p>
              <p className="font-semibold" style={{ color }}>
                {res.band}
              </p>
            </div>
          </div>
          <p className="mt-5 text-ink-soft">{res.intro}</p>
          <div className="mt-6 space-y-5">
            {res.rows.map((r) => (
              <div key={r.key} className="rounded-2xl bg-mist p-4">
                <p className="font-bold text-ink">
                  {r.label}:{' '}
                  <span className="font-semibold text-ink-soft">
                    আপনি {r.me}
                    {r.them ? `, তিনি ${r.them}` : ''}
                  </span>
                </p>
                <p className="mt-2">
                  <b className="text-agree">যেখানে মেলে: </b>
                  {r.mesh}
                </p>
                <p className="mt-1">
                  <b className="text-red-700">যেখানে সংঘাত: </b>
                  {r.clash}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 font-bold text-ink">সম্পর্ক ভালো রাখার পরামর্শ</p>
          <ul className="mt-2 space-y-2">
            {res.tips.map((x) => (
              <li key={x} className="flex gap-3">
                <span className="mt-[0.7em] w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ---------------- mini-tests list ----------------
interface ToolsData {
  tests: { id: string; title: string; about: string; kind: string; items: string[] }[]
  done: Record<string, { kind: string; top?: { name: string }; level?: { name: string } }>
}

export function TestsHub({ resultId, color }: { resultId: string; color: string }) {
  const [data, setData] = useState<ToolsData | null>(null)
  useEffect(() => {
    api.get<ToolsData>(`/api/premium/${resultId}/tools`).then(setData).catch(() => {})
  }, [resultId])
  if (!data) return <p className="text-ink-soft">লোড হচ্ছে…</p>
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {data.tests.map((x) => {
        const d = data.done[x.id]
        return (
          <Link key={x.id} to={`/result/${resultId}/test/${x.id}`} className="rounded-2xl border-2 border-line hover:border-indigo p-4 bg-white flex flex-col">
            <span className="font-bold text-ink">{x.title}</span>
            <span className="text-sm text-ink-soft mt-1 flex-1">{x.about}</span>
            <span className="mt-3 text-sm font-bold" style={{ color: d ? color : undefined }}>
              {d ? `আপনার ফল: ${d.top?.name ?? d.level?.name}` : `${bn(x.items.length)}টি প্রশ্ন, শুরু করুন`}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

// ---------------- AI mentor ----------------
interface Msg {
  role: 'user' | 'model'
  text: string
}

const STARTERS = ['আমার জন্য কোন ক্যারিয়ার সবচেয়ে ভালো হবে?', 'এইচএসসির পর কোন বিষয়ে পড়লে ভালো করব?', 'চাপের সময় নিজেকে কীভাবে সামলাব?', 'আমার দুর্বলতা কাটাতে প্রতিদিন কী করতে পারি?']

export function Mentor({ resultId, color }: { resultId: string; color: string }) {
  const key = `swarup.mentor.${resultId}`
  const [status, setStatus] = useState<{ enabled: boolean; remaining: number; limit: number } | null>(null)
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]') as Msg[]
    } catch {
      return []
    }
  })
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api.get<{ enabled: boolean; remaining: number; limit: number }>(`/api/premium/${resultId}/mentor`).then(setStatus).catch(() => {})
  }, [resultId])
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(msgs.slice(-30)))
    } catch {
      /* ignore */
    }
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, key])

  async function send(q: string) {
    const question = q.trim()
    if (!question || busy) return
    const next = [...msgs, { role: 'user' as const, text: question }]
    setMsgs(next)
    setText('')
    setBusy(true)
    setErr('')
    try {
      const r = await api.post<{ reply: string; remaining: number }>(`/api/premium/${resultId}/mentor`, { messages: next })
      setMsgs([...next, { role: 'model', text: r.reply }])
      setStatus((s) => (s ? { ...s, remaining: r.remaining } : s))
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!status) return <p className="text-ink-soft">লোড হচ্ছে…</p>
  if (!status.enabled) return <p className="rounded-2xl bg-mist p-4 text-ink-soft">AI পরামর্শক এই মুহূর্তে চালু নেই। কিছুক্ষণ পর আবার দেখুন।</p>

  return (
    <div className="rounded-3xl border border-line overflow-clip bg-white">
      <div ref={box} className="max-h-[420px] overflow-y-auto p-5 space-y-4">
        {msgs.length === 0 && (
          <div>
            <p className="text-ink-soft">যা জানতে চান, লিখুন। যেমন:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {STARTERS.map((s) => (
                <button key={s} onClick={() => send(s)} className="text-left px-4 py-2 rounded-2xl bg-mist hover:bg-line text-sm">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 whitespace-pre-line leading-relaxed ${m.role === 'user' ? 'text-white rounded-br-md' : 'bg-mist text-ink rounded-bl-md'}`}
              style={m.role === 'user' ? { background: color } : undefined}
            >
              {m.text}
            </div>
          </div>
        ))}
        {busy && <p className="text-ink-soft text-sm">উত্তর লেখা হচ্ছে…</p>}
      </div>
      <form
        className="border-t border-line p-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
      >
        <input className="field !py-2 flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="আপনার প্রশ্ন লিখুন…" maxLength={1000} disabled={busy || status.remaining <= 0} />
        <button className="btn btn-primary !py-2 !px-5" disabled={busy || !text.trim() || status.remaining <= 0}>
          পাঠান
        </button>
      </form>
      <p className="px-4 pb-3 text-xs text-ink-soft">
        আজ আর {bn(status.remaining)}টি প্রশ্ন করতে পারবেন। AI ভুল করতে পারে; গুরুত্বপূর্ণ সিদ্ধান্তে নিজের বিবেচনা ও বিশেষজ্ঞের পরামর্শ নিন।
        {err && <span className="block text-red-700 mt-1">{err}</span>}
      </p>
    </div>
  )
}
