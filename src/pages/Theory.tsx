import { Link } from 'react-router-dom'
import { GROUP_ORDER } from '../../shared/types'
import { Rich, useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

export default function Theory() {
  const { t, dims, groups, strategies } = useContent()
  usePageTitle(t('nav.theory'))
  const faq = [1, 2, 3].map((i) => ({ q: t(`theory.faq${i}.q`), a: t(`theory.faq${i}.a`) })).filter((f) => f.q)
  return (
    <div>
      <section className="bg-mist">
        <div className="mx-auto max-w-3xl px-5 py-14">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-indigo">{t('theory.title')}</h1>
          <div className="mt-4 text-lg text-ink-soft prose-bn">
            <Rich text={t('theory.sub')} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display font-bold text-3xl text-indigo">{t('theory.dims')}</h2>
        <div className="mt-8 space-y-10">
          {dims.map((d) => (
            <section key={d.key}>
              <h3 className="font-display font-bold text-2xl" style={{ color: d.colors[0] }}>
                {d.label}: {d.question}
              </h3>
              <p className="mt-2">{d.about}</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                {d.poles.map((p) => (
                  <div key={p.letter} className="rounded-2xl border-2 p-4" style={{ borderColor: `${d.colors[0]}40` }}>
                    <p className="font-display font-bold text-lg">
                      {p.name} ({p.letter})
                    </p>
                    <p className="text-ink-soft">{p.short}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <h2 className="mt-16 font-display font-bold text-3xl text-indigo">{t('theory.scoring.title')}</h2>
        <div className="prose-bn mt-4">
          <Rich text={t('theory.scoring.body')} />
        </div>

        <h2 className="mt-16 font-display font-bold text-3xl text-indigo">{t('theory.groups')}</h2>
        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {GROUP_ORDER.map((k) => {
            const g = groups[k]
            return (
              <div key={k} className="rounded-2xl p-5" style={{ background: g.soft }}>
                <p className="font-display font-extrabold text-2xl" style={{ color: g.deep }}>
                  {g.name} ({g.letters})
                </p>
                <p className="mt-1">{g.about}</p>
              </div>
            )
          })}
        </div>

        <h2 className="mt-16 font-display font-bold text-3xl text-indigo">{t('theory.strategies')}</h2>
        <p className="mt-3 text-ink-soft">{t('theory.strategies.sub')}</p>
        <div className="mt-6 space-y-4">
          {Object.values(strategies).map((s) => (
            <div key={s.key} className="border-l-4 border-turmeric pl-5">
              <p className="font-display font-bold text-xl">
                {s.name} <span className="text-ink-soft font-semibold text-base">({s.letters})</span>
              </p>
              <p className="mt-1">{s.about}</p>
            </div>
          ))}
        </div>

        <h2 id="faq" className="mt-16 font-display font-bold text-3xl text-indigo scroll-mt-24">
          {t('theory.faq')}
        </h2>
        <div className="prose-bn mt-4 space-y-5">
          {faq.map((f) => (
            <div key={f.q}>
              <p className="font-display font-bold text-lg">{f.q}</p>
              <Rich text={f.a} />
            </div>
          ))}
        </div>

        <h2 id="disclaimer" className="mt-16 font-display font-bold text-3xl text-indigo scroll-mt-24">
          {t('theory.disclaimer.title')}
        </h2>
        <div className="mt-4 prose-bn">
          <Rich text={t('theory.disclaimer')} />
        </div>

        <div className="mt-14">
          <Link to="/test" className="btn btn-primary text-lg">
            {t('home.hero.cta')}
          </Link>
        </div>
      </div>
    </div>
  )
}
