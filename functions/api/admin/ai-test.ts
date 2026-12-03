import { askAI, type AiError } from '../../_lib/ai'
import { json, type Env } from '../../_lib/core'

// Admin: send one short question to the connected AI and report exactly what happened
export const onRequestPost: PagesFunction<Env> = async ({ env }) => {
  const started = Date.now()
  const last = await env.DB.prepare(`SELECT value FROM settings WHERE key = 'mentor_last_error'`).first<{ value: string }>()
  const connected = { gemini: !!env.GEMINI_API_KEY?.trim(), workers: !!env.AI, geminiModel: env.GEMINI_MODEL?.trim() || null }
  try {
    const r = await askAI(env, 'তুমি একজন সহায়ক। এক বাক্যে বাংলায় উত্তর দাও।', [{ role: 'user', text: 'নিজের পরিচয় এক বাক্যে দাও।' }])
    return json({ ok: true, ...r, ms: Date.now() - started, connected, lastError: last ? JSON.parse(last.value) : null })
  } catch (e) {
    return json({ ok: false, detail: (e as Error).message, hint: (e as AiError).hint ?? '', ms: Date.now() - started, connected, lastError: last ? JSON.parse(last.value) : null })
  }
}
