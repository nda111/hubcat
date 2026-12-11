// The Content-Security-Policy of the site's pages, put in each page as a <meta> when built (GitHub Pages sets no headers; the dev
// server's own inline scripts would break under it, so not then). A <meta> can't say frame-ancestors: the hub's iframe answers only
// the apps' origins (runHub), and the other pages refuse to be shown in a frame (src/shell.tsx).
import type { Plugin } from 'vite'

/** The servers a page may reach: any https one (a user's server), or one on this computer */
const SERVERS = "https: wss: http://localhost:* ws://localhost:* http://127.0.0.1:* ws://127.0.0.1:*"
/** Trying things out (--mode test): the test server, and the test site at *.localhost */
const TEST = ' http://*.localhost:* ws://*.localhost:*'

export function csp(kind: 'page' | 'hub', mode: string): Plugin {
  const servers = SERVERS + (mode === 'test' ? TEST : '')
  const policy = kind === 'hub'
    ? `default-src 'none'; script-src 'self'; connect-src ${servers}; base-uri 'none'; form-action 'none'`
    : `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ${servers}; ` +
      `object-src 'none'; base-uri 'self'; form-action 'self'`
  return {
    name: 'hubcat-csp',
    apply: 'build',
    // (not the test app page: it stands in for an app, which has its own)
    transformIndexHtml: (html, { path }) => path.startsWith('/test/') ? html
      : html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`),
  }
}
