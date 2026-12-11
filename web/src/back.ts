// Where /connect and /connected may send the browser back to: one of the apps' pages, or this site's. Anything else (a link made to
// send people elsewhere after connecting): the app list.
import { appAt, APPS, type AppName } from '@corecat/client/apps'

const LOCAL = import.meta.env.MODE === 'test'

export function safeBack(back: string | null): string {
  if (!back) return '/'
  try {
    const u = new URL(back, location.origin)
    if (u.origin === location.origin || appAt(u.origin, LOCAL)) return u.href
  } catch { /* not an address */ }
  return '/'
}

/** The app a back address is in (its name), if any */
export function backApp(back: string): AppName | null {
  try { return appAt(new URL(back).origin, LOCAL) } catch { return null }
}

export { APPS }
