// This browser's connection: what's connected (the server, who, its apps; the server's own account page, disconnecting) and connecting
// a server (its address, then its sign-in page: PKCE, @corecat/client/hub, back at /connected/). On the app list (a section under the
// apps), on /connect/ (where an app's "Connect a server" comes) and on /account/.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Unfold } from './unfold'
import { Button } from '@corecat/ui/components/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@corecat/ui/components/dialog'
import { Input } from '@corecat/ui/components/input'
import { Spinner } from '@corecat/ui/components/spinner'
import { connection, disconnect, look, serverOrigin, startConnect } from '@corecat/client/hub'

type Connected = ReturnType<typeof connection>  // (what this browser is connected to; null: nothing)
import { t } from './i18n'
import { backApp } from './back'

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
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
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
    location.href = await startConnect(server, `${location.origin}/connected/`, back)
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
          <Button type="submit" disabled={busy || !address.trim()}>{busy ? <Spinner /> : null}<span data-w>{t.connect}</span></Button>
        </div>
        <p role="status" className="min-h-5 text-sm" id="msg">
          {busy ? <span className="text-muted-foreground">{t.looking}</span> : error && <span className="text-destructive">{error}</span>}
        </p>
      </form>
      {recent().length > 0 && (
        <div className="mt-1">
          <h3 className="text-sm font-medium">{t.recent}</h3>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {recent().map((s) => (
              <li key={s}>
                <Button type="button" variant="ghost" disabled={busy} onClick={() => { setAddress(s); void go(s) }}
                  className="w-full justify-start font-normal"><span data-w>{s}</span></Button>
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
        <p>{t.localNetwork}</p>
      </div>
    </div>
  )
}

type Props = {
  /** the section's name, and whether it's the page's own heading (h1) or a section of it (h2) */
  title: string
  level: 'h1' | 'h2'
  /** said when not connected */
  lead: string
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
    <div className="grid grid-cols-[8rem_1fr] gap-3 border-b py-3 text-sm last:border-0">
      <dt className="text-muted-foreground">{k}</dt><dd className="break-all">{v}</dd>
    </div>
  )
  // Connected or not, the address and Connect stay where they are, one and the same: disconnected, what's connected fades and
  // folds away and they slide up in its place (the page coming up with them, a frame at a time: Unfold); connected, it unfolds
  // above them. (What was connected is shown as it was while it folds away.)
  const shown = useRef(c)
  if (c) shown.current = c
  const was = shown.current
  return (
    <Box bare={bare}>
      {heading}
      <Unfold open={!!c}>
        {was && (
          <>
            <dl className={`${bare ? '' : 'mt-4'} max-w-xl border bg-card px-4`} id="state">
              {row(t.server, was.server)}
              {row(t.user, was.user ? `${was.user.name || was.user.username} (${was.user.username})` : '?')}
              {row(t.appsOn, Object.keys(was.apps).sort().join(', ') || '—')}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => { location.href = `${was.server}/account` }}><span data-w>{t.serverAccount}</span></Button>
              <Button variant="outline" disabled={busy || !c} id="disconnect" className="text-destructive hover:text-destructive"
                onClick={async () => { setBusy(true); await disconnect(); setBusy(false); setDone(true); setC(null) }}><span data-w>{t.disconnect}</span></Button>
            </div>
            <h3 className="mt-8 mb-3 font-medium">{t.changeServer}</h3>
          </>
        )}
      </Unfold>
      <Unfold open={!c}>
        <p className={`${bare ? 'text-lg' : 'mt-2'} mb-6 max-w-2xl text-muted-foreground`} id="state">{done ? t.disconnected : lead}</p>
      </Unfold>
      <ConnectForm back={back} now={c} />
    </Box>
  )
}

/** On a page of its own: the section #connection; in one that is that already (the app list's): only what's in it */
const Box = ({ bare, children }: { bare?: boolean; children: ReactNode }) => bare ? <div>{children}</div> : <section id="connection">{children}</section>
