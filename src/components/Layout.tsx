import { bn } from '../../shared/site'
import { usePageTracking } from '../lib/track'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Rich, useContent } from '../lib/content'

export function DefaultMark({ size = 38 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
      <rect x="4" y="4" width="112" height="112" rx="28" fill="#262A6E" />
      <rect x="14" y="14" width="92" height="92" rx="20" fill="none" stroke="#F3C84B" strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
      <path d="M60 30 L67 50 L88 50 L71 63 L78 84 L60 71 L42 84 L49 63 L32 50 L53 50 Z" fill="#F3C84B" />
    </svg>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  const { site, logoUrl } = useContent()
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${site.name} — প্রথম পাতা`}>
      {logoUrl ? <img src={logoUrl} alt="" className="h-10 w-auto max-w-[180px] object-contain" /> : <DefaultMark />}
      {site.showName && (
        <span className={`text-[1.45rem] font-extrabold leading-none ${light ? 'text-white' : 'text-indigo'}`}>{site.name}</span>
      )}
    </Link>
  )
}

export function Header() {
  const { t } = useContent()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [loc.pathname])

  const nav = [
    { to: '/types', label: t('nav.types') },
    { to: '/kids', label: t('nav.kids') },
    { to: '/theory', label: t('nav.theory') },
    { to: '/me', label: t('nav.me') },
  ]

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-line">
      <div className="mx-auto max-w-6xl px-5 h-[68px] flex items-center justify-between gap-6">
        <Logo />
        <nav className="hidden md:flex items-center gap-1" aria-label="প্রধান মেনু">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-full font-semibold text-[0.97rem] ${isActive ? 'text-indigo' : 'text-ink-soft hover:text-indigo'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <Link to="/test" className="btn btn-primary ml-3 !py-2.5 !px-5">
            {t('nav.cta')}
          </Link>
        </nav>
        <button className="md:hidden p-2 -mr-2 text-indigo" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="মেনু খুলুন">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav className="md:hidden border-t border-line px-5 pb-5 pt-2 flex flex-col gap-1 bg-white">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className="py-3 font-display font-semibold text-lg text-ink border-b border-line/70">
              {n.label}
            </NavLink>
          ))}
          <Link to="/test" className="btn btn-primary mt-4">
            {t('nav.cta')}
          </Link>
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  const { t, site } = useContent()
  const contact = t('footer.contact')
  return (
    <footer className="bg-mist border-t border-line text-ink-soft">
      <div className="mx-auto max-w-6xl px-5 py-14 grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm">
            {site.tagline}। {t('footer.about')}
          </p>
          {contact && <Rich text={contact} className="mt-3 text-ink" />}
        </div>
        <div>
          <p className="font-bold text-ink mb-3">{t('footer.col1')}</p>
          <ul className="space-y-2">
            <li>
              <Link className="hover:text-indigo" to="/test">
                {t('nav.cta')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-indigo" to="/types">
                {t('nav.types')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-indigo" to="/kids">
                {t('nav.kids')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-indigo" to="/theory">
                {t('nav.theory')}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-bold text-ink mb-3">{t('footer.col2')}</p>
          <ul className="space-y-2">
            <li>
              <Link className="hover:text-indigo" to="/me">
                {t('nav.me')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-indigo" to="/theory#faq">
                {t('theory.faq')}
              </Link>
            </li>
            <li>
              <Link className="hover:text-indigo" to="/theory#disclaimer">
                {t('theory.disclaimer.title')}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-5 flex flex-col sm:flex-row gap-2 sm:items-center justify-between text-sm">
          <p>
            © {new Date().getFullYear()} {site.name}। {t('footer.note')}
          </p>
          <p className="whitespace-nowrap">
            Developed by{' '}
            <a href="https://mahedi.pages.dev" target="_blank" rel="noopener" className="font-bold text-indigo hover:underline">
              Mahedi
            </a>{' '}
            <span role="img" aria-label="ভালোবাসা">
              ❤️
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  const live = usePageTracking(pathname)
  const showLive = live !== null && live > 0 && /^\/(types\/[a-z]{4}|result\/[a-z0-9]+)$/i.test(pathname)
  return (
    <div className="min-h-dvh flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      {showLive && (
        <p
          className="fixed left-4 bottom-24 lg:bottom-5 z-30 flex items-center gap-2 rounded-full bg-white/95 backdrop-blur px-4 py-2 text-sm font-semibold text-ink shadow-[0_6px_20px_rgba(30,32,69,0.15)] no-print"
          aria-live="polite"
        >
          <span className="relative flex w-2.5 h-2.5">
            <span className="absolute inset-0 rounded-full bg-agree opacity-60 motion-safe:animate-ping" />
            <span className="relative w-2.5 h-2.5 rounded-full bg-agree" />
          </span>
          এই পাতায় এখন {bn(live)} জন
        </p>
      )}
      <Footer />
    </div>
  )
}
