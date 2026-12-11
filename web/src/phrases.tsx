// A sentence given as its phrases (i18n.ts): on a wide screen, lines break only between them, never inside one (unless a phrase alone
// is wider than the line), and the paragraph's lines are kept about as long as each other; on a phone, it runs on as any words do
// (styles.css: .phrases). So no word is left alone on the
// last line, and nothing that reads as one ("tailscale serve", "직접 둔") is split, at any width. Given sentences (each its phrases),
// each starts a line of its own.
import { Fragment } from 'react'

export function Phrases({ of }: { of: readonly string[] | readonly (readonly string[])[] }) {
  if (Array.isArray(of[0])) return <>{(of as readonly (readonly string[])[]).map((one, i) => <span key={i} className="block"><Phrases of={one} /></span>)}</>
  return <>{(of as readonly string[]).map((p, i) => <Fragment key={i}>{i > 0 && ' '}<span className="inline-block">{p}</span></Fragment>)}</>
}
