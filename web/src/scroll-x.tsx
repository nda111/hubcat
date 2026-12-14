// A box that scrolls sideways (a long line of code, a long address) the way the page scrolls up and down: corecat's scroll-feel
// (lib/scroll-feel.ts, axis 'x', inline): some give past an end and a bounce off it, and a thin bar of our own along the bottom
// (.thumb-x) instead of the browser's, shown while it's scrolled or the pointer is over it, and it can be held and moved.
// `inline` (corecat 1.5.0): it's inside a page that scrolls up and down, so it takes only what goes sideways (the wheel's up and
// down, and a finger moving up or down, stay the page's), and the page leaves it what does.
import { scrollFeel } from '@corecat/ui/lib/scroll-feel'
import { useEffect, useRef, type ReactNode } from 'react'

export function ScrollX({ className, children }: { className?: string; children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const feel = scrollFeel(list.current!, bar.current!, { keys: false, axis: 'x', inline: true })
    return () => feel.destroy()
  }, [])
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`}>
      <div ref={list} className="scroll-x-list overflow-x-auto overscroll-x-contain">{children}</div>
      <div ref={bar} className="thumb-x" hidden><div /></div>
    </div>
  )
}
