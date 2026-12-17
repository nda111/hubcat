// Running a server of your own (an installer, Docker or Python: install.ts; or an AI agent handed a prompt: agent.ts): on /docs/, and folded away under the app list's Connection
// section ("How to run my own server").
import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { transitions } from '@corecat/ui/motion'
import { useScroller } from '@corecat/ui/components/scroll-area'
import { lang, t } from './i18n'
import { PROMPT } from './agent'
import { download, IMAGE, INSTALLERS, PACKAGE, PORT, RELEASES, thisOs, WAYS, type Way } from './install'
import { CodeBlock } from './code-block'
import { Unfold } from './unfold'
import { Phrases } from './phrases'

// The commands, line by line (kept out of the page's markup, whose indenting would get into them)
const DOCKER = [`docker run -d --name hubcat --hostname hubcat \\`, `  --restart unless-stopped \\`, `  -p 127.0.0.1:${PORT}:${PORT} -v hubcat-data:/data \\`, `  ${IMAGE}`].join('\n')
const PYTHON = [`pip install -r ${download('requirements.txt')}`, PACKAGE].join('\n')

/** The ways to run one (installer, Docker, Python, an AI agent), one at a time; this computer's installer first (install.ts) */
export function RunServer() {
  const [way, setWay] = useState<Way>(WAYS[0]!)
  const here = thisOs()
  const installers = [...INSTALLERS].sort((a, b) => Number(!!here && b.os.includes(here)) - Number(!!here && a.os.includes(here)))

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
      <div role="tablist" aria-label={t.runOwn} className="flex flex-wrap border-b sm:gap-1">
        {WAYS.map((w) => (
          <button key={w} type="button" role="tab" id={`way-${w}`} aria-selected={way === w} aria-controls="way-pane" onClick={() => choose(w)}
            className="relative px-2 py-2 text-sm whitespace-nowrap sm:px-3 text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground aria-selected:font-medium aria-selected:text-foreground">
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
                {installers.map((i) => (
                  <div key={i.file} className="flex flex-col gap-2" data-os={i.os.join(' ')}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{i.name}</span>
                      <a href={download(i.file)} className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline">
                        <Download aria-hidden className="size-3.5 self-center" /><span data-w>{i.file}</span>
                      </a>
                    </div>
                    <CodeBlock code={i.command} />
                  </div>
                ))}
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
            {way === 'agent' && (
              <>
                <p>{t.run.agent}</p>
                <CodeBlock code={PROMPT[lang()]} prose />
              </>
            )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
      <p className="phrases text-sm text-muted-foreground"><Phrases of={t.run.after} /></p>
    </div>
  )
}

/** "How to run my own server", folded until asked for (Unfold). Opening, the page goes down with it, to its end once it's all open. */
export function RunServerFold() {
  const [open, setOpen] = useState(false)
  const scroller = useScroller()
  /** Opening: from where the page was to where its end will be, by how much of the steps shows now */
  const going = useRef<{ from: number; to: number } | null>(null)
  const follow = (now: number, full: number) => {
    const page = scroller.current
    if (!open || !page || !full) return
    going.current ??= { from: page.scrollTop, to: page.scrollHeight - now + full - page.clientHeight }
    const { from, to } = going.current
    page.scrollTo({ top: Math.max(from, from + (to - from) * Math.min(1, now / full)), behavior: 'instant' })
  }
  return (
    <div className="border" id="run-server">
      <button type="button" aria-expanded={open} aria-controls="run-server-steps" onClick={() => { going.current = null; setOpen(!open) }}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-medium transition-colors duration-150 hover:bg-card outline-none">
        <span data-w>{t.runOwn}</span>
        <ChevronDown aria-hidden className={`size-4 text-muted-foreground transition-transform duration-200 ease-(--ease-out-soft) ${open ? 'rotate-180' : ''}`} />
      </button>
      <Unfold open={open} onUpdate={follow} onSettled={() => { going.current = null }}>
        <div id="run-server-steps" inert={!open} className="prose border-t px-5 pt-4 pb-5"><RunServer /></div>
      </Unfold>
    </div>
  )
}
