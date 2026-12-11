// /connect/?back=<app page>: where an app's "Connect a server" comes; connecting (connection.tsx), then back to the app.
import { show } from '../shell'
import { t } from '../i18n'
import { safeBack } from '../back'
import { Connection } from '../connection'

const back = safeBack(new URLSearchParams(location.search).get('back'))
show('connect', () => t.connectTitle, () => <Connection title={t.connectTitle} level="h1" lead={t.connectLead} back={back} />)
