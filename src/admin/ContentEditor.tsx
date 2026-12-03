import { useCallback, useEffect, useMemo, useState } from 'react'
import { COPY_DEFAULTS, COPY_SECTIONS } from '../../shared/copy'
import { DIMENSIONS } from '../../shared/dimensions'
import { FAMOUS, type FamousPerson } from '../../shared/famous'
import { deepMerge, isPlainObject } from '../../shared/merge'
import { QUESTIONS } from '../../shared/questions'
import { bn, SITE } from '../../shared/site'
import { GROUPS, STRATEGIES, TYPES, TYPE_BY_CODE } from '../../shared/types'
import { Character } from '../components/Character'
import { DefaultMark } from '../components/Layout'
import { api } from '../lib/api'
import { useContent } from '../lib/content'
import { adminToken } from '../lib/storage'

type Values = Record<string, unknown>
type Json = unknown

// ---------- generic editor for nested content objects ----------
const LABELS: Record<string, string> = {
  name: 'নাম',
  nameEn: 'উপনাম (দ্বিতীয় লাইন)',
  tagline: 'ট্যাগলাইন',
  summary: 'সংক্ষিপ্ত বর্ণনা',
  overview: 'পরিচিতির অনুচ্ছেদ',
  strengths: 'শক্তি',
  weaknesses: 'দুর্বলতা',
  careers: 'মানানসই কাজের ক্ষেত্র',
  title: 'শিরোনাম',
  text: 'লেখা',
  inner: 'ভেতরের জগৎ',
  strengthUse: 'শক্তি কাজে লাগানোর উপায় (শক্তির তালিকার ক্রমে)',
  weaknessFix: 'দুর্বলতা সামলানোর উপায় (দুর্বলতার তালিকার ক্রমে)',
  love: 'প্রেম ও সম্পর্ক',
  friendship: 'বন্ধুত্ব',
  tips: 'পরামর্শ',
  family: 'পরিবারে',
  career: 'ক্যারিয়ার',
  best: 'যেসব পেশায় উজ্জ্বল',
  avoid: 'যেখানে সতর্ক থাকবেন',
  workplace: 'কর্মক্ষেত্র',
  colleague: 'সহকর্মী হিসেবে',
  manager: 'বস হিসেবে',
  subordinate: 'দলের সদস্য হিসেবে',
  stress: 'চাপ ও পুনরুদ্ধার',
  signs: 'চাপের লক্ষণ',
  recovery: 'ঘুরে দাঁড়ানোর উপায়',
  growth: 'উন্নতির ধাপ',
  matches: 'মানানসই ধরন',
  natural: 'সহজ মিল (ধরনের কোড, যেমন ENFP)',
  label: 'নাম',
  question: 'প্রশ্ন',
  poles: 'দুই প্রান্ত',
  short: 'সংক্ষিপ্ত বর্ণনা',
  about: 'বিস্তারিত',
  colors: 'রং',
  blurb: 'এক লাইনের বর্ণনা',
  color: 'প্রধান রং',
  soft: 'হালকা পটভূমির রং',
  deep: 'গাঢ় লেখার রং',
  letters: 'উপশিরোনাম',
  slight: 'সামান্য ঝোঁক (৫০–৫৯%)',
  moderate: 'মাঝারি ঝোঁক (৬০–৭৪%)',
  strong: 'প্রবল ঝোঁক (৭৫% বা বেশি)',
  mind: 'সামাজিক শক্তি',
  energy: 'দৃষ্টিভঙ্গি',
  nature: 'সিদ্ধান্ত',
  tactics: 'জীবনধারা',
  identity: 'আত্মপরিচয়',
}
const HIDDEN = new Set(['code', 'group', 'key', 'letter'])

function labelFor(key: string, parent?: string) {
  if (parent === 'matches' && key === 'growth') return 'যাঁদের কাছ থেকে শিখবেন (ধরনের কোড)'
  return LABELS[key] ?? key
}

