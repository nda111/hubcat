// A box that scrolls sideways (a long line of code, a long address) the way the page scrolls up and down: corecat's scroll-feel
// (lib/scroll-feel.ts, axis 'x'): some give past an end and a bounce off it, and a thin bar of our own along the bottom (.thumb-x)
// instead of the browser's, shown while it's scrolled or the pointer is over it, and it can be held and moved.
//
// It takes only what goes sideways, and keeps it. scroll-feel's sideways rows (a bar of tabs) also take the wheel's up and down, and a finger
// that starts at an end and drifts a little sideways. A box inside a page that scrolls up and down mustn't. So a gesture that's
// mostly up and down is kept from it here, and the page scrolls as ever; one mostly sideways is kept from the page.
import { scrollFeel } from '@corecat/ui/lib/scroll-feel'
import { useEffect, useRef, type ReactNode } from 'react'

const LOCK = 6 // px a finger moves before the gesture counts as sideways or up and down

export function ScrollX({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const b = box.current!, l = list.current!
    const feel = scrollFeel(l, bar.current!, { keys: false, axis: 'x' })
    const gone = new AbortController(), on = { signal: gone.signal, capture: true }
    // (caught on the way down, at the box: what's up and down never reaches the list's own listeners)
    b.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) e.stopPropagation() }, { ...on, passive: true })
    let from: { x: number; y: number } | null = null, way: 'x' | 'y' | null = null
    b.addEventListener('touchstart', (e) => {
      from = e.touches.length === 1 ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY } : null
      way = null
    }, { ...on, passive: true })
    b.addEventListener('touchmove', (e) => {
      if (!from || e.touches.length !== 1) return
      if (!way) {
        const dx = Math.abs(e.touches[0]!.clientX - from.x), dy = Math.abs(e.touches[0]!.clientY - from.y)
        if (Math.max(dx, dy) < LOCK) return void e.stopPropagation()
        way = dx > dy ? 'x' : 'y'
      }
      if (way === 'y') e.stopPropagation()
    }, { ...on, passive: true })
    // (and the other way round: what's sideways, once the list has had it, goes no further up, or the page's own scroller would take a
    // finger that drifts a little down at the page's top for a pull of its own, and the list wouldn't move)
    b.addEventListener('touchmove', (e) => { if (way === 'x') e.stopPropagation() }, { signal: gone.signal, passive: true })
    return () => { gone.abort(); feel.destroy() }
  }, [])
  return (
    <div ref={box} className={`relative overflow-hidden ${className ?? ''}`}>
      <div ref={list} className="scroll-x-list overflow-x-auto overscroll-x-contain">{children}</div>
      <div ref={bar} className="thumb-x" hidden><div /></div>
    </div>
  )
}
