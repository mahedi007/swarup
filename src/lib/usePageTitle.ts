import { useEffect } from 'react'
import { useContent } from './content'

export function usePageTitle(title?: string) {
  const { site } = useContent()
  useEffect(() => {
    document.title = title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline}`
  }, [title, site.name, site.tagline])
}
