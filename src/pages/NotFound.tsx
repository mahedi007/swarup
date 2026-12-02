import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

export default function NotFound() {
  usePageTitle('পাতাটি নেই')
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="font-display font-extrabold text-7xl text-turmeric">৪০৪</p>
      <h1 className="mt-2 font-display font-bold text-3xl text-indigo">এই পাতাটি খুঁজে পাওয়া যায়নি</h1>
      <p className="mt-3 text-ink-soft">লিংকটি হয়তো ভুল, অথবা পাতাটি সরিয়ে নেওয়া হয়েছে।</p>
      <Link to="/" className="btn btn-primary mt-6">
        প্রথম পাতায় যান
      </Link>
    </div>
  )
}
