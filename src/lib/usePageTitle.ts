import { useEffect } from 'react'
import { SITE } from '../../shared/site'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE.name}` : `${SITE.name} — বাংলায় ব্যক্তিত্ব পরীক্ষা`
  }, [title])
}
