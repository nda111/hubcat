// What unfolds and folds away: its height going between 0 and what's in it, measured. Not motion's height: 'auto', which, folded
// from all open (or folded again halfway), snaps to nothing for a frame first: in a page scrolled to its end, the page jumps up
// with it. What's in it is in the page while open and while folding, then taken away. Opening, it unfolds; open from the start,
// it's simply there; once all open, it's as tall as what's in it at once (what's in it may animate itself: another way chosen).
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { transitions } from '@corecat/ui/motion'

type Props = {
  open: boolean
  children: ReactNode
  /** each frame while it moves: how tall it is now, and how tall what's in it is (for the page to go along: RunServerFold) */
  onUpdate?: (now: number, full: number) => void
  /** all open, or folded and gone */
  onSettled?: () => void
}

export function Unfold({ open, children, onUpdate, onSettled }: Props) {
  const [there, setThere] = useState(open)
  const [moving, setMoving] = useState(false)
  const [was, setWas] = useState(open)
  if (was !== open) {  // (told to open or fold: it moves, and opening, what's in it comes first)
    setWas(open)
    setMoving(true)
    if (open) setThere(true)
  }
  const box = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null)
  const [tall, setTall] = useState(0)
  useLayoutEffect(() => {
    if (!there || !inner.current) return
    setTall(inner.current.offsetHeight)
    const sized = new ResizeObserver(() => { if (inner.current) setTall(inner.current.offsetHeight) })
    sized.observe(inner.current)
    return () => sized.disconnect()
  }, [there])
  return (
    <motion.div ref={box} className="overflow-hidden" initial={false} animate={{ height: open ? tall : 0, opacity: open ? 1 : 0 }}
      transition={moving ? transitions.panel : { duration: 0 }}
      onUpdate={() => { if (moving && box.current && inner.current) onUpdate?.(box.current.offsetHeight, inner.current.offsetHeight) }}
      onAnimationComplete={() => {
        if (!moving) return
        setMoving(false)
        if (!open) setThere(false)
        onSettled?.()
      }}>
      {/* (flow-root: what's in it keeps its margins inside, in the height measured, not let out past the fold and cut off) */}
      {there && <div ref={inner} className="flow-root">{children}</div>}
    </motion.div>
  )
}
