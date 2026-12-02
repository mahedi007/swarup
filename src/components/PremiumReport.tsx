import { Link } from 'react-router-dom'
import type { PremiumReport } from '../../shared/report'
import { bn } from '../../shared/site'
import { GROUPS, TYPE_BY_CODE } from '../../shared/types'
import { Emblem } from './Emblem'

export const CHAPTERS = [
  { id: 'inner', title: 'আপনার ভেতরের জগৎ' },
  { id: 'traits', title: 'পাঁচ মাত্রার গভীরে' },
  { id: 'strengths', title: 'শক্তিকে কাজে লাগান' },
  { id: 'weaknesses', title: 'দুর্বলতা সামলান' },
  { id: 'love', title: 'প্রেম ও সম্পর্ক' },
  { id: 'friends', title: 'বন্ধুত্ব ও পরিবার' },
  { id: 'career', title: 'ক্যারিয়ার' },
  { id: 'work', title: 'কর্মক্ষেত্রে আপনি' },
  { id: 'stress', title: 'চাপ ও পুনরুদ্ধার' },
  { id: 'growth', title: 'উন্নতির পরিকল্পনা' },
  { id: 'matches', title: 'যাঁদের সঙ্গে মেলে' },
]

function Chapter({ id, title, children, accent }: { id: string; title: string; children: React.ReactNode; accent: string }) {
  return (
    <section id={id} className="scroll-mt-28 py-10 border-t border-line first:border-0 first:pt-0">
      <h3 className="font-display font-bold text-[1.75rem] text-indigo flex items-center gap-3">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: accent }} />
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Tips({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((x) => (
        <li key={x} className="flex gap-3">
          <span className="mt-[0.7em] w-4 shrink-0 stitch" style={{ color }} />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  )
}

function MiniType({ code }: { code: string }) {
  const t = TYPE_BY_CODE[code]
  if (!t) return null
  return (
    <Link to={`/types/${code.toLowerCase()}`} className="flex items-center gap-3 rounded-2xl border border-line p-3 hover:border-indigo">
      <Emblem code={code} size={52} />
      <span>
        <span className="block font-display font-bold text-lg leading-tight">{t.name}</span>
        <span className="text-sm text-ink-soft">{code}</span>
      </span>
    </Link>
  )
}

export function PremiumReportView({ report, type }: { report: PremiumReport; type: string }) {
  const g = GROUPS[TYPE_BY_CODE[type].group]
  const c = g.color
  return (
    <div className="prose-bn">
      <Chapter id="inner" title="আপনার ভেতরের জগৎ" accent={c}>
        <p className="text-lg">{report.inner}</p>
      </Chapter>

      <Chapter id="traits" title="পাঁচ মাত্রার গভীরে" accent={c}>
        <div className="space-y-6">
          {report.traits.map((t) => (
            <div key={t.key}>
              <p className="font-display font-bold text-xl">
                {t.label}: {bn(t.pct)}% {t.pole}
              </p>
              <p className="mt-1">{t.text}</p>
            </div>
          ))}
          <div className="rounded-2xl p-5" style={{ background: g.soft }}>
            <p className="font-display font-bold text-xl" style={{ color: g.deep }}>
              আপনার কৌশল: {report.strategy.name}
            </p>
            <p className="text-sm" style={{ color: g.deep }}>
              {report.strategy.letters}
            </p>
            <p className="mt-2">{report.strategy.about}</p>
          </div>
        </div>
      </Chapter>

      <Chapter id="strengths" title="শক্তিকে কাজে লাগান" accent={c}>
        <div className="space-y-5">
          {report.strengths.map((s) => (
            <div key={s.title}>
              <p className="font-display font-bold text-xl">{s.title}</p>
              <p className="text-ink-soft">{s.text}</p>
              <p className="mt-1">
                <b className="font-semibold text-agree">যেভাবে কাজে লাগাবেন: </b>
                {s.use}
              </p>
            </div>
          ))}
        </div>
      </Chapter>

      <Chapter id="weaknesses" title="দুর্বলতা সামলান" accent={c}>
        <div className="space-y-5">
          {report.weaknesses.map((s) => (
            <div key={s.title}>
              <p className="font-display font-bold text-xl">{s.title}</p>
              <p className="text-ink-soft">{s.text}</p>
              <p className="mt-1">
                <b className="font-semibold text-disagree">যেভাবে সামলাবেন: </b>
                {s.fix}
              </p>
            </div>
          ))}
        </div>
      </Chapter>

      <Chapter id="love" title="প্রেম ও সম্পর্ক" accent={c}>
        <p>{report.love.text}</p>
        <Tips items={report.love.tips} color={c} />
      </Chapter>

      <Chapter id="friends" title="বন্ধুত্ব ও পরিবার" accent={c}>
        <p>{report.friendship.text}</p>
        <Tips items={report.friendship.tips} color={c} />
        <p className="mt-6 font-display font-bold text-xl">পরিবারে আপনি</p>
        <p className="mt-1">{report.family}</p>
      </Chapter>

      <Chapter id="career" title="ক্যারিয়ার" accent={c}>
        <p>{report.career.text}</p>
        <div className="mt-5 grid sm:grid-cols-2 gap-5">
          <div className="rounded-2xl border-2 border-agree/30 p-5">
            <p className="font-display font-bold text-agree">যেসব পেশায় আপনি উজ্জ্বল</p>
            <ul className="mt-2 space-y-1">
              {report.career.best.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 border-disagree/25 p-5">
            <p className="font-display font-bold text-disagree">যেখানে সতর্ক থাকবেন</p>
            <ul className="mt-2 space-y-1">
              {report.career.avoid.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </Chapter>

      <Chapter id="work" title="কর্মক্ষেত্রে আপনি" accent={c}>
        <dl className="space-y-4">
          {[
            ['সহকর্মী হিসেবে', report.workplace.colleague],
            ['ব্যবস্থাপক হিসেবে', report.workplace.manager],
            ['অধীনস্থ হিসেবে', report.workplace.subordinate],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-display font-bold text-xl">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter id="stress" title="চাপ ও পুনরুদ্ধার" accent={c}>
        <p className="font-display font-bold text-xl">চাপের লক্ষণ</p>
        <p>{report.stress.signs}</p>
        <p className="mt-4 font-display font-bold text-xl">ঘুরে দাঁড়ানোর উপায়</p>
        <p>{report.stress.recovery}</p>
      </Chapter>

      <Chapter id="growth" title="উন্নতির পরিকল্পনা" accent={c}>
        <p className="text-ink-soft">প্রতি সপ্তাহে একটি করে অভ্যাস বেছে নিন। পাঁচ সপ্তাহ পর আবার এই তালিকায় ফিরে আসুন।</p>
        <ol className="mt-4 space-y-3">
          {report.growth.map((x, i) => (
            <li key={x} className="flex gap-4 items-start">
              <span className="font-display font-extrabold text-2xl leading-none w-8 shrink-0" style={{ color: c }}>
                {bn(i + 1)}
              </span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      </Chapter>

      <Chapter id="matches" title="যাঁদের সঙ্গে মেলে" accent={c}>
        <p className="font-display font-semibold">সহজ বোঝাপড়া হয় যাঁদের সঙ্গে</p>
        <div className="mt-2 grid sm:grid-cols-3 gap-3">
          {report.matches.natural.map((x) => (
            <MiniType key={x} code={x} />
          ))}
        </div>
        <p className="mt-6 font-display font-semibold">যাঁদের কাছ থেকে সবচেয়ে বেশি শিখবেন</p>
        <div className="mt-2 grid sm:grid-cols-3 gap-3">
          {report.matches.growth.map((x) => (
            <MiniType key={x} code={x} />
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-soft">যেকোনো দুই ধরনের মানুষের মধ্যেই ভালো সম্পর্ক সম্ভব। এই তালিকা শুধু কোথায় সহজে মেলে আর কোথায় একটু বেশি চেষ্টা লাগে, তার ইঙ্গিত।</p>
      </Chapter>
    </div>
  )
}
