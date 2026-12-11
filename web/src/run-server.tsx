// Running a server of your own (an installer, Docker or Python: install.ts): on /docs/, and folded away under the app list's Connection
// section ("How to run my own server").
import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { Button } from '@corecat/ui/components/button'
import { transitions } from '@corecat/ui/motion'
import { useScroller } from '@corecat/ui/components/scroll-area'
import { t } from './i18n'
import { download, IMAGE, INSTALLERS, PACKAGE, PORT, RELEASES, thisOs, WAYS, type Way } from './install'
import { CodeBlock } from './code-block'

// The commands, line by line (kept out of the page's markup, whose indenting would get into them)
const DOCKER = [`docker run -d --name hubcat --hostname hubcat \\`, `  --restart unless-stopped \\`, `  -p 127.0.0.1:${PORT}:${PORT} -v hubcat-data:/data \\`, `  ${IMAGE}`].join('\n')
const PYTHON = [`pip install ${PACKAGE}`, PACKAGE].join('\n')

/** The ways to run one (installer, Docker, Python), one at a time; the installers' downloads ready for when they're made (install.ts) */
export function RunServer() {
  const [way, setWay] = useState<Way>(WAYS[0]!)
  const here = thisOs()
  const installers = [...INSTALLERS].sort((a, b) => Number(b.os === here) - Number(a.os === here))

  // Another way chosen: the box it's in goes from the old one's height to the new one's, what's in them fading from one to the other,
  // and the mark under the tabs slides over. If the box's end was in sight, the page goes down with it as it grows, to keep it there.
  const scroller = useScroller()
  const box = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const sized = new ResizeObserver(() => setHeight(inner.current!.offsetHeight))
    sized.observe(inner.current!)
    return () => sized.disconnect()
  }, [])
  /** While it changes: the page kept at its end ('end': it was there), or the box's end kept this far above the page's bottom edge (px:
   * it was in sight), or neither (null) */
  const keep = useRef<'end' | number | null>(null)
  const choose = (w: Way) => {
    if (w === way) return
    const el = scroller.current, page = el?.getBoundingClientRect(), b = box.current?.getBoundingClientRect()
    keep.current = !el || !page || !b ? null
      : el.scrollTop >= el.scrollHeight - el.clientHeight - 2 ? 'end'
      : b.bottom <= page.bottom ? Math.min(24, page.bottom - b.bottom) : null
    setWay(w)
  }
  const follow = () => {
    const el = scroller.current, b = box.current
    if (keep.current === null || !el || !b) return
    const to = keep.current === 'end' ? el.scrollHeight - el.clientHeight
      : el.scrollTop + Math.max(0, b.getBoundingClientRect().bottom + keep.current - el.getBoundingClientRect().bottom)
    if (Math.abs(to - el.scrollTop) > 0.5) el.scrollTo({ top: to, behavior: 'instant' })
  }

  return (
    <div className="flex flex-col gap-4" id="run-steps">
      <p className="text-muted-foreground">{t.run.lead}</p>
      <div role="tablist" aria-label={t.runOwn} className="flex gap-1 border-b">
        {WAYS.map((w) => (
          <button key={w} type="button" role="tab" id={`way-${w}`} aria-selected={way === w} aria-controls="way-pane" onClick={() => choose(w)}
            className="relative px-3 py-2 text-sm text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-selected:font-medium aria-selected:text-foreground">
            <span data-w>{t.run.ways[w]}</span>
            {way === w && <motion.span layoutId="way-mark" aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" transition={transitions.base} />}
          </button>
        ))}
      </div>
      <motion.div ref={box} className="overflow-hidden" initial={false} animate={{ height }} transition={transitions.base}
        onUpdate={follow} onAnimationComplete={() => { keep.current = null }}>
        <div ref={inner} className="relative" role="tabpanel" id="way-pane" aria-labelledby={`way-${way}`}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={way} data-way={way} className="flex flex-col gap-3"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transitions.base}>
            {way === 'installer' && (
              <>
                <p>{t.run.installer}</p>
                <ul className="ruled m-0! list-none! border p-0! sm:grid-cols-3">
                  {installers.map((i) => (
                    <li key={i.os} className="flex flex-col items-start gap-2 p-4" data-os={i.os}>
                      <span className="font-medium">{i.name}</span>
                      {i.file
                        ? <Button asChild size="sm"><a href={download(i.file)}><Download /><span data-w>{i.file}</span></a></Button>
                        : <span className="text-sm text-muted-foreground">{t.run.soon}</span>}
                    </li>
                  ))}
                </ul>
                <a href={RELEASES} target="_blank" rel="noopener" className="inline-flex items-center gap-1 self-start text-sm font-medium hover:underline">
                  {t.run.allReleases}<ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              </>
            )}
            {way === 'docker' && (
              <>
                <p>{t.run.docker}</p>
                <CodeBlock code={DOCKER} />
              </>
            )}
            {way === 'python' && (
              <>
                <p>{t.run.python}</p>
                <CodeBlock code={PYTHON} />
              </>
            )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
      <p className="text-sm text-muted-foreground">{t.run.after}</p>
    </div>
  )
}

