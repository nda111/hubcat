// hubcat.ghyeok.com: the app list, /connect, /connected, /account, /privacy, /docs (React, @corecat/ui). The hub's iframe (/hub/) is
// built apart, without React: vite.hub.config.ts. --mode test: the hub takes http://<app>.<anything>.localhost for the apps, and the
// test app page (test/app/) is built too, into dist-test (see test/e2e.py).
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import corecatUi from '@corecat/ui/vite'
import { defineConfig } from 'vite'
import { csp } from './csp.ts'

const PAGES = ['connect', 'connected', 'account', 'privacy', 'docs']

export default defineConfig(({ mode }) => ({
  plugins: [corecatUi(), react(), tailwindcss(), csp('page', mode)],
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
