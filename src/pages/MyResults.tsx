import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TYPE_BY_CODE } from '../../shared/types'
import { Emblem } from '../components/Emblem'
import { myResults } from '../lib/storage'
import { usePageTitle } from '../lib/usePageTitle'

export default function MyResults() {
  usePageTitle('আমার ফলাফল')
  const list = myResults.list()
  const [code, setCode] = useState('')
  const nav = useNavigate()

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display font-extrabold text-4xl text-indigo">আমার ফলাফল</h1>

      {list.length === 0 ? (
        <div className="mt-8 rounded-[24px] bg-mist p-8">
          <p className="font-display font-bold text-xl">এই ডিভাইসে এখনও কোনো ফলাফল নেই</p>
          <p className="mt-1 text-ink-soft">পরীক্ষা দিলে আপনার ফলাফল এখানে জমা থাকবে।</p>
          <Link to="/test" className="btn btn-primary mt-5">
            পরীক্ষা শুরু করুন
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {list.map((r) => {
            const t = TYPE_BY_CODE[r.code.slice(0, 4)]
            return (
              <li key={r.id}>
                <Link to={`/result/${r.id}`} className="flex items-center gap-4 rounded-2xl border border-line p-4 hover:border-indigo">
                  <Emblem code={r.code} size={60} />
                  <span className="flex-1">
                    <span className="block font-display font-bold text-xl">{t?.name}</span>
                    <span className="text-ink-soft">
                      {r.code}, {new Date(r.at).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </span>
                  <span className="text-indigo font-display font-semibold">দেখুন</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      <form
        className="mt-12 border-t border-line pt-10"
        onSubmit={(e) => {
          e.preventDefault()
          const c = code.trim().toLowerCase()
          if (c) nav(`/result/${c}`)
        }}
      >
        <h2 className="font-display font-bold text-2xl text-indigo">অন্য ডিভাইসের ফলাফল খুলুন</h2>
        <p className="mt-1 text-ink-soft">ফলাফল পাতায় দেওয়া ১০ অক্ষরের কোডটি লিখুন।</p>
        <div className="mt-4 flex gap-3">
          <input className="field flex-1 tracking-wider" value={code} onChange={(e) => setCode(e.target.value)} placeholder="যেমন: k7m2xq9prt" />
          <button className="btn btn-primary">খুলুন</button>
        </div>
      </form>
    </div>
  )
}
