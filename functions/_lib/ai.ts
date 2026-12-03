import type { Env } from './core'

export interface ChatMsg {
  role: 'user' | 'model'
  text: string
}
export interface AiResult {
  reply: string
  provider: 'gemini' | 'workers'
  model: string
}

// Tried in order after the admin's chosen model, so a retired or unavailable model does not break the mentor.
const GEMINI_FALLBACKS = ['gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite']
const WORKERS_FALLBACKS = ['@cf/google/gemma-3-12b-it', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct']

export class AiError extends Error {
  constructor(
    message: string,
    /** plain-language hint for the admin */
    public hint: string,
  ) {
    super(message)
  }
}

/** Turns a raw provider error into a short Bangla explanation of what to fix. */
export function explain(raw: string): string {
  const m = raw.toLowerCase()
  if (/api[_ ]key|api key not valid|permission_denied|unauthenticated|invalid authentication/.test(m))
    return 'Gemini API key টি ঠিক নেই। AI Studio থেকে কী আবার কপি করে Cloudflare-এ GEMINI_API_KEY হিসেবে বসান (শুরু-শেষে কোনো ফাঁকা জায়গা বা উদ্ধৃতিচিহ্ন ছাড়া), তারপর রিডিপ্লয় করুন।'
  if (/location is not supported|user location|not available in your country|failed_precondition/.test(m))
    return 'Google এই অঞ্চল থেকে Gemini-র বিনামূল্যের API ব্যবহার করতে দিচ্ছে না। Cloudflare-এ Workers AI (Bindings → Workers AI, নাম AI) যুক্ত করুন; সাইট তখন নিজে থেকেই সেটা ব্যবহার করবে।'
  if (/quota|resource_exhausted|rate limit|429|too many requests/.test(m))
    return 'বিনামূল্যের দৈনিক/মিনিটের সীমা শেষ হয়ে গেছে। কিছুক্ষণ পরে চেষ্টা করুন, অথবা Workers AI যুক্ত করে রাখুন যাতে বিকল্প হিসেবে কাজ করে।'
  if (/not found|404|is not supported for generatecontent|unknown model|no such model/.test(m))
    return 'মডেলের নাম পাওয়া যায়নি। Cloudflare-এ GEMINI_MODEL থাকলে মুছে দিন, অথবা Google-এর বর্তমান মডেল তালিকা থেকে একটি নাম দিন।'
  if (/neurons|workers ai|10000|daily free allocation/.test(m)) return 'Workers AI-এর বিনামূল্যের দৈনিক সীমা শেষ। আগামীকাল আবার চালু হবে।'
  return 'অজানা সমস্যা। নিচের মূল বার্তাটি দেখুন।'
}

async function gemini(env: Env, model: string, system: string, msgs: ChatMsg[]): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY!.trim() },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: msgs.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
    }),
  })
  const text = await res.text()
  let data: {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]
    error?: { message?: string; status?: string }
    promptFeedback?: { blockReason?: string }
  } = {}
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`Gemini ${res.status}: ${text.slice(0, 200)}`)
  }
  if (!res.ok) throw new Error(`Gemini ${res.status} ${data.error?.status ?? ''}: ${data.error?.message ?? text.slice(0, 200)}`)
  const parts = data.candidates?.[0]?.content?.parts || []
  const reply = parts
    .filter((p) => !p.thought)
    .map((p) => p.text || '')
    .join('')
    .trim()
  if (!reply) throw new Error(`Gemini returned no text (${data.promptFeedback?.blockReason || data.candidates?.[0]?.finishReason || 'empty'})`)
  return reply
}

async function workers(env: Env, model: string, system: string, msgs: ChatMsg[]): Promise<string> {
  const out = (await env.AI!.run(model as Parameters<Ai['run']>[0], {
    messages: [{ role: 'system', content: system }, ...msgs.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.text }))],
    max_tokens: 1200,
  } as never)) as { response?: string }
  const reply = (out?.response || '').trim()
  if (!reply) throw new Error('Workers AI returned no text')
  return reply
}

const isModelProblem = (e: unknown) => /404|not found|not supported|unknown model|no such model|no text/i.test(String((e as Error)?.message ?? e))

/**
 * Asks Gemini first (if a key is set), trying fallback models when a model is unavailable,
 * then Workers AI (if bound). Throws AiError with every failure reason if nothing works.
 */
export async function askAI(env: Env, system: string, msgs: ChatMsg[]): Promise<AiResult> {
  const errors: string[] = []
  if (env.GEMINI_API_KEY?.trim()) {
    const models = [...new Set([env.GEMINI_MODEL?.trim(), ...GEMINI_FALLBACKS].filter(Boolean) as string[])]
    for (const model of models) {
      try {
        return { reply: await gemini(env, model, system, msgs), provider: 'gemini', model }
      } catch (e) {
        errors.push(`[${model}] ${(e as Error).message}`)
        if (!isModelProblem(e)) break // a key, region or quota problem will be the same for every model
      }
    }
  }
  if (env.AI) {
    const models = [...new Set([env.WORKERS_AI_MODEL?.trim(), ...WORKERS_FALLBACKS].filter(Boolean) as string[])]
    for (const model of models) {
      try {
        return { reply: await workers(env, model, system, msgs), provider: 'workers', model }
      } catch (e) {
        errors.push(`[${model}] ${(e as Error).message}`)
        if (!isModelProblem(e)) break
      }
    }
  }
  if (!errors.length) throw new AiError('No AI connected', 'কোনো AI যুক্ত নেই। Cloudflare-এ GEMINI_API_KEY বা Workers AI (নাম AI) যুক্ত করে রিডিপ্লয় করুন।')
  const detail = errors.join('\n')
  throw new AiError(detail, explain(detail))
}