function TextField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const isColor = /^#[0-9a-fA-F]{6}$/.test(value)
  if (isColor) {
    return (
      <label className="flex items-center gap-3">
        {label && <span className="text-sm text-ink-soft w-40">{label}</span>}
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-10 h-10 rounded-lg border border-line" />
        <input className="field !w-32 !py-2" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    )
  }
  const long = value.length > 70 || value.includes('\n')
  return (
    <label className="block">
      {label && <span className="text-sm text-ink-soft">{label}</span>}
      {long ? (
        <textarea className="field mt-1 leading-relaxed" rows={Math.min(8, Math.max(2, Math.ceil(value.length / 80)))} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="field mt-1 !py-2" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

export function ObjEditor({ value, onChange, name, parent }: { value: Json; onChange: (v: Json) => void; name?: string; parent?: string }) {
  if (typeof value === 'string') return <TextField value={value} onChange={onChange} label={name ? labelFor(name, parent) : undefined} />
  if (Array.isArray(value)) {
    const allStrings = value.every((x) => typeof x === 'string')
    return (
      <fieldset className="rounded-2xl border border-line p-4">
        {name && <legend className="px-2 font-display font-bold">{labelFor(name, parent)}</legend>}
        <div className="space-y-3">
          {value.map((item, i) => (
            <div key={i} className="flex gap-2 items-start">
              <span className="mt-2.5 w-6 shrink-0 text-sm text-ink-soft font-display">{bn(i + 1)}</span>
              <div className="flex-1 min-w-0">
                <ObjEditor value={item} parent={name} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
              </div>
              {allStrings && (
                <button type="button" className="mt-2 text-sm text-red-700" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="মুছুন">
                  মুছুন
                </button>
              )}
            </div>
          ))}
        </div>
        {allStrings && (
          <button type="button" className="mt-3 text-sm font-display font-bold text-indigo" onClick={() => onChange([...value, ''])}>
            + আরেকটি যোগ করুন
          </button>
        )}
      </fieldset>
    )
  }
  if (isPlainObject(value)) {
    const keys = Object.keys(value).filter((k) => !HIDDEN.has(k))
    const body = (
      <div className="space-y-4">
        {keys.map((k) => (
          <ObjEditor key={k} name={k} parent={name} value={value[k]} onChange={(v) => onChange({ ...value, [k]: v })} />
        ))}
      </div>
    )
    return name ? (
      <fieldset className="rounded-2xl border border-line p-4">
        <legend className="px-2 font-display font-bold">{labelFor(name, parent)}</legend>
        {body}
      </fieldset>
    ) : (
      body
    )
  }
  return null
}

// ---------- page ----------
const TABS = [
  ['brand', 'ব্র্যান্ড ও লোগো'],
  ['copy', 'পাতার লেখা'],
  ['types', '১৬টি ধরন'],
  ['art', 'চরিত্রের ছবি'],
  ['premium', 'পূর্ণ রিপোর্ট'],
  ['questions', 'প্রশ্নাবলি'],
  ['model', 'মাত্রা, দল ও কৌশল'],
  ['famous', 'বিখ্যাত ব্যক্তিত্ব'],
] as const
type Tab = (typeof TABS)[number][0]

interface Loaded {
  values: Values
  premiumDefaults: Record<string, unknown>
  traitDefaults: unknown
}

function useSaver(reload: () => Promise<void>) {
  const { refresh } = useContent()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const save = useCallback(
    async (key: string, value: unknown, done = 'সংরক্ষিত হয়েছে। সাইটে এখনই দেখা যাবে।') => {
      setBusy(true)
      setMsg('')
      try {
        await api.post('/api/admin/content', { key, value }, adminToken.get())
        await reload()
        await refresh()
        setMsg(value === null ? 'আগের লেখায় ফিরিয়ে আনা হয়েছে।' : done)
      } catch (e) {
        setMsg((e as Error).message)
      } finally {
        setBusy(false)
      }
    },
    [reload, refresh],
  )
  return { save, msg, busy, setMsg }
}

function SaveBar({ onSave, onReset, msg, busy }: { onSave: () => void; onReset?: () => void; msg: string; busy: boolean }) {
  return (
    <div className="sticky bottom-0 -mx-5 md:-mx-8 mt-8 px-5 md:px-8 py-4 bg-mist/95 backdrop-blur border-t border-line flex flex-wrap items-center gap-3 z-10">
      <button className="btn btn-primary" onClick={onSave} disabled={busy}>
        {busy ? 'সংরক্ষণ হচ্ছে…' : 'সংরক্ষণ করুন'}
      </button>
      {onReset && (
        <button
          className="btn btn-ghost"
          disabled={busy}
          onClick={() => {
            if (confirm('এই অংশের সব পরিবর্তন মুছে আগের লেখায় ফিরিয়ে আনবেন?')) onReset()
          }}
        >
          আগের লেখায় ফেরান
        </button>
      )}
      {msg && <span className="text-ink-soft">{msg}</span>}
    </div>
  )
}

function BrandTab({ values, reload }: { values: Values; reload: () => Promise<void> }) {
  const { refresh, logoUrl } = useContent()
  const cur = (values.site as Record<string, unknown>) || {}
  const [form, setForm] = useState({
    name: String(cur.name ?? SITE.name),
    nameEn: String(cur.nameEn ?? SITE.nameEn),
    tagline: String(cur.tagline ?? SITE.tagline),
    description: String(cur.description ?? SITE.description),
    showName: cur.showName === undefined ? true : !!cur.showName,
  })
  const { save, msg, busy, setMsg } = useSaver(reload)

  async function upload(file: File) {
    setMsg('')
    if (file.size > 300_000) return setMsg('লোগো ৩০০KB-এর চেয়ে ছোট হতে হবে।')
    const dataUrl = await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = rej
      r.readAsDataURL(file)
    })
    try {
      await api.put('/api/admin/logo', { dataUrl }, adminToken.get())
      await reload()
      await refresh()
      setMsg('লোগো আপলোড হয়েছে।')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }
  async function removeLogo() {
    await api.del('/api/admin/logo', adminToken.get())
    await reload()
    await refresh()
    setMsg('লোগো সরানো হয়েছে, ডিফল্ট চিহ্ন দেখাবে।')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <section className="bg-white rounded-2xl border border-line p-6">
        <p className="font-display font-bold text-xl">লোগো</p>
        <p className="text-sm text-ink-soft mt-1">SVG (ভেক্টর) সবচেয়ে ভালো, PNG/JPG/WEBP-ও চলবে। সর্বোচ্চ ৩০০KB। লোগো ব্রাউজার ট্যাবের আইকন হিসেবেও বসবে।</p>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <div className="h-20 min-w-20 px-3 rounded-2xl bg-mist grid place-items-center">
            {logoUrl ? <img src={logoUrl} alt="বর্তমান লোগো" className="h-14 w-auto max-w-[220px] object-contain" /> : <DefaultMark size={56} />}
          </div>
          <label className="btn btn-ghost cursor-pointer">
            নতুন লোগো আপলোড
            <input type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          {logoUrl && (
            <button className="text-red-700 underline" onClick={removeLogo}>
              লোগো সরান
            </button>
          )}
        </div>
        <label className="mt-5 flex items-center gap-2 font-display font-semibold">
          <input type="checkbox" className="w-5 h-5 accent-indigo" checked={form.showName} onChange={(e) => setForm({ ...form, showName: e.target.checked })} />
          লোগোর পাশে ব্র্যান্ডের নাম দেখান
        </label>
        <p className="text-sm text-ink-soft mt-1">লোগোতেই নাম লেখা থাকলে এটি বন্ধ করুন।</p>
      </section>

      <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
        <p className="font-display font-bold text-xl">ব্র্যান্ডের নাম ও বর্ণনা</p>
        <TextField label="ব্র্যান্ডের নাম" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <TextField label="ইংরেজি নাম" value={form.nameEn} onChange={(v) => setForm({ ...form, nameEn: v })} />
        <TextField label="ট্যাগলাইন" value={form.tagline} onChange={(v) => setForm({ ...form, tagline: v })} />
        <label className="block">
          <span className="text-sm text-ink-soft">সাইটের বর্ণনা (গুগল ও ফেসবুক শেয়ারে দেখায়)</span>
          <textarea className="field mt-1" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
      </section>
      <SaveBar msg={msg} busy={busy} onSave={() => save('site', form)} onReset={() => save('site', null)} />
    </div>
  )
}

function CopyTab({ values, reload }: { values: Values; reload: () => Promise<void> }) {
  const saved = (values.copy as Record<string, string>) || {}
  const [section, setSection] = useState(COPY_SECTIONS[0].id)
  const [form, setForm] = useState<Record<string, string>>({ ...COPY_DEFAULTS, ...saved })
  const { save, msg, busy } = useSaver(reload)
  const sec = COPY_SECTIONS.find((s) => s.id === section)!

  function changedOnly() {
    return Object.fromEntries(Object.entries(form).filter(([k, v]) => v !== COPY_DEFAULTS[k]))
  }

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap gap-2">
        {COPY_SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`px-4 py-1.5 rounded-full font-display font-semibold border ${section === s.id ? 'bg-indigo text-white border-indigo' : 'bg-white border-line text-ink-soft'}`}
          >
            {s.title}
          </button>
        ))}
      </div>
      <section className="mt-5 bg-white rounded-2xl border border-line p-6 space-y-5">
        {sec.fields.map((f) => (
          <label key={f.key} className="block">
            <span className="flex justify-between gap-3">
              <span className="font-display font-semibold">{f.label}</span>
              {form[f.key] !== f.value && (
                <button type="button" className="text-sm text-indigo underline" onClick={() => setForm({ ...form, [f.key]: f.value })}>
                  আগের লেখা
                </button>
              )}
            </span>
            {f.multiline ? (
              <textarea className="field mt-1 leading-relaxed" rows={Math.min(10, Math.max(2, form[f.key].split('\n').length + Math.ceil(form[f.key].length / 90)))} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            ) : (
              <input className="field mt-1 !py-2" value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
            )}
            {f.hint && <span className="text-sm text-ink-soft">{f.hint}</span>}
          </label>
        ))}
      </section>
      <SaveBar msg={msg} busy={busy} onSave={() => save('copy', changedOnly())} onReset={() => save('copy', null)} />
    </div>
  )
}

