import { Link } from 'react-router-dom'
import { DIMENSIONS } from '../../shared/dimensions'
import { GROUPS, GROUP_ORDER, STRATEGIES } from '../../shared/types'
import { usePageTitle } from '../lib/usePageTitle'

export default function Theory() {
  usePageTitle('আমাদের পদ্ধতি')
  return (
    <div>
      <section className="bg-mist">
        <div className="mx-auto max-w-3xl px-5 py-14">
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-indigo">আমরা কীভাবে মাপি</h1>
          <p className="mt-4 text-lg text-ink-soft">
            আমাদের পরীক্ষা ব্যক্তিত্বকে পাঁচটি মাত্রায় দেখে। প্রতিটি মাত্রা একটি বর্ণালি, যার দুই প্রান্তে দুটি স্বভাব। মানুষ কোনো প্রান্তে আটকে থাকে না, বরং কোনো একদিকে কম বা বেশি ঝুঁকে থাকে।
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display font-bold text-3xl text-indigo">পাঁচটি মাত্রা</h2>
        <div className="mt-8 space-y-10">
          {DIMENSIONS.map((d) => (
            <section key={d.key}>
              <h3 className="font-display font-bold text-2xl" style={{ color: d.colors[0] }}>
                {d.label}: {d.question}
              </h3>
              <p className="mt-2">{d.about}</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                {d.poles.map((p) => (
                  <div key={p.letter} className="rounded-2xl border-2 p-4" style={{ borderColor: `${d.colors[0]}40` }}>
                    <p className="font-display font-bold text-lg">
                      {p.name} ({p.letter})
                    </p>
                    <p className="text-ink-soft">{p.short}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <h2 className="mt-16 font-display font-bold text-3xl text-indigo">ফলাফল কীভাবে হিসাব হয়</h2>
        <div className="prose-bn mt-4">
          <p>
            পরীক্ষায় ৬০টি বাক্য আছে, প্রতিটি মাত্রার জন্য ১২টি। প্রতিটি মাত্রার অর্ধেক বাক্য এক প্রান্তের দিকে, বাকি অর্ধেক অন্য প্রান্তের দিকে লেখা — যাতে "সবকিছুতে একমত" হওয়ার প্রবণতা ফলাফলকে
            বাঁকিয়ে না দেয়।
          </p>
          <p>
            আপনার প্রতিটি উত্তর −৩ থেকে +৩ পর্যন্ত একটি মান পায়। প্রতিটি মাত্রায় এই মানগুলো যোগ করে ৫০% থেকে ১০০% এর মধ্যে একটি শতাংশ বের করা হয়। প্রথম চারটি মাত্রার প্রবল দিকের অক্ষর মিলে তৈরি
            হয় আপনার চার অক্ষরের ধরন (যেমন INFP), আর পঞ্চম মাত্রা যোগ করে আত্মপ্রত্যয়ী (A) বা সংবেদী (T) চিহ্ন।
          </p>
          <p>শতাংশ যত ৫০-এর কাছে, আপনি সেই মাত্রায় তত ভারসাম্যপূর্ণ; যত ১০০-এর কাছে, সেই স্বভাব তত প্রবল।</p>
        </div>

        <h2 className="mt-16 font-display font-bold text-3xl text-indigo">চারটি দল</h2>
        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {GROUP_ORDER.map((k) => {
            const g = GROUPS[k]
            return (
              <div key={k} className="rounded-2xl p-5" style={{ background: g.soft }}>
                <p className="font-display font-extrabold text-2xl" style={{ color: g.deep }}>
                  {g.name} ({g.letters})
                </p>
                <p className="mt-1">{g.about}</p>
              </div>
            )
          })}
        </div>

        <h2 className="mt-16 font-display font-bold text-3xl text-indigo">চারটি কৌশল</h2>
        <p className="mt-3 text-ink-soft">সামাজিক শক্তি আর আত্মপরিচয় মাত্রা মিলে ঠিক করে, আপনি লক্ষ্যের দিকে কীভাবে এগোন।</p>
        <div className="mt-6 space-y-4">
          {Object.values(STRATEGIES).map((s) => (
            <div key={s.key} className="border-l-4 border-turmeric pl-5">
              <p className="font-display font-bold text-xl">
                {s.name} <span className="text-ink-soft font-semibold text-base">({s.letters})</span>
              </p>
              <p className="mt-1">{s.about}</p>
            </div>
          ))}
        </div>

        <h2 id="faq" className="mt-16 font-display font-bold text-3xl text-indigo scroll-mt-24">
          সাধারণ প্রশ্ন
        </h2>
        <div className="prose-bn mt-4 space-y-5">
          <div>
            <p className="font-display font-bold text-lg">আমার ফলাফল কি বদলাতে পারে?</p>
            <p>হ্যাঁ। বয়স, অভিজ্ঞতা আর জীবনের পরিস্থিতি বদলালে বিশেষ করে মাঝামাঝি শতাংশের মাত্রাগুলো বদলাতে পারে। কয়েক মাস পর আবার পরীক্ষা দিয়ে মিলিয়ে দেখতে পারেন।</p>
          </div>
          <div>
            <p className="font-display font-bold text-lg">আমার উত্তরগুলো কোথায় থাকে?</p>
            <p>আপনার উত্তর ও ফলাফল আমাদের সার্ভারে একটি এলোমেলো কোডের অধীনে সংরক্ষিত থাকে। নাম আর ইমেইল দেওয়া ঐচ্ছিক। আমরা আপনার তথ্য কারো কাছে বিক্রি করি না।</p>
          </div>
          <div>
            <p className="font-display font-bold text-lg">পেমেন্টের পর রিপোর্ট না খুললে?</p>
            <p>ম্যানুয়াল পেমেন্ট যাচাইয়ে সাধারণত কয়েক ঘণ্টা সময় লাগে। এর বেশি দেরি হলে ফলাফলের কোড ও ট্রানজেকশন আইডিসহ আমাদের সাথে যোগাযোগ করুন।</p>
          </div>
        </div>

        <h2 id="disclaimer" className="mt-16 font-display font-bold text-3xl text-indigo scroll-mt-24">
          সীমাবদ্ধতা
        </h2>
        <p className="mt-4">
          এই পরীক্ষা আত্ম-অনুসন্ধান ও ব্যক্তিগত উন্নতির জন্য তৈরি। এটি কোনো মানসিক স্বাস্থ্য পরীক্ষা, রোগ নির্ণয় বা চাকরির নিয়োগ-সিদ্ধান্তের ভিত্তি নয়। মানসিক কষ্টে থাকলে একজন পেশাদার মনোবিদের সঙ্গে কথা
          বলুন।
        </p>

        <div className="mt-14">
          <Link to="/test" className="btn btn-primary text-lg">
            পরীক্ষা শুরু করুন
          </Link>
        </div>
      </div>
    </div>
  )
}
