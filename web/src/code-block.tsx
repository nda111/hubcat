// A command to type (in .prose): as it is, coloured (highlight.tsx), scrolled sideways if it must be (ScrollX), with a button at its top right that copies it, as
// corecat's CopyBox has it (that one's for a line of text, wrapped: an address).
import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@corecat/ui/components/button'
import { pop } from '@corecat/ui/motion'
import { ScrollX } from './scroll-x'
import { t } from './i18n'
import { highlight } from './highlight'

/** `prose`: words to hand on, not a command: no colours, its long lines wrapped */
export function CodeBlock({ code, prose }: { code: string; prose?: boolean }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])
  const Icon = copied ? Check : Copy
  return (
    <div className="code relative" data-code>
      {prose ? <pre className="w-full! pr-12! font-sans! whitespace-pre-wrap! wrap-anywhere">{code}</pre>
        : <ScrollX><pre className="pr-12!"><code>{highlight(code)}</code></pre></ScrollX>}
      <Button type="button" variant="ghost" size="icon-sm" aria-label={copied ? t.copied : t.copy} title={copied ? t.copied : t.copy}
        className={`absolute top-1.5 right-1.5 ${copied ? 'text-primary hover:text-primary' : 'text-muted-foreground'}`}
        onClick={() => void navigator.clipboard.writeText(code).then(() => setCopied(true), () => {})}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={String(copied)} variants={pop} initial="hidden" animate="shown" exit="gone"><Icon /></motion.span>
        </AnimatePresence>
      </Button>
    </div>
  )
}
