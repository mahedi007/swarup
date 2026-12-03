import { clean, fail, json, newId, readJson, type Env } from '../../_lib/core'
import { scoreExtraTraits } from '../../../shared/extraTraits'
import { score, validateAnswers } from '../../../shared/scoring'

const GENDERS = ['male', 'female', 'other', 'skip']
const AGES = ['<18', '18-24', '25-34', '35-44', '45+', 'skip']

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<Record<string, unknown>>(request)
  if (!body) return fail('অনুরোধটি সঠিক নয়।')
  const answers = validateAnswers(body.answers)
  if (!answers) return fail('সবগুলো প্রশ্নের উত্তর দেওয়া হয়নি।')

  const r = score(answers)
  const email = clean(body.email, 120)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('ইমেইল ঠিকানাটি সঠিক নয়।')
  const gender = GENDERS.includes(String(body.gender)) ? String(body.gender) : 'skip'
  const age = AGES.includes(String(body.age)) ? String(body.age) : 'skip'

  const id = newId(10)
  await env.DB.prepare(
    `INSERT INTO results (id, type, identity, code, traits, answers, extra, name, email, gender, age, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, r.type, r.identity, r.code, JSON.stringify(r.traits), JSON.stringify(answers), JSON.stringify(scoreExtraTraits(answers)), clean(body.name, 60), email, gender, age, Date.now())
    .run()

  return json({ id, code: r.code })
}
