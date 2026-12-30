// This browser's connection: what's connected (the server, who, its apps; the server's own account page, disconnecting) and connecting
// a server (its address, then its sign-in page: PKCE, @corecat/client/hub, back at /connected/). On the app list (a section under the
// apps), on /connect/ (where an app's "Connect a server" comes) and on /account/.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Unfold } from './unfold'
import { Server } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { transitions } from '@corecat/ui/motion'

/** A line under the address that comes and goes: fading in, rising a little; out, quicker */
const said = { initial: { opacity: 0, y: 3 }, animate: { opacity: 1, y: 0, transition: transitions.base }, exit: { opacity: 0, transition: transitions.fast } }
import { Button } from '@corecat/ui/components/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@corecat/ui/components/dialog'
import { Input } from '@corecat/ui/components/input'
import { Spinner } from '@corecat/ui/components/spinner'
import { connection, disconnect, look, serverOrigin, startConnect } from '@corecat/client/hub'
import { APPS } from '@corecat/client/apps'

type Connected = ReturnType<typeof connection>  // (what this browser is connected to; null: nothing)
import { lang, t } from './i18n'
import { appIcon, backApp, useOwnSite } from './back'
import { Phrases } from './phrases'
import { ScrollX } from './scroll-x'

/** The room the Connect button's spinner turns in: the spinner (size-7) and the gap before it */
const SPIN = 36

/** The connection table's first column (the labels): 8rem where there's room, narrower as the values need it, down to the widest
 *  label on one line (or, past 40% of the row, to the labels' longest word: they wrap then). What still doesn't fit of a value scrolls sideways (ScrollX). One width for all the rows (a subgrid) */
const LABELS = 128
function useLabelColumn(was: unknown) {
  const table = useRef<HTMLDListElement>(null)
  useEffect(() => {
    const dl = table.current
    if (!dl) return
    const fit = () => {
      const labels = [...dl.querySelectorAll('dt')], values = [...dl.querySelectorAll<HTMLElement>('[data-value]')]
      if (!labels.length) return
      const width = (e: HTMLElement, as: string) => { e.style.width = as; const w = e.offsetWidth; e.style.width = ''; return w }
      const widest = Math.max(...labels.map((e) => width(e, 'max-content'))), word = Math.max(...labels.map((e) => width(e, 'min-content')))
      const value = Math.max(...values.map((e) => e.offsetWidth))
      const style = getComputedStyle(dl), room = dl.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      const gap = parseFloat(getComputedStyle(labels[0]!.parentElement!).columnGap) || 0
      // (the labels on one line, unless that's more than 40% of the row: only then do they wrap, down to their longest word)
      const column = Math.max(word, Math.min(widest, room * 0.4), Math.min(Math.max(LABELS, widest), room - gap - value))
      dl.style.gridTemplateColumns = `${Math.ceil(column)}px minmax(0, 1fr)`
    }
    const sized = new ResizeObserver(fit)
    sized.observe(dl)
    fit()
    return () => sized.disconnect()
  }, [was])
  return table
}

const RECENT = 'hubcat.recent'
const recent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT) ?? '[]') } catch { return [] } }
const remember = (server: string) => {
  try { localStorage.setItem(RECENT, JSON.stringify([server, ...recent().filter((s) => s !== server)].slice(0, 5))) } catch { /* not kept */ }
}

/**
 * The server's address and Connect; the servers connected lately; where it comes back to. `back`: checked already (back.ts). `now`: what
 * this browser is connected to: another server in its place is asked about first, for that one is let go in every app here.
 */
