// The hub's iframe: all it does. It answers only the apps' own pages (and, built --mode test, http://<app>.<anything>.localhost).
import { runHub } from '@corecat/client/hub'

runHub({ local: import.meta.env.MODE === 'test' })
