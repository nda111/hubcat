// A box that scrolls sideways (a long line of code) with a thin bar of our own instead of the browser's: corecat's .corecat-thumb
// (lib/thumb.ts) turned on its side, the same look: shown while it's scrolled or the pointer is over it, and it can be held and moved.
import { useEffect, useRef, type ReactNode } from 'react'

export function ScrollX({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const b = box.current!, l = list.current!, t = bar.current!
    let hide = 0
    const place = (show = false) => {
      const { clientWidth: seen, scrollWidth: all, scrollLeft: at } = l
      t.hidden = all <= seen + 1
      if (t.hidden) return
      const wide = Math.max(24, (seen / all) * seen)
      t.style.width = `${wide}px`
      t.style.transform = `translateX(${(at / (all - seen)) * (seen - wide)}px)`
      if (!show) return
      t.dataset.shown = 'true'
      clearTimeout(hide)
      hide = window.setTimeout(() => { if (!t.dataset.held && !b.matches(':hover')) delete t.dataset.shown }, 900)
    }
    const shown = () => place(true)
    const down = (e: PointerEvent) => {
      e.preventDefault()
      t.setPointerCapture(e.pointerId)
      t.dataset.held = 'true'
      const from = e.clientX, left = l.scrollLeft, per = (l.scrollWidth - l.clientWidth) / (l.clientWidth - t.offsetWidth)
      const move = (m: PointerEvent) => { l.scrollLeft = left + (m.clientX - from) * per }
      t.addEventListener('pointermove', move)
      t.addEventListener('pointerup', () => { t.removeEventListener('pointermove', move); delete t.dataset.held; place(true) }, { once: true })
    }
    l.addEventListener('scroll', shown, { passive: true })
    b.addEventListener('pointerenter', shown)
    b.addEventListener('pointerleave', shown)
    t.addEventListener('pointerdown', down)
    const sized = new ResizeObserver(() => place())
    sized.observe(l)
    place()
    return () => {
      clearTimeout(hide); sized.disconnect()
      l.removeEventListener('scroll', shown); b.removeEventListener('pointerenter', shown); b.removeEventListener('pointerleave', shown)
      t.removeEventListener('pointerdown', down)
    }
  }, [])
  return (
    <div ref={box} className={`relative ${className ?? ''}`}>
      <div ref={list} className="scroll-x-list overflow-x-auto">{children}</div>
      <div ref={bar} className="thumb-x" hidden><div /></div>
    </div>
  )
}
