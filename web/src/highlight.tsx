// The commands' colours (CodeBlock): a few lines of a shell or PowerShell, so a small tokenizer of our own rather than a
// highlighting library. What it tells apart: the command (a line's first word, or after a pipe), flags, quoted strings,
// addresses, the pipe and a line's continuation, and comments. The rest is plain. Colours: styles.css (.tok-*).
import type { ReactNode } from 'react'

type Kind = 'cmd' | 'flag' | 'str' | 'url' | 'op' | 'com'
// (in order: a comment to the line's end, a quoted string, a pipe, a continuation at the line's end, a word, spaces)
const TOKEN = /(#.*$)|("[^"]*"?|'[^']*'?)|(\|)|(\\$)|([^\s|"']+)|(\s+)/gy

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = []
  let key = 0
  const put = (text: string, kind?: Kind) => out.push(kind ? <span key={key++} className={`tok-${kind}`}>{text}</span> : text)
  let command = true // (the next word is a command: a line's start, unless the line before went on with \, or after a pipe)
  code.split('\n').forEach((line, i) => {
    if (i) put('\n')
    TOKEN.lastIndex = 0
    let m: RegExpExecArray | null
    let wentOn = false
    while ((m = TOKEN.exec(line))) {
      const [all, com, str, pipe, cont, word] = m
      if (com !== undefined) put(all, 'com')
      else if (str !== undefined) { put(all, 'str'); command = false }
      else if (pipe !== undefined) { put(all, 'op'); command = true }
      else if (cont !== undefined) { put(all, 'op'); wentOn = true }
      else if (word !== undefined) {
        put(all, command ? 'cmd' : /^https?:\/\//.test(word) ? 'url' : /^--?[A-Za-z]/.test(word) ? 'flag' : undefined)
        command = false
      } else put(all)
    }
    command = !wentOn
  })
  return out
}
