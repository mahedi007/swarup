import { useCallback, useEffect, useRef, useState } from 'react'
import type { FamousPerson } from '../../shared/famous'
import type { Group } from '../../shared/types'
import { useContent } from '../lib/content'
import { Portrait } from './Portrait'

function Arrow({ dir, onClick, disabled }: { dir: -1 | 1; onClick: () => void; disabled: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-11 h-11 rounded-full bg-white shadow-[0_2px_10px_rgba(30,32,69,0.12)] grid place-items-center text-ink hover:text-indigo disabled:opacity-35 disabled:cursor-default focus-visible:outline-2"
      aria-label={dir < 0 ? 'আগের জন' : 'পরের জন'}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={dir < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
      </svg>
    </button>
  )
}

function Card({ p, g, whyLabel }: { p: FamousPerson; g: Group; whyLabel: string }) {
  const [open, setOpen] = useState(false)
  return (
    <figure data-card className="snap-start shrink-0 w-[72%] sm:w-[44%] md:w-[31%] lg:w-[calc(25%-15px)] rounded-[1.75rem] bg-white overflow-hidden shadow-[0_6px_24px_rgba(30,32,69,0.08)] relative">
      <div className="relative aspect-[5/6]">
        {p.image ? (
          <img src={p.image} alt={p.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ background: g.soft }} />
        ) : (
          <Portrait seed={p.name} g={g} gender={p.g} className="absolute inset-0 w-full h-full" />
        )}
        {open && p.why && (
          <div className="absolute inset-0 p-5 flex items-end text-white" style={{ background: `linear-gradient(to top, ${g.deep} 55%, ${g.deep}cc 80%, transparent)` }}>
            <p className="leading-relaxed">{p.why}</p>
          </div>
        )}
      </div>
      <figcaption className="px-5 pt-4 pb-5 flex items-start gap-3">
        <span className="flex-1 min-w-0">
          <span className="block font-extrabold text-lg text-ink leading-snug">{p.name}</span>
          <span className="text-sm text-ink-soft">{p.role}</span>
        </span>
        {p.why && (
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="shrink-0 rounded-full px-3 py-1 text-sm font-bold border-2 transition-colors"
            style={open ? { background: g.color, borderColor: g.color, color: '#fff' } : { borderColor: g.color, color: g.deep }}
          >
            {open ? '✕' : whyLabel}
          </button>
        )}
      </figcaption>
    </figure>
  )
}

/** Full-width slider of well-known people linked with a type. */
export function FamousSlider({ code }: { code: string }) {
  const { t, typeBy, groups, famous } = useContent()
  const row = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false, page: 0, pages: 1 })
  const type = typeBy[code]
  const people = famous[code] ?? []

  const measure = useCallback(() => {
    const el = row.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const step = Math.max(1, el.clientWidth * 0.75)
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft >= max - 4,
      page: Math.round(el.scrollLeft / step),
      pages: max > 4 ? Math.ceil(max / step) + 1 : 1,
    })
  }, [])

  useEffect(() => {
    measure()
    const el = row.current
    if (!el) return
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure, people.length])

  if (!type || !people.length) return null
  const g = groups[type.group]
  const scroll = (dir: number) => {
    const el = row.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('[data-card]')
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.75
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }
  const scrollable = edge.pages > 1

  return (
    <section id="famous" className="scroll-mt-32 py-16 no-print" style={{ background: g.soft }}>
      <div className="mx-auto max-w-6xl px-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-extrabold text-3xl sm:text-4xl" style={{ color: g.deep }}>
            {t('type.famous.title', { type: type.name })}
          </h2>
          <p className="mt-2 text-ink-soft max-w-[62ch]">{t('type.famous.note')}</p>
        </div>
        {scrollable && (
          <div className="hidden sm:flex gap-3 shrink-0">
            <Arrow dir={-1} onClick={() => scroll(-1)} disabled={edge.start} />
            <Arrow dir={1} onClick={() => scroll(1)} disabled={edge.end} />
          </div>
        )}
      </div>
      <div
        ref={row}
        className="mt-8 flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 px-5 scroll-px-5 lg:px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] lg:scroll-px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]"
        aria-label={t('type.famous.title', { type: type.name })}
      >
        {people.map((p) => (
          <Card key={p.name} p={p} g={g} whyLabel={t('type.famous.why')} />
        ))}
        <span className="shrink-0 w-px" aria-hidden />
      </div>
      {scrollable && (
        <div className="mt-2 flex justify-center gap-2" aria-hidden>
          {Array.from({ length: edge.pages }, (_, i) => (
            <span key={i} className="h-2 rounded-full transition-all" style={{ width: i === edge.page ? 22 : 8, background: i === edge.page ? g.color : `${g.color}55` }} />
          ))}
        </div>
      )}
    </section>
  )
}
