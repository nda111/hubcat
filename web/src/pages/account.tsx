// /account/: this browser's connection, on a page of its own (the apps and the server's pages may link here).
import { show } from '../shell'
import { t } from '../i18n'
import { Connection } from '../connection'

show('account', () => t.accountTitle, () => <Connection title={t.accountTitle} level="h1" lead={t.connectionLead} back="/account/" />)
