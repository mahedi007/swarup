import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { ResultPayload } from '../../shared/report'
import { Character } from '../components/Character'
import { useChapters } from '../components/PremiumReport'
import { UnlockPanel } from '../components/UnlockPanel'
import { api } from '../lib/api'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

export default function Unlock() {
  const { t, typeBy } = useContent()
  usePageTitle(t('unlock.title'))
  const chapters = useChapters()
  const { id = '' } = useParams()
  const nav = useNavigate()
  const [result, setResult] = useState<ResultPayload | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get<ResultPayload>(`/api/results/${id}`)
      .then(setResult)
      .catch((e) => setError(e.message))
  }, [id])

  if (!result) return <div className="py-32 text-center text-ink-soft font-display text-xl">{error || 'লোড হচ্ছে…'}</div>

  if (result.premium || result.payment?.status === 'pending') {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display font-bold text-3xl text-indigo">{result.premium ? 'এই রিপোর্টটি আগেই খোলা হয়েছে' : t('result.pending.title')}</h1>
        <Link to={`/result/${id}#report`} className="btn btn-primary mt-6">
          রিপোর্টে ফিরে যান
        </Link>
      </div>
    )
  }

  const type = typeBy[result.type]
  return (
    <div className="bg-mist min-h-[70vh]">
      <div className="mx-auto max-w-5xl px-5 py-12 grid md:grid-cols-[1fr_1.15fr] gap-10 items-start">
        <div>
          <Link to={`/result/${id}`} className="text-ink-soft hover:text-indigo font-display font-semibold">
            ফলাফলে ফিরে যান
          </Link>
          <div className="mt-6 flex items-center gap-4">
            <Character code={result.code} size={96} />
            <div>
              <p className="font-display font-extrabold text-3xl text-indigo leading-tight">{type.name}</p>
              <p className="text-ink-soft">{result.code}</p>
            </div>
          </div>
          <p className="mt-8 font-display font-bold text-lg">{t('unlock.includes')}</p>
          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2">
            {chapters.map((c) => (
              <li key={c.id} className="flex gap-2.5 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-agree" />
                {c.title}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-ink-soft">{t('unlock.forever')}</p>
        </div>
        <div className="bg-white rounded-[28px] border border-line p-6 sm:p-8">
          <UnlockPanel resultId={id} onSubmitted={() => nav(`/result/${id}#report`)} />
        </div>
      </div>
    </div>
  )
}
