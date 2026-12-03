export type DimKey = 'mind' | 'energy' | 'nature' | 'tactics' | 'identity'

export interface Pole {
  letter: string
  name: string
  short: string
}

export interface Dimension {
  key: DimKey
  label: string
  question: string
  poles: [Pole, Pole]
  colors: [string, string]
  about: string
}

export const DIMENSIONS: Dimension[] = [
  {
    key: 'mind',
    label: 'শক্তির উৎস',
    question: 'আপনি শক্তি পান কোথা থেকে?',
    poles: [
      { letter: 'E', name: 'Extraverted', short: 'মানুষের সঙ্গে থেকে শক্তি পান' },
      { letter: 'I', name: 'Introverted', short: 'নিজের সঙ্গে সময় কাটিয়ে শক্তি পান' },
    ],
    colors: ['#2A8FB8', '#2A8FB8'],
    about:
      'এই মাত্রাটি দেখায় আপনি বাইরের জগৎ আর মানুষের সাথে কীভাবে যুক্ত হন। বহির্মুখী মানুষ আড্ডা, দল আর কর্মব্যস্ততা থেকে উদ্যম পান; অন্তর্মুখী মানুষ নিরিবিলি সময়, গভীর মনোযোগ আর অল্প কিছু ঘনিষ্ঠ সম্পর্কে স্বস্তি খুঁজে পান।',
  },
  {
    key: 'energy',
    label: 'চারপাশ দেখার ধরন',
    question: 'আপনি জগৎকে কীভাবে দেখেন?',
    poles: [
      { letter: 'N', name: 'Intuitive', short: 'সম্ভাবনা আর ধারণায় মন দেন' },
      { letter: 'S', name: 'Sensing', short: 'যা দেখা যায়, ছোঁয়া যায় তাতে মন দেন' },
    ],
    colors: ['#C9851A', '#C9851A'],
    about:
      'এই মাত্রাটি দেখায় আপনার মনোযোগ কোথায় যায়। কল্পনাপ্রবণ মানুষ ভবিষ্যৎ, ধারণা আর লুকোনো যোগসূত্র খোঁজেন; বাস্তববাদী মানুষ বর্তমান, তথ্য আর পরীক্ষিত অভিজ্ঞতার ওপর ভরসা রাখেন।',
  },
  {
    key: 'nature',
    label: 'সিদ্ধান্ত নেওয়ার ধরন',
    question: 'আপনি সিদ্ধান্ত নেন কীসের ভিত্তিতে?',
    poles: [
      { letter: 'T', name: 'Thinking', short: 'যুক্তি আর ন্যায্যতাকে প্রাধান্য দেন' },
      { letter: 'F', name: 'Feeling', short: 'মানুষ আর মূল্যবোধকে প্রাধান্য দেন' },
    ],
    colors: ['#2E9E6B', '#2E9E6B'],
    about:
      'এই মাত্রাটি দেখায় কঠিন সিদ্ধান্তে আপনি কী বেশি গুরুত্ব দেন। যুক্তিবাদী মানুষ নৈর্ব্যক্তিক বিশ্লেষণ আর কার্যকারিতাকে আগে রাখেন; আবেগপ্রবণ মানুষ সহমর্মিতা, সম্পর্ক আর নিজের মূল্যবোধকে আগে রাখেন।',
  },
  {
    key: 'tactics',
    label: 'কাজের ধরন',
    question: 'আপনি কাজ আর জীবন কীভাবে সামলান?',
    poles: [
      { letter: 'J', name: 'Judging', short: 'গোছানো, নির্ধারিত পথে চলতে ভালোবাসেন' },
      { letter: 'P', name: 'Perceiving', short: 'খোলা মনে, পরিস্থিতি বুঝে চলতে ভালোবাসেন' },
    ],
    colors: ['#7B5CC4', '#7B5CC4'],
    about:
      'এই মাত্রাটি দেখায় আপনি পরিকল্পনা আর অনিশ্চয়তাকে কীভাবে নেন। পরিকল্পিত মানুষ তালিকা, সময়সূচি আর নিষ্পত্তিতে স্বস্তি পান; নমনীয় মানুষ বিকল্প খোলা রাখেন, হঠাৎ সুযোগ লুফে নেন।',
  },
  {
    key: 'identity',
    label: 'আত্মবিশ্বাস',
    question: 'নিজের ওপর আপনার আস্থা কেমন?',
    poles: [
      { letter: 'A', name: 'Steady', short: 'চাপেও স্থির, নিজের ওপর ভরসা রাখেন' },
      { letter: 'T', name: 'Sensitive', short: 'নিজের ভুল নিয়ে ভাবেন, আরও ভালো হতে চান' },
    ],
    colors: ['#D2555A', '#D2555A'],
    about:
      'এই মাত্রাটি বাকি চারটির ভিত্তি। আত্মবিশ্বাসী মানুষ চাপ আর ব্যর্থতায় তুলনামূলক কম বিচলিত হন; সংবেদনশীল মানুষ ভুল নিয়ে বেশি ভাবেন, তবে সেই অস্বস্তিই তাঁদের নিরন্তর উন্নতির দিকে ঠেলে দেয়।',
  },
]

export const DIM_BY_KEY = Object.fromEntries(DIMENSIONS.map((d) => [d.key, d])) as Record<DimKey, Dimension>