function TypePicker({ code, setCode }: { code: string; setCode: (c: string) => void }) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
      {TYPES.map((t) => (
        <button
          key={t.code}
          onClick={() => setCode(t.code)}
          className={`rounded-xl border-2 p-1.5 flex flex-col items-center ${code === t.code ? 'border-indigo bg-white' : 'border-transparent bg-white/60'}`}
        >
          <Character code={t.code} size={44} bust bg />
          <span className="text-xs font-display font-bold">{t.code}</span>
        </button>
      ))}
    </div>
  )
}

const FREE_FIELDS = ['name', 'nameEn', 'tagline', 'summary', 'overview', 'strengths', 'weaknesses', 'careers'] as const

function TypesTab({ values, reload }: { values: Values; reload: () => Promise<void> }) {
  const [code, setCode] = useState('INTJ')
  const base = useMemo(() => {
    const merged = deepMerge(TYPE_BY_CODE[code], values[`type:${code}`]) as unknown as Record<string, unknown>
    return Object.fromEntries(FREE_FIELDS.map((k) => [k, merged[k]]))
  }, [code, values])
  const [form, setForm] = useState<Json>(base)
  useEffect(() => {
    setForm(base)
  }, [base])
  const { save, msg, busy } = useSaver(reload)
  return (
    <div className="max-w-3xl">
      <TypePicker code={code} setCode={setCode} />
      <p className="mt-6 text-sm text-ink-soft">এই লেখাগুলো ধরনের পাতা আর ফলাফলের বিনামূল্যের অংশে দেখায়।</p>
      <section className="mt-3 bg-white rounded-2xl border border-line p-6">
        <ObjEditor value={form} onChange={setForm} />
      </section>
      <SaveBar msg={msg} busy={busy} onSave={() => save(`type:${code}`, form)} onReset={() => save(`type:${code}`, null)} />
    </div>
  )
}

