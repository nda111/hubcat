// The hub's iframe: all it does. It answers only the apps' own pages (and, built --mode test, http://<app>.<anything>.localhost; and,
// where it's a server's own site, the apps there, as its /_corecat/site.json says: runHub reads it).
import { runHub } from '@corecat/client/hub'

runHub({ local: import.meta.env.MODE === 'test' })
