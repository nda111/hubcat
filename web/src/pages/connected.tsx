// /connected/?code=…&state=…: back from the server's sign-in; the code for a token (kept in the hub's storage only), then back to the app.
import { useEffect, useState } from 'react'
import { Spinner } from '@corecat/ui/components/spinner'
import { ConnectError, finishConnect } from '@corecat/client/hub'
import { show } from '../shell'
import { t } from '../i18n'
import { safeBack } from '../back'

type Seen = { kind: 'busy' } | { kind: 'done'; server: string; who: string; back: string } | { kind: 'failed'; why: string; detail?: string }

function Connected() {
  const [seen, setSeen] = useState<Seen>({ kind: 'busy' })
  useEffect(() => {
    const search = location.search
    history.replaceState(null, '', location.pathname)  // the code: used once, not left in the address bar or history
    finishConnect(search).then(({ back, connection: c }) => {
      const to = safeBack(back)
      setSeen({ kind: 'done', server: c.server, who: c.user?.name || c.user?.username || '?', back: to })
      setTimeout(() => location.replace(to), 900)
    }, (e: unknown) => {
      const reason = e instanceof ConnectError ? e.reason : 'server'
      // (turned down on the server by the person connecting (Cancel there): nothing went wrong, so nothing to say: back to the start)
      if (reason === 'denied') return location.replace('/')
      setSeen({ kind: 'failed', why: t.failed[reason], detail: reason === 'server' && e instanceof Error ? e.message : undefined })
    })
  }, [])

  return (
    <section className="max-w-xl" id="connected" data-state={seen.kind}>
      {seen.kind === 'busy' && <h1 className="flex items-center gap-3 text-2xl font-semibold"><Spinner /> {t.connectingTitle}</h1>}
      {seen.kind === 'done' && (
        <>
          <h1 className="text-2xl font-semibold tracking-tight">{t.connectedTitle}</h1>
          <p className="mt-2">{t.connectedTo(seen.server, seen.who)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.goingBack} <a className="underline" href={seen.back}>{seen.back}</a></p>
        </>
      )}
      {seen.kind === 'failed' && (
        <>
          <h1 className="text-2xl font-semibold tracking-tight">{t.failedTitle}</h1>
          <p className="mt-2">{seen.why}</p>
          {seen.detail && <p className="mt-1 text-sm text-muted-foreground">{seen.detail}</p>}
          <p className="mt-4"><a className="text-sm font-medium underline" href="/connect/">{t.tryAgain}</a></p>
        </>
      )}
    </section>
  )
}

show('connect', () => t.connectingTitle, () => <Connected />)
