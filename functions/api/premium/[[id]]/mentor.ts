import { DIMENSIONS } from '../../../../shared/dimensions'
import type { TraitScore } from '../../../../shared/scoring'
import { TYPE_BY_CODE } from '../../../../shared/types'
import { fail, getSettings, json, readJson, requirePremium, type Env } from '../../../_lib/core'
import { extraTraitsWithAverages } from '../../../_lib/extra'

const today = () => Math.floor((Date.now() + 6 * 3600_000) / 86400_000)

function provider(env: Env): 'gemini' | 'workers' | null {
  if (env.GEMINI_API_KEY) return 'gemini'
  if (env.AI) return 'workers'
  return null
}

async function usage(db: D1Database, id: string) {
  const row = await db.prepare(`SELECT count FROM mentor_usage WHERE result_id = ? AND day = ?`).bind(id, today()).first<{ count: number }>()
  return row?.count ?? 0
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const r = await requirePremium(env.DB, String(params.id))
  if (r.error) return r.error
  const s = await getSettings(env.DB)
  const limit = Number(s.mentor_daily_limit) || 20
  return json({ enabled: s.mentor_enabled === '1' && !!provider(env), remaining: Math.max(0, limit - (await usage(env.DB, r.row.id))), limit })
}

export const onRequestPost: PagesFunction<Env> = async ({ params, request, env }) => {
  const r = await requirePremium(env.DB, String(params.id))
  if (r.error) return r.error
  const s = await getSettings(env.DB)
  const p = provider(env)
  if (s.mentor_enabled !== '1' || !p) return fail('AI পরামর্শক এখন চালু নেই।', 503)
  const limit = Number(s.mentor_daily_limit) || 20
  const used = await usage(env.DB, r.row.id)
  if (used >= limit) return fail(`আজকের ${limit}টি প্রশ্নের সীমা শেষ। আগামীকাল আবার জিজ্ঞেস করুন।`, 429)

  const body = await readJson<{ messages?: { role: string; text: string }[] }>(request)
  const msgs = (body?.messages || [])
    .filter((m) => (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .slice(-12)
    .map((m) => ({ role: m.role as 'user' | 'model', text: m.text.slice(0, 1200) }))
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return fail('একটি প্রশ্ন লিখুন।')

  const traits = JSON.parse(r.row.traits) as TraitScore[]
  const type = TYPE_BY_CODE[r.row.type]
  const extra = await extraTraitsWithAverages(env.DB, r.row)
  const profile = [
    `ধরন: ${type.name} (${r.row.code}, ${type.nameEn})`,
    ...traits.map((t, i) => `${DIMENSIONS[i].label}: ${t.pct}% ${DIMENSIONS[i].poles[t.winner].name}`),
    'বাড়তি বৈশিষ্ট্য (০-১০০): ' + extra.map((e) => `${e.name} ${e.score}`).join(', '),
    'শক্তি: ' + type.strengths.map((x) => x.title).join(', '),
    'দুর্বলতা: ' + type.weaknesses.map((x) => x.title).join(', '),
  ].join('\n')

  const system = `তুমি একজন সহানুভূতিশীল ক্যারিয়ার ও ব্যক্তিগত উন্নতির পরামর্শক। সবসময় সহজ, প্রমিত বাংলায় উত্তর দেবে এবং ব্যবহারকারীকে "আপনি" সম্বোধন করবে।
ব্যবহারকারীর ব্যক্তিত্ব পরীক্ষার ফলাফল:
${profile}

নিয়ম:
- উত্তর এই ফলাফলের সঙ্গে মিলিয়ে ব্যক্তিগত করবে, কিন্তু ধরনকে ভাগ্য হিসেবে উপস্থাপন করবে না।
- বাংলাদেশের বাস্তবতা (শিক্ষাব্যবস্থা, চাকরির বাজার, পরিবার ও সমাজ) মাথায় রাখবে।
- উত্তর ছোট ও কাজে লাগার মতো রাখবে: সর্বোচ্চ ১৮০ শব্দ, প্রয়োজনে ৩-৪টি বুলেট।
- চিকিৎসা, আইনি বা আর্থিক বিনিয়োগের নির্দিষ্ট সিদ্ধান্ত দেবে না; প্রয়োজনে বিশেষজ্ঞের কাছে যেতে বলবে।
- কেউ গুরুতর মানসিক কষ্ট বা নিজের ক্ষতির কথা বললে সহমর্মিতা দেখিয়ে দ্রুত কাছের মানুষ বা পেশাদার সাহায্য নিতে বলবে।`

  let reply = ''
  try {
    if (p === 'gemini') {
      const model = env.GEMINI_MODEL || 'gemini-2.5-flash'
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY! },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents: msgs.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
          generationConfig: { temperature: 0.7, maxOutputTokens: 900 },
        }),
      })
      const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[]; error?: { message?: string } }
      if (!res.ok) throw new Error(data.error?.message || String(res.status))
      reply = (data.candidates?.[0]?.content?.parts || []).map((x) => x.text || '').join('').trim()
    } else {
      const out = (await env.AI!.run(env.WORKERS_AI_MODEL || '@cf/google/gemma-3-12b-it', {
        messages: [{ role: 'system', content: system }, ...msgs.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.text }))],
        max_tokens: 900,
      })) as { response?: string }
      reply = (out.response || '').trim()
    }
  } catch (e) {
    console.error('mentor error', e)
    return fail('AI পরামর্শকের সঙ্গে সংযোগ করা যায়নি। একটু পরে আবার চেষ্টা করুন।', 502)
  }
  if (!reply) return fail('উত্তর তৈরি করা যায়নি। প্রশ্নটি একটু অন্যভাবে লিখে দেখুন।', 502)

  await env.DB.prepare(
    `INSERT INTO mentor_usage (result_id, day, count) VALUES (?, ?, 1) ON CONFLICT(result_id, day) DO UPDATE SET count = count + 1`,
  )
    .bind(r.row.id, today())
    .run()
  return json({ reply, remaining: Math.max(0, limit - used - 1) })
}