function PremiumTab({ data, reload }: { data: Loaded; reload: () => Promise<void> }) {
  const [code, setCode] = useState('INTJ')
  const [mode, setMode] = useState<'type' | 'traits'>('type')
  const key = mode === 'type' ? `premium:${code}` : 'traittext'
  const base = useMemo(
    () => (mode === 'type' ? deepMerge(data.premiumDefaults[code], data.values[key]) : deepMerge(data.traitDefaults, data.values.traittext)),
    [mode, code, key, data],
  )
  const [form, setForm] = useState<Json>(base)
  useEffect(() => {
    setForm(base)
  }, [base])
  const { save, msg, busy } = useSaver(reload)
  return (
    <div className="max-w-3xl">
      <div className="flex gap-2 mb-5">
        <button onClick={() => setMode('type')} className={`px-4 py-1.5 rounded-full font-display font-semibold border ${mode === 'type' ? 'bg-indigo text-white border-indigo' : 'bg-white border-line'}`}>
          ধরন অনুযায়ী অধ্যায়
        </button>
        <button onClick={() => setMode('traits')} className={`px-4 py-1.5 rounded-full font-display font-semibold border ${mode === 'traits' ? 'bg-indigo text-white border-indigo' : 'bg-white border-line'}`}>
          শতাংশভিত্তিক অনুচ্ছেদ
        </button>
      </div>
      {mode === 'type' ? (
        <TypePicker code={code} setCode={setCode} />
      ) : (
        <p className="text-sm text-ink-soft">প্রতিটি মাত্রার দুই প্রান্তের জন্য তিনটি অনুচ্ছেদ। ব্যবহারকারীর শতাংশ অনুযায়ী একটি বেছে নেওয়া হয়। প্রথম ব্লকটি প্রথম প্রান্তের (E, N, T, J, A), দ্বিতীয়টি দ্বিতীয় প্রান্তের।</p>
      )}
      <p className="mt-6 text-sm text-ink-soft">এই লেখা শুধু পেমেন্টের পরে দেখা যায়, আর কখনো ব্রাউজারে আগে পাঠানো হয় না।</p>
      <section className="mt-3 bg-white rounded-2xl border border-line p-6">
        <ObjEditor value={form} onChange={setForm} />
      </section>
      <SaveBar msg={msg} busy={busy} onSave={() => save(key, form)} onReset={() => save(key, null)} />
    </div>
  )
}

