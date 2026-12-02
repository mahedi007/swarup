import { Link } from 'react-router-dom'
import { useContent } from '../lib/content'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  const { t } = useContent()
  usePageTitle(t('notfound.title'))
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="font-display font-extrabold text-7xl text-turmeric">৪০৪</p>
      <h1 className="mt-2 font-display font-bold text-3xl text-indigo">{t('notfound.title')}</h1>
      <p className="mt-3 text-ink-soft">{t('notfound.text')}</p>
      <Link to="/" className="btn btn-primary mt-6">
        {t('notfound.cta')}
      </Link>
    </div>
  )
}
