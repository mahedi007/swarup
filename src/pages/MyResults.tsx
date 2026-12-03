import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Character } from '../components/Character'
import { useContent } from '../lib/content'
import { myResults } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

export default function MyResults() {
  const { t, typeBy } = useContent()
  usePageTitle(t('me.title'))
  const list = myResults.list()
  const [code, setCode] = useState('')
  const nav = useNavigate()

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display font-extrabold text-4xl text-indigo">{t('me.title')}</h1>

      {list.length === 0 ? (
        <div className="mt-8 rounded-[24px] bg-mist p-8">
          <p className="font-display font-bold text-xl">{t('me.empty.title')}</p>
          <p className="mt-1 text-ink-soft">{t('me.empty.text')}</p>
          <Link to="/test" className="btn btn-primary mt-5">
            {t('home.hero.cta')}
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {list.map((r) => {
            const ty = typeBy[r.code.slice(0, 4)]
            return (
              <li key={r.id}>
                <Link to={`/result/${r.id}`} className="flex items-center gap-4 rounded-2xl border border-line p-4 hover:border-indigo">
                  <Character code={r.code} size={64} bust bg />
                  <span className="flex-1">
                    <span className="block font-display font-bold text-xl">{ty?.name}</span>
                    <span className="text-ink-soft">
                      {r.code}, {new Date(r.at).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </span>
                  <span className="text-indigo font-display font-semibold">{t('me.view')}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      <form
        className="mt-12 border-t border-line pt-10"
        onSubmit={(e) => {
          e.preventDefault()
          const c = code.trim().toLowerCase()
          if (c) nav(`/result/${c}`)
        }}
      >
        <h2 className="font-display font-bold text-2xl text-indigo">{t('me.lookup.title')}</h2>
        <p className="mt-1 text-ink-soft">{t('me.lookup.sub')}</p>
        <div className="mt-4 flex gap-3">
          <input className="field flex-1 tracking-wider" value={code} onChange={(e) => setCode(e.target.value)} placeholder="যেমন: k7m2xq9prt" />
          <button className="btn btn-primary">{t('me.lookup.button')}</button>
        </div>
      </form>
    </div>
  )
}
