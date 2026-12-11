// hubcat.ghyeok.com: the app list, /connect, /connected, /account, /privacy, /docs (React, @corecat/ui). The hub's iframe (/hub/) is
// built apart, without React: vite.hub.config.ts. --mode test: the hub takes http://<app>.<anything>.localhost for the apps, and the
// test app page (test/app/) is built too, into dist-test (see test/e2e.py).
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import corecatUi from '@corecat/ui/vite'
import { defineConfig } from 'vite'
import { csp } from './csp.ts'
import type { Plugin } from 'vite'

/**
 * The page's script holds back its first frame until it has drawn the page (shell.tsx's show(): at once), so that coming from
 * another of the site's pages, the view transition fades into the page, not into an empty one. (Vite drops the attribute the
 * pages' HTML has: put back as it's built.)
 */
const drawnFirst = (): Plugin => ({
  name: 'hubcat-drawn-first',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { path }) => path.startsWith('/test/') ? html
      : html.replace(/<script type="module" (?!blocking)/g, '<script type="module" blocking="render" '),
  },
})

const PAGES = ['connect', 'connected', 'account', 'privacy', 'docs']

export default defineConfig(({ mode }) => ({
  plugins: [corecatUi(), react(), tailwindcss(), csp('page', mode), drawnFirst()],
  server: { port: 8780, strictPort: true },
  build: {
    outDir: mode === 'test' ? 'dist-test' : 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: 'index.html',
        ...Object.fromEntries(PAGES.map((p) => [p, `${p}/index.html`])),
        ...(mode === 'test' && { 'test-app': 'test/app/index.html' }),
      },
    },
  },
}))
