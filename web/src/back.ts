// Where /connect and /connected may send the browser back to: one of the apps' pages, or this site's. Anything else (a link made to
// send people elsewhere after connecting): the app list. The apps' pages: at <app>.ghyeok.com, and, where this hub is a server's own
// site (its own domain: corecat-server's site.py), the apps' addresses there, as its /_corecat/site.json says (read as the page runs).
import { useSyncExternalStore } from 'react'
import { appAt, APPS, type AppName, type ExtraApps } from '@corecat/client/apps'
import { site, type SiteInfo } from '@corecat/client'

const LOCAL = import.meta.env.MODE === 'test'

/** The server's own site this hub is (null: hubcat.ghyeok.com, or not known yet) */
let own: SiteInfo | null = null
const told = new Set<() => void>()
/** Known once site.json is read (or there's none) */
export const siteRead: Promise<SiteInfo | null> = site().then((s) => {
  own = s && s.hub === location.origin ? s : null
  if (own) told.forEach((f) => f())
  return own
}, () => null)

/** The server's own site this hub is, for a component: drawn again once it's known */
export function useOwnSite(): SiteInfo | null {
  return useSyncExternalStore((f) => { told.add(f); return () => told.delete(f) }, () => own)
}

function apps(): ExtraApps {
  const more: ExtraApps = {}
  for (const [name, at] of Object.entries(own?.apps ?? {})) more[name as AppName] = [at]
  return more
}

/** Where an app opens from here: its own site's address for it, if this is a server's own site that has it; else <app>.ghyeok.com */
export const appHref = (name: AppName, site = own) => site?.apps[name] ?? APPS[name].origin
/** An app's own logo (web/public/apps), for a CSS mask */
export const appIcon = (name: string) => `url(/apps/${name}.${name === 'dbcat' || name === 'askcat' ? 'svg' : 'png'})`

export function safeBack(back: string | null): string {
  if (!back) return '/'
  try {
    const u = new URL(back, location.origin)
    if (u.origin === location.origin || appAt(u.origin, LOCAL, apps())) return u.href
  } catch { /* not an address */ }
  return '/'
}

/** The app a back address is in (its name), if any */
export function backApp(back: string): AppName | null {
  try { return appAt(new URL(back).origin, LOCAL, apps()) } catch { return null }
}

export { APPS }
