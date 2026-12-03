import type { ReactNode } from 'react'
import { useContent } from '../../lib/content'

export function LockIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="2.2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  )
}

/** A deep-dive section: full content when unlocked, blurred teaser with an unlock button when not */
export function Deep({
  title,
  open,
  teaser,
  onUnlock,
  accent,
  children,
}: {
  title: string
  open: boolean
  teaser: string
  onUnlock: () => void
  accent: string
  children: ReactNode
}) {
  const { t } = useContent()
  return (
    <div className="mt-6 rounded-3xl border border-line bg-white overflow-clip">
      <div className="flex items-center gap-3 px-6 pt-5">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: accent }} />
        <h3 className="font-extrabold text-xl text-ink flex-1">{title}</h3>
        {!open && (
          <span className="text-ink-soft">
            <LockIcon />
          </span>
        )}
      </div>
      {open ? (
        <div className="px-6 pb-6 pt-3 prose-bn">{children}</div>
      ) : (
        <div className="relative px-6 pb-6 pt-3">
          <p aria-hidden className="locked-text select-none line-clamp-3">
            {teaser} {teaser}
          </p>
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-white/85 flex items-center justify-center gap-3 flex-wrap px-4">
            <span className="text-sm text-ink-soft">{t('result.lock.section')}</span>
            <button onClick={onUnlock} className="btn btn-primary !py-2 !px-5 text-sm">
              <LockIcon size={16} />
              {t('result.lock.cta')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
