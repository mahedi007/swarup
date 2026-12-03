export type Device = 'mobile' | 'tablet' | 'desktop'

export const DAY = 86400_000
export const OFFSET = 6 * 3600_000 // Asia/Dhaka
export const dayIndex = (ms: number) => Math.floor((ms + OFFSET) / DAY)
/** a visitor counts as "online" if we heard from them within this window */
export const ONLINE_MS = 2 * 60_000

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|pingdom|curl|wget|python|axios|node-fetch/i

export function isBot(ua: string) {
  return !ua || BOT.test(ua)
}

export function deviceOf(ua: string, width?: number): Device {
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua)) return 'tablet'
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile'
  // iPadOS reports a desktop Safari user agent; fall back on screen width from the page
  if (width && width <= 1024 && /macintosh/i.test(ua)) return 'tablet'
  return 'desktop'
}

/** Groups URLs into reportable pages (each result is private, so results collapse into one row). */
export function normalizePath(raw: string): string | null {
  let p = String(raw || '/').split(/[?#]/)[0].toLowerCase()
  if (!p.startsWith('/')) p = '/' + p
  p = p.replace(/\/+$/, '') || '/'
  if (p.startsWith('/admin') || p.startsWith('/api')) return null
  if (/^\/result\/[a-z0-9]+\/guide$/.test(p)) return '/result/*/guide'
  if (/^\/result\/[a-z0-9]+\/test\/[a-z0-9-]+$/.test(p)) return '/result/*/test'
  if (/^\/result\/[a-z0-9]+$/.test(p)) return '/result/*'
  if (/^\/unlock\/[a-z0-9]+$/.test(p)) return '/unlock/*'
  if (/^\/types\/[ei][ns][tf][jp]$/.test(p)) return p
  if (/^\/kids\/[ei][ns][tf][jp]$/.test(p)) return '/kids/*'
  if (['/', '/test', '/types', '/theory', '/me', '/kids'].includes(p)) return p
  return '/other'
}
