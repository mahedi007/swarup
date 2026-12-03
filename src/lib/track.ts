import { useEffect, useState } from 'react'

const KEY = 'swarup.vid'

function visitorId(): string {
  try {
    let v = localStorage.getItem(KEY)
    if (!v || !/^[a-z0-9]{8,32}$/.test(v)) {
      v = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('')
      localStorage.setItem(KEY, v)
    }
    return v
  } catch {
    return 'anon' + Math.random().toString(36).slice(2, 12)
  }
}

async function send(path: string, kind: 'view' | 'ping'): Promise<number | null> {
  try {
    const res = await fetch('/api/track', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path, kind, vid: visitorId(), w: window.screen?.width }),
      keepalive: true,
    })
    const data = (await res.json()) as { live?: number }
    return typeof data.live === 'number' ? data.live : null
  } catch {
    return null
  }
}

/** Records a page view on each navigation and keeps the visitor "online" while the tab is visible. */
export function usePageTracking(pathname: string) {
  const [live, setLive] = useState<number | null>(null)
  useEffect(() => {
    let alive = true
    send(pathname, 'view').then((n) => {
      if (alive) setLive(n)
    })
    const ping = () => {
      if (document.visibilityState !== 'visible') return
      send(pathname, 'ping').then((n) => {
        if (alive) setLive(n)
      })
    }
    const timer = setInterval(ping, 60_000)
    document.addEventListener('visibilitychange', ping)
    return () => {
      alive = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', ping)
    }
  }, [pathname])
  return live
}
