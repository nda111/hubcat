// The hub's iframe (hubcat.ghyeok.com/hub/, hidden in every app's page), built apart from the site: @corecat/client's hub side and
// nothing else (no React, no UI, nothing from outside), as small as it can be, for it holds every user's server token.
import { defineConfig } from 'vite'
import { csp } from './csp.ts'

export default defineConfig(({ mode }) => ({
  root: 'hub',
  base: '/hub/',
  plugins: [csp('hub', mode)],
  build: {
    outDir: `../${mode === 'test' ? 'dist-test' : 'dist'}/hub`,
    emptyOutDir: true,
    modulePreload: false,
  },
}))
