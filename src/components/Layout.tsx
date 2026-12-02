import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { SITE } from '../../shared/site'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} — প্রথম পাতা`}>
      <svg viewBox="0 0 120 120" width="38" height="38" aria-hidden>
        <rect x="4" y="4" width="112" height="112" rx="28" fill="#262A6E" />
        <rect x="14" y="14" width="92" height="92" rx="20" fill="none" stroke="#F3C84B" strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
        <path d="M60 30 L67 50 L88 50 L71 63 L78 84 L60 71 L42 84 L49 63 L32 50 L53 50 Z" fill="#F3C84B" />
      </svg>
      <span className="font-display text-[1.6rem] font-extrabold text-indigo leading-none pt-1">{SITE.name}</span>
    </Link>
  )
}

const NAV = [
  { to: '/types', label: 'ব্যক্তিত্বের ধরন' },
  { to: '/theory', label: 'আমাদের পদ্ধতি' },
  { to: '/me', label: 'আমার ফলাফল' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line">
      <div className="mx-auto max-w-6xl px-5 h-[68px] flex items-center justify-between gap-6">
        <Logo />
        <nav className="hidden md:flex items-center gap-1" aria-label="প্রধান মেনু">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-full font-display font-semibold text-[1.02rem] ${isActive ? 'bg-mist text-indigo' : 'text-ink-soft hover:text-indigo'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <Link to="/test" className="btn btn-primary ml-3 !py-2.5 !px-5">
            পরীক্ষা দিন
          </Link>
        </nav>
        <button
          className="md:hidden p-2 -mr-2 text-indigo"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="মেনু খুলুন"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav className="md:hidden border-t border-line px-5 pb-5 pt-2 flex flex-col gap-1 bg-white">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className="py-3 font-display font-semibold text-lg text-ink border-b border-line/70">
              {n.label}
            </NavLink>
          ))}
          <Link to="/test" className="btn btn-primary mt-4">
            পরীক্ষা দিন
          </Link>
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  return (
    <footer className="bg-indigo text-white/80 mt-0">
      <div className="mx-auto max-w-6xl px-5 py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl font-extrabold text-white">{SITE.name}</p>
          <p className="mt-2 max-w-sm">{SITE.tagline}। বাংলাভাষী মানুষের জন্য তৈরি একটি ব্যক্তিত্ব পরীক্ষা ও বিশ্লেষণ।</p>
          <div className="stitch text-turmeric/70 mt-6 w-40" />
        </div>
        <div>
          <p className="font-display font-bold text-white text-lg mb-3">ঘুরে দেখুন</p>
          <ul className="space-y-2">
            <li><Link className="hover:text-white" to="/test">ব্যক্তিত্ব পরীক্ষা</Link></li>
            <li><Link className="hover:text-white" to="/types">১৬টি ব্যক্তিত্বের ধরন</Link></li>
            <li><Link className="hover:text-white" to="/theory">আমাদের পদ্ধতি</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display font-bold text-white text-lg mb-3">সহায়তা</p>
          <ul className="space-y-2">
            <li><Link className="hover:text-white" to="/me">আমার ফলাফল খুঁজুন</Link></li>
            <li><Link className="hover:text-white" to="/theory#faq">সাধারণ প্রশ্ন</Link></li>
            <li><Link className="hover:text-white" to="/theory#disclaimer">শর্তাবলি ও সীমাবদ্ধতা</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-white/55">
          © {new Date().getFullYear()} {SITE.name}। এই পরীক্ষা আত্ম-অনুসন্ধানের জন্য, কোনো চিকিৎসা বা মনোরোগ নির্ণয় নয়।
        </p>
      </div>
    </footer>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  return (
    <div className="min-h-dvh flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
