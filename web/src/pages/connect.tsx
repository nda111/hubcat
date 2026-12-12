// /connect/?back=<app page>: where an app's "Connect a server" comes; connecting (connection.tsx), then back to the app.
import { show } from '../shell'
import { t } from '../i18n'
import { safeBack, useOwnSite } from '../back'
import { Connection } from '../connection'

const asked = new URLSearchParams(location.search).get('back')

function Connect() {
  useOwnSite()  // (at a server's own site, its apps' addresses are known a moment later: the way back checked again then)
  return <Connection title={t.connectTitle} level="h1" lead={t.connectLead} back={safeBack(asked)} />
}

show('connect', () => t.connectTitle, () => <Connect />)
