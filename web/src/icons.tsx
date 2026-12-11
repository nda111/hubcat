// The language menu's icon: 가 and A (bibcat's, the same in every app)
import { useId } from 'react'

export function LanguageIcon({ className, on = 'ga' }: { className?: string; on?: 'ga' | 'a' }) {
  const id = useId()
  const GA = 'M2 3.5h7.2c0 4.6-2.3 7.8-7 9.6M13 1.8v13.4M13 7.6h3'
  const A = 'M10.4 22.6 16.6 8.6 22.8 22.6M12.6 18h8'
  // (the one on top (the page's language: 가 for Korean, A for English) cuts a gap round itself out of the other; both always where they are)
  const [over, under] = on === 'ga' ? [GA, A] : [A, GA]
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" stroke="none" />
        <path d={over} stroke="#000" strokeWidth={5.4} />
      </mask>
      <path mask={`url(#${id})`} d={under} />
      <path d={over} />
    </svg>
  )
}