/**
 * "How to run my own server", folded until asked for. Its height goes between 0 and what's in it, measured (not motion's 'auto': folded
 * again before it's all open, that one snaps to nothing for a frame, and the page jumps up with it); what's in it is taken away once
 * it's folded.
 */
export function RunServerFold() {
  const [open, setOpen] = useState(false)
  const [there, setThere] = useState(false)  // what's in it, in the page (while open, and while folding)
  const [tall, setTall] = useState(0)
  const [settled, setSettled] = useState(false)  // all open: from then on it's as tall as what's in it at once (that animates itself)
  const opened = useRef(false)  // (read while it moves: what the last drawing said)
  opened.current = open
  const steps = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null)
  const scroller = useScroller()
  // (how tall what's in it is: at once when it comes, before it's drawn, then as it changes: another way chosen, another language)
  useLayoutEffect(() => {
    if (!there || !inner.current) return
    setTall(inner.current.offsetHeight)
    const sized = new ResizeObserver(() => setTall(inner.current!.offsetHeight))
    sized.observe(inner.current)
    return () => sized.disconnect()
  }, [there])
  /** Opening: from where the page was to where its end will be, by how much of the steps shows now */
  const going = useRef<{ from: number; to: number } | null>(null)
  const follow = () => {
    const box = steps.current, page = scroller.current
    if (!opened.current || !box || !inner.current || !page) return
    const full = inner.current.offsetHeight, now = box.offsetHeight
    going.current ??= { from: page.scrollTop, to: page.scrollHeight - now + full - page.clientHeight }
    const { from, to } = going.current
    page.scrollTo({ top: Math.max(from, from + (to - from) * Math.min(1, now / full)), behavior: 'instant' })
  }
  const toggle = () => {
    going.current = null
    setSettled(false)
    if (!open) setThere(true)
    setOpen(!open)
  }
  return (
    <div className="border" id="run-server">
      <button type="button" aria-expanded={open} aria-controls="run-server-steps" onClick={toggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-medium transition-colors duration-150 hover:bg-card focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 outline-none">
        <span data-w>{t.runOwn}</span>
        <ChevronDown aria-hidden className={`size-4 text-muted-foreground transition-transform duration-200 ease-(--ease-out-soft) ${open ? 'rotate-180' : ''}`} />
      </button>
      <motion.div ref={steps} className="overflow-hidden" initial={false} style={{ height: 0, opacity: 0 }}
        animate={{ height: open ? tall : 0, opacity: open ? 1 : 0 }} transition={settled ? { duration: 0 } : transitions.base}
        // (opening: the page goes down with it, as far as it's opened, to its end once it's all open: it's at the bottom of the app list)
        onUpdate={() => follow()} onAnimationComplete={() => { going.current = null; if (opened.current) setSettled(true); else setThere(false) }}>
        {there && <div ref={inner} id="run-server-steps" inert={!open} className="prose border-t px-5 pt-4 pb-5"><RunServer /></div>}
      </motion.div>
    </div>
  )
}