function ConnectForm({ back, now }: { back: string; now: Connected }) {
  const app = backApp(back)
  const [address, setAddress] = useState('')
  // (at a server's own site, not connected yet: that server is the one meant, so its address is filled in (it can still be changed);
  // site.json is read a moment after the page draws, so filled in then, if nothing was typed meanwhile)
  const own = useOwnSite()
  useEffect(() => { if (own?.server && !now) setAddress((a) => a || own.server!) }, [own?.server, now])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(() => {
    // (back from /connected/ not connected: why, said once)
    try { const p = sessionStorage.getItem('hubcat.connectProblem'); sessionStorage.removeItem('hubcat.connectProblem'); return p } catch { return null }
  })
  const [replacing, setReplacing] = useState<string | null>(null)  // (another server, waiting for a yes)
  // (come back to by Back from the server's sign-in: the browser shows the page as it was left, still "looking": not any more)
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) { setBusy(false); setError(null) } }
    addEventListener('pageshow', back)
    return () => removeEventListener('pageshow', back)
  }, [])

  async function go(typed: string) {
    setError(null)
    let server: string
    try { server = serverOrigin(typed) } catch (e) {
      setError(String(e).includes('https') ? t.httpsOnly : t.badAddress)
      return
    }
    setBusy(true)
    if (!(await look(server))) { setBusy(false); setError(t.nobody); return }
    if (now && now.server !== server) { setBusy(false); setReplacing(server); return }
    await connect(server)
  }
  async function connect(server: string) {
    setBusy(true)
    remember(server)
    // (and in the site's language now, for the server's sign-in to be in it too)
    const to = new URL(await startConnect(server, `${location.origin}/connected/`, back))
    to.searchParams.set('lang', lang())
    // (going: corecat covers the page with the loading circle by itself (lib/pages), until the server's page has drawn; looking the
    // address up before, the button's spinner only)
    location.href = to.href
  }
  const who = now?.user?.name || now?.user?.username || '?'

  return (
    <div className="max-w-xl">
      <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); void go(address) }}>
        <label htmlFor="server" className="text-sm font-medium">{t.address}</label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Input id="server" value={address} onChange={(e) => setAddress(e.target.value)} aria-describedby="server-hint"
              autoComplete="url" inputMode="url" spellCheck={false} aria-invalid={!!error} disabled={busy} />
            {/* (the placeholder, as text of its own: in another language it fades on its own while the field only changes shape) */}
            <span id="server-hint" data-w aria-hidden={!!address} hidden={!!address}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 truncate text-sm text-muted-foreground">{t.addressHint}</span>
          </div>
          {/* (pressed: the button widens to the right, the spinner turning in the new room after the word, and the line under
              says what it's doing, fading in. The room is kept free at the row's end (the spinner and its gap wide), the button
              growing into it as it shrinks: the field keeps its width, the button's left edge stays) */}
          <div className="flex">
            <Button type="submit" disabled={busy || !address.trim()} className="gap-0">
              <span data-w>{t.connect}</span>
              <AnimatePresence initial={false}>
                {busy && <motion.span key="spin" className="inline-flex justify-end overflow-hidden" initial={{ width: 0, opacity: 0 }} animate={{ width: SPIN, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={transitions.base}><Spinner /></motion.span>}
              </AnimatePresence>
            </Button>
            <motion.span aria-hidden className="shrink-0" initial={false} animate={{ width: busy ? 0 : SPIN }} transition={transitions.base} />
          </div>
        </div>
        <p role="status" className="min-h-5 text-sm" id="msg">
          <AnimatePresence mode="wait" initial={false}>
            {busy ? <motion.span key="looking" className="text-muted-foreground" {...said}>{t.looking}</motion.span>
              : error ? <motion.span key={error} className="text-destructive" {...said}>{error}</motion.span> : null}
          </AnimatePresence>
        </p>
      </form>
      {recent().filter((s) => s !== now?.server).length > 0 && (
        <div className="mt-1">
          <h3 className="text-sm font-medium">{t.recent}</h3>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {recent().filter((s) => s !== now?.server).map((s) => (
              <li key={s}>
                <Button type="button" variant="ghost" disabled={busy} onClick={() => { setAddress(s); void go(s) }}
                  className="w-full justify-start font-normal"><Server aria-hidden className="text-muted-foreground" />{/* (its box cut to the letters, cap to baseline: the icon in line with what shows) */}<span data-w className="[text-box:trim-both_cap_alphabetic]">{s}</span></Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Dialog open={!!replacing} onOpenChange={(open) => { if (!open) setReplacing(null) }}>
        <DialogContent showCloseButton={false} className="sm:max-w-md" id="replace">
          <DialogHeader>
            <DialogTitle>{t.replaceTitle}</DialogTitle>
            <DialogDescription>{now && replacing ? t.replaceText(now.server, who, replacing) : ''}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplacing(null)}>{t.cancel}</Button>
            <Button autoFocus onClick={() => { const to = replacing!; setReplacing(null); void connect(to) }}>{t.replaceGo}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="mt-4 flex flex-col gap-1.5 text-sm text-muted-foreground">
        {app && <p>{t.backTo(app)}</p>}
        <p className="phrases"><Phrases of={t.localNetwork} /></p>
      </div>
    </div>
  )
}

/** The apps the server has, each with its logo in its colour, as the server's own settings show them: three to a row (two on a phone),
 *  in the app list's order, then any the hub doesn't know, by name, with their first letter */
function ServerApps({ names }: { names: string[] }) {
  const known = Object.keys(APPS), at = (n: string) => (known.includes(n) ? known.indexOf(n) : known.length)
  if (!names.length) return <span className="inline-block pt-2">—</span>
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-server-apps>
      {[...names].sort((a, b) => at(a) - at(b) || a.localeCompare(b)).map((name) => (
        <li key={name} data-server-app={name} className={`app-${name} flex min-w-0 items-center gap-2 border px-2.5 py-2`}>
          {known.includes(name)
            ? <span aria-hidden className="app-icon size-5 shrink-0" style={{ '--icon': appIcon(name) } as CSSProperties} />
            : <span aria-hidden className="grid size-5 shrink-0 place-items-center bg-muted text-xs font-semibold">{name.slice(0, 1).toUpperCase()}</span>}
          <span className="truncate font-medium" title={name}>{name}</span>
        </li>
      ))}
    </ul>
  )
}

type Props = {
  /** the section's name, and whether it's the page's own heading (h1) or a section of it (h2) */
  title: string
  level: 'h1' | 'h2'
  /** said when not connected */
  lead: readonly string[] | readonly (readonly string[])[]
  /** where to come back to once connected */
  back: string
  /** in a section that has its heading already: none here */
  bare?: boolean
}

export function Connection({ title, level, lead, back, bare }: Props) {
  const [c, setC] = useState(connection())
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  // (connected or let go in another tab: the hub's storage changed; or the page come back to as it was left (Back), meanwhile
  // connected elsewhere: read again)
  useEffect(() => {
    const seen = (e: StorageEvent) => { if (e.key === null || e.key.startsWith('corecat.hub.')) setC(connection()) }
    const back = (e: PageTransitionEvent) => { if (e.persisted) { setC(connection()); setDone(false) } }
    addEventListener('storage', seen)
    addEventListener('pageshow', back)
    return () => { removeEventListener('storage', seen); removeEventListener('pageshow', back) }
  }, [])
  const H = level
  const heading: ReactNode = bare ? null : <H className={level === 'h1' ? 'text-2xl font-semibold tracking-tight' : 'text-xl font-semibold tracking-tight'}>{title}</H>

  const row = (k: string, v: ReactNode) => (
    <div className="col-span-2 grid grid-cols-subgrid gap-x-3 border-b py-3 text-sm last:border-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="min-w-0"><ScrollX><span data-value className="inline-block whitespace-nowrap pb-1">{v}</span></ScrollX></dd>
    </div>
  )
  // Connected or not, the address and Connect stay where they are, one and the same: disconnected, what's connected fades and
  // folds away and they slide up in its place (the page coming up with them, a frame at a time: Unfold); connected, it unfolds
  // above them. (What was connected is shown as it was while it folds away.)
  const shown = useRef(c)
  if (c) shown.current = c
  const was = shown.current
  const table = useLabelColumn(was)
  return (
    <Box bare={bare}>
      {heading}
      <Unfold open={!!c}>
        {was && (
          <>
            <dl ref={table} className={`${bare ? 'mt-2' : 'mt-4'} grid max-w-xl grid-cols-[8rem_minmax(0,1fr)] border bg-card px-4`} id="state">
              {row(t.server, was.server)}
              {row(t.user, was.user ? `${was.user.name || was.user.username} (${was.user.username})` : '?')}
              <div className="col-span-2 grid grid-cols-subgrid gap-x-3 py-3 text-sm">
                <dt className="pt-2 text-muted-foreground">{t.appsOn}</dt>
                <dd className="min-w-0"><ServerApps names={Object.keys(was.apps)} /></dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => { location.href = `${was.server}/account` }}><span data-w>{t.serverAccount}</span></Button>
              <Button variant="outline" disabled={busy || !c} id="disconnect" className="text-destructive hover:text-destructive"
                // (folded away at once: the server told after, while it goes; let go here already, before anything's awaited)
                onClick={async () => { setBusy(true); const told = disconnect(); setDone(true); setC(null); await told; setBusy(false) }}><span data-w>{t.disconnect}</span></Button>
            </div>
            <h3 className="mt-10 mb-4 text-lg font-semibold tracking-tight">{t.changeServer}</h3>
          </>
        )}
      </Unfold>
      <Unfold open={!c}>
        <p className={`phrases ${bare ? 'text-lg' : 'mt-2'} mb-8 max-w-2xl text-muted-foreground`} id="state">{done ? t.disconnected : <Phrases of={lead} />}</p>
      </Unfold>
      <ConnectForm back={back} now={c} />
    </Box>
  )
}

/** On a page of its own: the section #connection; in one that is that already (the app list's): only what's in it */
const Box = ({ bare, children }: { bare?: boolean; children: ReactNode }) => bare ? <div>{children}</div> : <section id="connection">{children}</section>