function QuestionsTab({ values, reload }: { values: Values; reload: () => Promise<void> }) {
  const saved = (values.questions as Record<string, string>) || {}
  const [form, setForm] = useState<Record<number, string>>(() => Object.fromEntries(QUESTIONS.map((q) => [q.id, saved[q.id] || q.text])))
  const { save, msg, busy } = useSaver(reload)
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-ink-soft">শুধু বাক্যের ভাষা বদলান, অর্থ নয়। প্রতিটি বাক্য কোন মাত্রার কোন প্রান্তকে মাপে, তা পাশে লেখা আছে। অর্থ উল্টে গেলে ফলাফল ভুল আসবে।</p>
      <div className="mt-4 space-y-3">
        {QUESTIONS.map((q) => {
          const d = DIMENSIONS.find((x) => x.key === q.dim)!
          return (
            <div key={q.id} className="bg-white rounded-2xl border border-line p-4">
              <p className="text-sm text-ink-soft">
                প্রশ্ন {bn(q.id)}: একমত হলে বোঝায় <b style={{ color: d.colors[0] }}>{d.poles[q.pole].name}</b> ({d.label})
              </p>
              <textarea className="field mt-2" rows={2} value={form[q.id]} onChange={(e) => setForm({ ...form, [q.id]: e.target.value })} />
            </div>
          )
        })}
      </div>
      <SaveBar
        msg={msg}
        busy={busy}
        onSave={() => save('questions', Object.fromEntries(QUESTIONS.filter((q) => form[q.id].trim() && form[q.id] !== q.text).map((q) => [q.id, form[q.id].trim()])))}
        onReset={() => save('questions', null)}
      />
    </div>
  )
}

function ModelTab({ values, reload }: { values: Values; reload: () => Promise<void> }) {
  const [part, setPart] = useState<'groups' | 'dimensions' | 'strategies'>('groups')
  const defaults = useMemo(
    () => ({
      groups: GROUPS,
      dimensions: Object.fromEntries(DIMENSIONS.map((d) => [d.key, d])),
      strategies: STRATEGIES,
    }),
    [],
  )
  const base = useMemo(() => deepMerge(defaults[part] as Json, values[part]), [part, values, defaults])
  const [form, setForm] = useState<Json>(base)
  useEffect(() => {
    setForm(base)
  }, [base])
  const { save, msg, busy } = useSaver(reload)
  const names = { groups: 'চারটি দল ও তাদের রং', dimensions: 'পাঁচটি মাত্রা', strategies: 'চারটি কৌশল' }
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap gap-2 mb-5">
        {(Object.keys(names) as (keyof typeof names)[]).map((k) => (
          <button key={k} onClick={() => setPart(k)} className={`px-4 py-1.5 rounded-full font-display font-semibold border ${part === k ? 'bg-indigo text-white border-indigo' : 'bg-white border-line'}`}>
            {names[k]}
          </button>
        ))}
      </div>
      <section className="bg-white rounded-2xl border border-line p-6">
        <ObjEditor value={form} onChange={setForm} />
      </section>
      <SaveBar msg={msg} busy={busy} onSave={() => save(part, form)} onReset={() => save(part, null)} />
    </div>
  )
}

