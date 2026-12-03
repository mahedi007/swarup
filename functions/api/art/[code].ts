import type { Env } from '../../_lib/core'

// Serves an uploaded type illustration
export const onRequestGet: PagesFunction<Env> = async ({ params, env, request }) => {
  const code = String(params.code).toUpperCase()
  const row = await env.DB.prepare(`SELECT value FROM content WHERE key = ?`).bind(`art:${code}`).first<{ value: string }>()
  if (!row) return new Response('not found', { status: 404 })
  const { dataUrl } = JSON.parse(row.value) as { dataUrl: string }
  const m = /^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,(.+)$/.exec(dataUrl)
  if (!m) return new Response('bad image', { status: 500 })
  const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))
  const versioned = new URL(request.url).searchParams.has('v')
  return new Response(bin, {
    headers: {
      'content-type': m[1],
      'cache-control': versioned ? 'public, max-age=31536000, immutable' : 'no-cache',
      'x-content-type-options': 'nosniff',
      // an uploaded SVG must never run script if opened directly
      'content-security-policy': "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
    },
  })
}
