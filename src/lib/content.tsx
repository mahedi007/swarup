import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { COPY_DEFAULTS } from '../../shared/copy'
import { DIMENSIONS, type Dimension, type DimKey } from '../../shared/dimensions'
import { FAMOUS, type FamousPerson } from '../../shared/famous'
import { deepMerge, fill } from '../../shared/merge'
import { QUESTIONS, type Question } from '../../shared/questions'
import { SITE } from '../../shared/site'
import { GROUPS, STRATEGIES, TYPES, type Group, type GroupKey, type PType, type Strategy } from '../../shared/types'

export interface SiteInfo {
  name: string
  nameEn: string
  tagline: string
  description: string
  showName: boolean
  logoVersion: number | null
}

export interface Overrides {
  site?: Partial<SiteInfo>
  copy?: Record<string, string>
  types?: Record<string, Partial<PType>>
  questions?: Record<string, string>
  groups?: Record<string, Partial<Group>>
  dimensions?: Record<string, Partial<Dimension>>
  strategies?: Record<string, Partial<Strategy>>
  famous?: Record<string, FamousPerson[]>
  art?: Record<string, number>
}

export interface ContentApi {
  site: SiteInfo
  logoUrl: string | null
  t: (key: string, vars?: Record<string, string | number>) => string
  types: PType[]
  typeBy: Record<string, PType>
  groups: Record<GroupKey, Group>
  dims: Dimension[]
  dimBy: Record<DimKey, Dimension>
  strategies: Record<string, Strategy>
  questions: Question[]
  famous: Record<string, FamousPerson[]>
  /** uploaded illustration for a type, if the admin added one */
  artUrl: (code: string) => string | null
  refresh: () => Promise<void>
}

const CACHE = 'swarup.content.v1'
const DEFAULT_SITE: SiteInfo = {
  name: SITE.name,
  nameEn: SITE.nameEn,
  tagline: SITE.tagline,
  description: SITE.description,
  showName: true,
  logoVersion: null,
}

export function buildContent(o: Overrides, refresh: () => Promise<void>): ContentApi {
  const site = { ...DEFAULT_SITE, ...(o.site || {}) } as SiteInfo
  const copy = { ...COPY_DEFAULTS, ...(o.copy || {}) }
  const types = TYPES.map((x) => ({ ...deepMerge(x, o.types?.[x.code]), code: x.code, group: x.group }))
  const groups = Object.fromEntries(
    (Object.keys(GROUPS) as GroupKey[]).map((k) => [k, { ...deepMerge(GROUPS[k], o.groups?.[k]), key: k, letters: GROUPS[k].letters }]),
  ) as Record<GroupKey, Group>
  const dims = DIMENSIONS.map((d) => {
    const m = deepMerge(d, o.dimensions?.[d.key])
    return { ...m, key: d.key, poles: m.poles.map((p, i) => ({ ...p, letter: d.poles[i].letter })) as Dimension['poles'] }
  })
  const strategies = Object.fromEntries(Object.entries(STRATEGIES).map(([k, s]) => [k, { ...deepMerge(s, o.strategies?.[k]), key: k }]))
  const questions = QUESTIONS.map((q) => ({ ...q, text: o.questions?.[q.id] || q.text }))
  return {
    site,
    logoUrl: site.logoVersion ? `/api/logo?v=${site.logoVersion}` : null,
    t: (key, vars) => fill(copy[key] ?? key, vars),
    types,
    typeBy: Object.fromEntries(types.map((x) => [x.code, x])),
    groups,
    dims,
    dimBy: Object.fromEntries(dims.map((d) => [d.key, d])) as Record<DimKey, Dimension>,
    strategies,
    questions,
    famous: { ...FAMOUS, ...(o.famous || {}) },
    artUrl: (code) => {
      const v = o.art?.[code.slice(0, 4).toUpperCase()]
      return v ? `/api/art/${code.slice(0, 4).toUpperCase()}?v=${v}` : null
    },
    refresh,
  }
}

const Ctx = createContext<ContentApi | null>(null)

function readCache(): Overrides | null {
  try {
    const raw = localStorage.getItem(CACHE)
    return raw ? (JSON.parse(raw) as Overrides) : null
  } catch {
    return null
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [o, setO] = useState<Overrides | null>(() => readCache())

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      const data = (await res.json()) as Overrides
      setO(data)
      try {
        localStorage.setItem(CACHE, JSON.stringify(data))
      } catch {
        /* ignore */
      }
    } catch {
      setO((cur) => cur ?? {})
    }
  }, [])

  useEffect(() => {
    refresh()
    // never block the page for long if the API is slow
    const t = setTimeout(() => setO((cur) => cur ?? {}), 3000)
    return () => clearTimeout(t)
  }, [refresh])

  const api = useMemo(() => (o ? buildContent(o, refresh) : null), [o, refresh])

  useEffect(() => {
    if (!api) return
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (icon && api.logoUrl) icon.href = api.logoUrl
  }, [api])

  if (!api) {
    return (
      <div className="min-h-dvh grid place-items-center" aria-busy="true">
        <span className="w-10 h-10 rounded-full border-4 border-line border-t-indigo animate-spin" />
      </div>
    )
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useContent(): ContentApi {
  const c = useContext(Ctx)
  if (!c) throw new Error('ContentProvider missing')
  return c
}

/** Renders multi-line admin text: blank line = new paragraph, single newline = line break */
export function Rich({ text, className = '' }: { text: string; className?: string }) {
  const paras = text.split(/\n\s*\n/)
  return (
    <>
      {paras.map((p, i) => (
        <p key={i} className={className}>
          {p.split('\n').map((line, j) => (
            <span key={j}>
              {j > 0 && <br />}
              {line}
            </span>
          ))}
        </p>
      ))}
    </>
  )
}
