// The language menu's icon: 가 and A (bibcat's, the same in every app)
import { useId } from 'react'

export function LanguageIcon({ className }: { className?: string }) {
  const id = useId()
  const GA = 'M2 3.5h7.2c0 4.6-2.3 7.8-7 9.6M13 1.8v13.4M13 7.6h3'
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" stroke="none" />
        <path d={GA} stroke="#000" strokeWidth={5.4} />
      </mask>
      <path mask={`url(#${id})`} d="M10.4 22.6 16.6 8.6 22.8 22.6M12.6 18h8" />
      <path d={GA} />
    </svg>
  )
}
