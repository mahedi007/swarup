// Brand settings — change these to rename the site.
export const SITE = {
  name: 'স্বরূপ',
  nameEn: 'Swarup',
  tagline: 'নিজেকে চিনুন, নিজের ভাষায়',
  description:
    'বাংলায় ৬০টি প্রশ্নের একটি ব্যক্তিত্ব পরীক্ষা। ১০ মিনিটে জেনে নিন আপনার ১৬ ধরনের ব্যক্তিত্বের কোনটি, আর আপনার শক্তি, দুর্বলতা, সম্পর্ক ও ক্যারিয়ার নিয়ে বিস্তারিত বিশ্লেষণ।',
  defaultPrice: 100,
}

// Converts 0-9 digits to Bangla digits
export function bn(n: number | string): string {
  const map = '০১২৩৪৫৬৭৮৯'
  return String(n).replace(/[0-9]/g, (d) => map[Number(d)])
}
