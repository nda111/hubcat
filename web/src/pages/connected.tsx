// /connected/?code=…&state=…: back from the server's sign-in, passed through: the code for a token (kept in the hub's storage
// only), then straight back (the app list's Connection, or the app it was started from); nothing shown here but a moment's wait.
// Not connected: back to the app list's Connection all the same, what went wrong said there (connection.tsx reads it); turned
// down on the server (Cancel there): nothing to say, back where it was started from (the app, or the app list).
import { useEffect } from 'react'
import { Loading } from '@corecat/ui/components/loading'
import { ConnectError, finishConnect } from '@corecat/client/hub'
import { show } from '../shell'
import { t } from '../i18n'
import { safeBack, siteRead } from '../back'

export const PROBLEM = 'hubcat.connectProblem'

function Connected() {
  useEffect(() => {
    const search = location.search
    history.replaceState(null, '', location.pathname)  // the code: used once, not left in the address bar or history
    finishConnect(search).then(async ({ back }) => { await siteRead; location.replace(safeBack(back)) }, async (e: unknown) => {
      const reason = e instanceof ConnectError ? e.reason : 'server'
      if (reason === 'denied') {
        await siteRead
        location.replace(safeBack(e instanceof ConnectError ? e.back ?? null : null))
        return
      }
      const detail = reason === 'server' && e instanceof Error ? ` (${e.message})` : ''
      try { sessionStorage.setItem(PROBLEM, `${t.failed[reason]}${detail}`) } catch { /* not kept */ }
      location.replace('/#connection')
    })
  }, [])
  // (on its way: the circle with hubcat's logo, no words; index.html shows the same before the script has come)
  return <Loading label={t.connectingTitle} />
}

show('connect', () => t.connectingTitle, () => <Connected />)
