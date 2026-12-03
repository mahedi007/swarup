import { useRef, useState } from 'react'
import type { FamousPerson } from '../../shared/famous'
import type { Group } from '../../shared/types'
import { useContent } from '../lib/content'
import { Portrait } from './Portrait'

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-11 h-11 rounded-full bg-white shadow-[0_2px_10px_rgba(30,32,69,0.12)] grid place-items-center text-ink hover:text-indigo focus-visible:outline-2"
      aria-label={dir < 0 ? 'আগের' : 'পরের'}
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
    <figure className="snap-start shrink-0 w-[70%] sm:w-[42%] md:w-[30%] lg:w-[23%] rounded-[1.75rem] bg-white overflow-hidden shadow-[0_6px_24px_rgba(30,32,69,0.08)] relative">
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
  const type = typeBy[code]
  const people = famous[code] ?? []
  if (!type || !people.length) return null
  const g = groups[type.group]
  const scroll = (dir: number) => {
    const el = row.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' })
  }
  return (
    <section id="famous" className="scroll-mt-32 py-16 no-print" style={{ background: g.soft }}>
      <div className="mx-auto max-w-6xl px-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-extrabold text-3xl sm:text-4xl" style={{ color: g.deep }}>
            {t('type.famous.title', { type: type.name })}
          </h2>
          <p className="mt-2 text-ink-soft max-w-[60ch]">{t('type.famous.note')}</p>
        </div>
        <div className="hidden sm:flex gap-3">
          <Arrow dir={-1} onClick={() => scroll(-1)} />
          <Arrow dir={1} onClick={() => scroll(1)} />
        </div>
      </div>
      <div
        ref={row}
        className="mt-8 flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 px-5 scroll-px-5 lg:px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] lg:scroll-px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]"
      >
        {people.map((p) => (
          <Card key={p.name} p={p} g={g} whyLabel={t('type.famous.why')} />
        ))}
      </div>
    </section>
  )
}