function FamousTab({ values, reload }: { values: Values; reload: () => Promise<void> }) {
  const all = useMemo(() => ({ ...FAMOUS, ...((values.famous as Record<string, FamousPerson[]>) || {}) }), [values])
  const [code, setCode] = useState('INTJ')
  const [list, setList] = useState<FamousPerson[]>(all[code] ?? [])
  useEffect(() => {
    setList(all[code] ?? [])
  }, [all, code])
  const { save, msg, busy } = useSaver(reload)
  const set = (i: number, k: keyof FamousPerson, v: string) => setList(list.map((p, j) => (j === i ? { ...p, [k]: v } : p)))
  return (
    <div className="max-w-3xl">
      <TypePicker code={code} setCode={setCode} />
      <p className="mt-6 text-sm text-ink-soft">
        প্রতিটি ধরনের পাতার নিচে এঁদের দেখানো হয়। ছবি দিতে চাইলে ছবির পূর্ণ লিংক (https://…) দিন — যেমন উইকিমিডিয়া কমন্সের মুক্ত লাইসেন্সের ছবি। ছবি না দিলে সাইটের নিজস্ব ধাঁচে আঁকা একটি অবয়ব দেখাবে। সবচেয়ে ভালো দেখায় স্বচ্ছ পটভূমির (PNG/SVG) ইলাস্ট্রেশন।
      </p>
      <div className="mt-4 space-y-3">
        {list.map((p, i) => (
          <div key={i} className="bg-white rounded-2xl border border-line p-4 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <TextField label="নাম" value={p.name} onChange={(v) => set(i, 'name', v)} />
            <TextField label="পরিচয়" value={p.role} onChange={(v) => set(i, 'role', v)} />
            <button className="text-sm text-red-700 mb-2" onClick={() => setList(list.filter((_, j) => j !== i))}>
              মুছুন
            </button>
            <label className="sm:col-span-3 block">
              <span className="text-sm font-semibold text-ink-soft">কেন এই ধরন? (“কেন?” বোতামে দেখাবে)</span>
              <textarea className="field mt-1 min-h-16" value={p.why ?? ''} onChange={(e) => set(i, 'why', e.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-ink-soft">ছবি না থাকলে অবয়ব</span>
              <select className="field mt-1" value={p.g ?? 'm'} onChange={(e) => set(i, 'g', e.target.value)}>
                <option value="m">পুরুষ</option>
                <option value="f">নারী</option>
              </select>
            </label>
            <div className="sm:col-span-2">
              <TextField label="ছবি বা ইলাস্ট্রেশনের লিংক (ঐচ্ছিক, https://…)" value={p.image ?? ''} onChange={(v) => set(i, 'image', v)} />
            </div>
          </div>
        ))}
      </div>
      <button className="mt-3 font-bold text-indigo" onClick={() => setList([...list, { name: '', role: '', why: '', g: 'm', image: '' }])}>
        + আরেকজন যোগ করুন
      </button>
      <SaveBar
        msg={msg}
        busy={busy}
        onSave={() => {
          const cleaned = list.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), role: p.role.trim(), why: (p.why ?? '').trim(), g: p.g === 'f' ? ('f' as const) : ('m' as const), image: /^https:\/\//.test((p.image ?? '').trim()) ? p.image!.trim() : '' }))
          const base = (values.famous as Record<string, FamousPerson[]>) || {}
          save('famous', { ...base, [code]: cleaned })
        }}
        onReset={() => {
          const base = { ...((values.famous as Record<string, FamousPerson[]>) || {}) }
          delete base[code]
          save('famous', Object.keys(base).length ? base : null)
        }}
      />
    </div>
  )
}

function ArtTab() {
  const { artUrl, refresh, typeBy } = useContent()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState('')

  async function upload(code: string, file: File | undefined) {
    if (!file) return
    setMsg('')
    if (file.size > 650_000) return setMsg('ছবিটি ৬৫০KB-এর চেয়ে ছোট হতে হবে।')
    setBusy(code)
    try {
      const dataUrl = await new Promise<string>((res, rej) => {
        const r = new FileReader()
        r.onload = () => res(String(r.result))
        r.onerror = rej
        r.readAsDataURL(file)
      })
      await api.put(`/api/admin/art/${code}`, { dataUrl }, adminToken.get())
      await refresh()
      setMsg(`${code}-এর ছবি বদলানো হয়েছে।`)
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setBusy('')
    }
  }
  async function remove(code: string) {
    await api.del(`/api/admin/art/${code}`, adminToken.get())
    await refresh()
    setMsg(`${code}-এ আবার সাইটের আঁকা চরিত্র ফিরেছে।`)
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-line p-6 max-w-3xl">
        <p className="font-display font-bold text-xl">নিজের ইলাস্ট্রেশন বসান</p>
        <p className="mt-2 text-ink-soft">
          ফলাফল পাতা, ধরনের পাতা আর সব ধরনের তালিকায় দাঁড়ানো চরিত্রের জায়গায় আপনার ছবি বসবে। স্বচ্ছ পটভূমির SVG বা PNG দিন, লম্বালম্বি (মোটামুটি ২:৩ মাপের), পুরো শরীর দেখা যায় এমন। সর্বোচ্চ ৬৫০KB। ছোট গোল ছবিগুলোতে সাইটের নিজের চরিত্রই থাকবে।
        </p>
        {msg && <p className="mt-3 font-semibold text-indigo">{msg}</p>}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TYPES.map((x) => {
          const url = artUrl(x.code)
          return (
            <div key={x.code} className="bg-white rounded-2xl border border-line p-4 flex flex-col items-center text-center">
              <div className="h-44 flex items-end">
                {url ? <img src={url} alt="" className="h-44 w-auto object-contain" /> : <Character code={x.code} size={110} />}
              </div>
              <p className="mt-2 font-display font-bold">
                {typeBy[x.code]?.name} <span className="text-ink-soft font-semibold">{x.code}</span>
              </p>
              <p className="text-xs text-ink-soft">{url ? 'আপনার ছবি' : 'সাইটের আঁকা চরিত্র'}</p>
              <div className="mt-2 flex gap-3 text-sm font-semibold">
                <label className="cursor-pointer text-indigo underline">
                  {busy === x.code ? 'আপলোড হচ্ছে…' : url ? 'বদলান' : 'ছবি দিন'}
                  <input type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" className="sr-only" onChange={(e) => upload(x.code, e.target.files?.[0])} />
                </label>
                {url && (
                  <button className="text-red-700 underline" onClick={() => remove(x.code)}>
                    সরান
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function ContentEditor() {
  const [tab, setTab] = useState<Tab>('brand')
  const [data, setData] = useState<Loaded | null>(null)
  const [err, setErr] = useState('')

  const reload = useCallback(async () => {
    try {
      setData(await api.get<Loaded>('/api/admin/content', adminToken.get()))
    } catch (e) {
      setErr((e as Error).message)
    }
  }, [])
  useEffect(() => {
    reload()
  }, [reload])

  if (!data) return <p className="text-ink-soft">{err || 'লোড হচ্ছে…'}</p>

  return (
    <div>
      <div className="flex flex-wrap gap-1 rounded-2xl bg-white border border-line p-1 mb-6 w-fit">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl font-display font-semibold ${tab === k ? 'bg-indigo text-white' : 'text-ink-soft'}`}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'brand' && <BrandTab values={data.values} reload={reload} />}
      {tab === 'copy' && <CopyTab values={data.values} reload={reload} />}
      {tab === 'types' && <TypesTab values={data.values} reload={reload} />}
      {tab === 'art' && <ArtTab />}
      {tab === 'premium' && <PremiumTab data={data} reload={reload} />}
      {tab === 'questions' && <QuestionsTab values={data.values} reload={reload} />}
      {tab === 'model' && <ModelTab values={data.values} reload={reload} />}
      {tab === 'famous' && <FamousTab values={data.values} reload={reload} />}
    </div>
  )
}
