// This browser's connection: what's connected (the server, who, its apps; the server's own account page, disconnecting) and connecting
// a server (its address, then its sign-in page: PKCE, @corecat/client/hub, back at /connected/). On the app list (a section under the
// apps), on /connect/ (where an app's "Connect a server" comes) and on /account/.
import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@corecat/ui/components/button'
import { Input } from '@corecat/ui/components/input'
import { Spinner } from '@corecat/ui/components/spinner'
import { connection, disconnect, look, serverOrigin, startConnect } from '@corecat/client/hub'
import { t } from './i18n'
import { backApp } from './back'

const RECENT = 'hubcat.recent'
const recent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT) ?? '[]') } catch { return [] } }
const remember = (server: string) => {
  try { localStorage.setItem(RECENT, JSON.stringify([server, ...recent().filter((s) => s !== server)].slice(0, 5))) } catch { /* not kept */ }
}

/** The server's address and Connect; the servers connected lately; where it comes back to. `back`: checked already (back.ts). */
function ConnectForm({ back }: { back: string }) {
  const app = backApp(back)
  const [address, setAddress] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function go(typed: string) {
    setError(null)
    let server: string
    try { server = serverOrigin(typed) } catch (e) {
      setError(String(e).includes('https') ? t.httpsOnly : t.badAddress)
      return
    }
    setBusy(true)
    if (!(await look(server))) { setBusy(false); setError(t.nobody); return }
    remember(server)
    location.href = await startConnect(server, `${location.origin}/connected/`, back)
  }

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
  // (connected or let go in another tab: the hub's storage changed)
  useEffect(() => {
    const seen = (e: StorageEvent) => { if (e.key === null || e.key.startsWith('corecat.hub.')) setC(connection()) }
    addEventListener('storage', seen)
    return () => removeEventListener('storage', seen)
  }, [])
  const H = level
  const heading: ReactNode = bare ? null : <H className={level === 'h1' ? 'text-2xl font-semibold tracking-tight' : 'text-xl font-semibold tracking-tight'}>{title}</H>

  if (!c) return (
    <Box bare={bare}>
      {heading}
      <p className={`${bare ? 'text-lg' : 'mt-2'} max-w-2xl text-muted-foreground`} id="state">{done ? t.disconnected : lead}</p>
      <div className="mt-6"><ConnectForm back={back} /></div>
    </Box>
  )

  const row = (k: string, v: ReactNode) => (
    <div className="grid grid-cols-[8rem_1fr] gap-3 border-b py-3 text-sm last:border-0">
      <dt className="text-muted-foreground">{k}</dt><dd className="break-all">{v}</dd>
    </div>
  )
  return (
    <Box bare={bare}>
      {heading}
      <dl className={`${bare ? '' : 'mt-4'} max-w-xl border bg-card px-4`} id="state">
        {row(t.server, c.server)}
        {row(t.user, c.user ? `${c.user.name || c.user.username} (${c.user.username})` : '?')}
        {row(t.appsOn, Object.keys(c.apps).sort().join(', ') || '—')}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => { location.href = `${c.server}/account` }}><span data-w>{t.serverAccount}</span></Button>
        <Button variant="outline" disabled={busy} id="disconnect" className="text-destructive hover:text-destructive"
          onClick={async () => { setBusy(true); await disconnect(); setBusy(false); setDone(true); setC(null) }}><span data-w>{t.disconnect}</span></Button>
      </div>
      <h3 className="mt-8 mb-3 font-medium">{t.changeServer}</h3>
      <ConnectForm back={back} />
    </Box>
  )
}

/** On a page of its own: the section #connection; in one that is that already (the app list's): only what's in it */
const Box = ({ bare, children }: { bare?: boolean; children: ReactNode }) => bare ? <div>{children}</div> : <section id="connection">{children}</section>
