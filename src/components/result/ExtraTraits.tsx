import type { ReportExtraTrait } from '../../../shared/report'
import { EXTRA_TRAITS } from '../../../shared/extraTraits'
import { bn } from '../../../shared/site'
import { useContent } from '../../lib/content'
import { LockIcon } from './Locked'

const FAKE = [72, 41, 63, 55, 80, 34, 58, 67, 45, 76, 52, 61]

export function ExtraTraits({ items, typeName, color, onUnlock }: { items: ReportExtraTrait[] | null; typeName: string; color: string; onUnlock: () => void }) {
  const { t } = useContent()
  const list = items ?? EXTRA_TRAITS.map((x, i) => ({ key: x.key, name: x.name, about: x.about, score: FAKE[i], typeAvg: 50, band: 'mid' as const, text: '' }))
  const locked = !items
  return (
    <div className="mt-10 rounded-3xl bg-mist p-6 sm:p-8 relative overflow-clip">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-2xl text-ink">{t('result.extra.title')}</h3>
          <p className="mt-1 text-ink-soft">{t('result.extra.sub')}</p>
        </div>
        {locked && (
          <span className="text-ink-soft mt-1">
            <LockIcon />
          </span>
        )}
      </div>
      {!locked && (
        <div className="mt-4 flex gap-5 text-sm text-ink-soft">
          <span className="flex items-center gap-2">
            <span className="w-4 h-2.5 rounded-full" style={{ background: color }} /> {t('result.extra.you')}
          </span>
          <span className="flex items-center gap-2">
            <span className="w-0.5 h-4 bg-ink" /> {t('result.extra.avg', { type: typeName })}
          </span>
        </div>
      )}
      <div className={`mt-6 grid md:grid-cols-2 gap-x-10 gap-y-6 ${locked ? 'locked-text' : ''}`} aria-hidden={locked}>
        {list.map((x) => (
          <div key={x.key}>
            <div className="flex justify-between gap-3">
              <span className="font-bold text-ink">{x.name}</span>
              <span className="font-extrabold" style={{ color }}>
                {bn(x.score)}
              </span>
            </div>
            <div className="relative mt-2 h-3 rounded-full bg-white">
              <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${x.score}%`, background: color }} />
              {!locked && <div className="absolute -top-1 -bottom-1 w-0.5 bg-ink rounded" style={{ left: `${x.typeAvg}%` }} title={`গড় ${x.typeAvg}`} />}
            </div>
            {!locked && <p className="mt-2 text-[0.95rem] text-ink-soft leading-relaxed">{x.text}</p>}
          </div>
        ))}
      </div>
      {locked && (
        <div className="absolute inset-0 top-24 flex items-center justify-center">
          <button onClick={onUnlock} className="btn btn-primary shadow-lg">
            <LockIcon size={16} />
            {t('result.lock.cta')}
          </button>
        </div>
      )}
    </div>
  )
}
