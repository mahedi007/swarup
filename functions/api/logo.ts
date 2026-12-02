import type { Env } from '../_lib/core'

// Serves the uploaded logo. Sandboxed so an uploaded SVG can never run scripts.
export const onRequestGet: PagesFunction<Env> = async ({ env, request }) => {
  const row = await env.DB.prepare(`SELECT value FROM content WHERE key = 'logo'`).first<{ value: string }>()
  if (!row) return new Response('not found', { status: 404 })
  const dataUrl = JSON.parse(row.value) as string
  const m = /^data:(image\/(?:svg\+xml|png|jpeg|webp|gif));base64,(.+)$/.exec(dataUrl)
  if (!m) return new Response('bad logo', { status: 500 })
  const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))
  const versioned = new URL(request.url).searchParams.has('v')
  return new Response(bin, {
    headers: {
      'content-type': m[1],
      'cache-control': versioned ? 'public, max-age=31536000, immutable' : 'no-cache',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'x-content-type-options': 'nosniff',
    },
  })
}
