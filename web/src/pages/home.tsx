// /: who we are, the CSW Studio apps (each in its own colour and icon, with where it works), what to build your own with (hubcat,
// corecat), and this browser's connection. Sections ruled by hairlines.
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Button } from '@corecat/ui/components/button'
import { appHref, useOwnSite, appIcon } from '../back'
import { show } from '../shell'
import { t, type Listed, type Strings } from '../i18n'
import { Connection } from '../connection'
import { RunServerFold } from '../run-server'
import { useLight } from '../light'
import { Phrases } from '../phrases'

type Platform = keyof Strings['platform']
/** Where each app works: tabcat has no phone version (its extension is for a desktop Chrome); bibcat's extension isn't in the store */
const APP_LIST: { name: Listed; works: Platform[] }[] = [
  { name: 'tabcat', works: ['desktop', 'extension'] },
  { name: 'pdfcat', works: ['desktop', 'mobile', 'extension'] },
  { name: 'bibcat', works: ['desktop', 'mobile'] },
  { name: 'dbcat', works: ['desktop', 'mobile'] },
  { name: 'askcat', works: ['desktop', 'mobile'] },
]
/** Each with its own logo (one colour, drawn in the page's: web/public/<name>.svg, made by brand/make.py) */
const BUILD: ('corecat' | 'hubcat')[] = ['corecat', 'hubcat']
const PAD = 'px-5 sm:px-10'

/** A section: a large heading, what it is, what's in it */
/** `close`: what's in it starts with words of its own under the heading (Connection's), close under it as a lead is */
function Section({ id, title, lead, close, children }: { id: string; title: string; lead?: string[]; close?: boolean; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-14 sm:scroll-mt-15">
      <div className={`${PAD} pt-12 ${close ? 'pb-4' : 'pb-10'}`}>
        <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">{title}</h2>
        {lead && <p className="mt-4 max-w-3xl text-lg text-muted-foreground">{lead.map((line) => <span key={line} className="block">{line}</span>)}</p>}
      </div>
      {children}
    </section>
  )
}

const cell = 'group flex h-full flex-col gap-4 p-6 outline-none transition-colors duration-200 hover:bg-card focus-visible:bg-card sm:p-8'

function Home() {
  const own = useOwnSite()  // (a server's own site: the apps open at its addresses for them)
  const hero = useRef<HTMLElement>(null)
  useLight(hero)
  return (
    <>
      {/* (lit from above: light.ts; the shade behind it, and the shadows the logo and the words cast: styles.css) */}
      <section ref={hero} data-hero className={`relative isolate flex flex-col items-center pt-14 pb-2 text-center sm:pt-20 sm:pb-4 ${PAD}`}>
        <div aria-hidden className="hero-shade" />
        {/* (its shadow on a box around it: the logo's own mask would cut off a shadow of its own) */}
        <span data-cast="logo" className="flex"><span className="logo size-40 sm:size-60" aria-hidden /></span>
        <p data-cast="slogan" className="mt-2 text-[13px] font-medium tracking-wide text-foreground italic sm:mt-3 sm:text-sm">{t.slogan}</p>
        <h1 data-cast="title" className="mt-6 sm:mt-8 max-w-3xl text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">{t.tagline.map((line, i) => <span key={i} className="block">{line}</span>)}</h1>
        <p data-cast="intro" className="mt-5 max-w-2xl text-lg text-muted-foreground">{t.intro.map((line) => <span key={line} className="block">{line}</span>)}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild><a href="#apps"><span data-w>{t.seeApps}</span></a></Button>
          <Button size="lg" variant="outline" asChild><a href="#connection"><span data-w>{t.connectTitle}</span></a></Button>
        </div>
        <p data-cast="note" className="mt-8 flex flex-wrap justify-center gap-x-3 text-sm text-muted-foreground">
          {t.heroNote.map((x, i) => <span key={x}>{i > 0 && <span aria-hidden className="mr-3">·</span>}{x}</span>)}
        </p>
      </section>

      <Section id="apps" title={t.appsTitle}>
        <ul className="ruled sm:grid-cols-2 lg:grid-cols-3">
          {APP_LIST.map(({ name, works }) => (
            <li key={name} className={`app-${name}`}>
              {/* (the card opens the app wherever it's pressed: its Open link covers it; View on GitHub sits over that) */}
              <div data-app={name} className={`${cell} relative has-[a:focus-visible]:bg-card`}>
                <span aria-hidden data-icon className="app-icon size-16 transition-transform duration-300 ease-(--ease-out-soft) group-hover:-translate-y-1 group-hover:scale-105" style={{ '--icon': appIcon(name) } as CSSProperties} />
                <span className="text-3xl font-bold tracking-tight" style={{ color: 'var(--app)' }}>{name}</span>
                <span className="flex-1 text-muted-foreground">{t.apps[name]}</span>
                <span className="flex flex-wrap gap-1.5" aria-label={`${t.platforms}: ${works.map((w) => t.platform[w]).join(', ')}`} data-works={works.join(' ')}>
                  {works.map((w) => <span key={w} aria-hidden className="label border px-1.5 py-0.5 text-muted-foreground"><span data-w>{t.platform[w]}</span></span>)}
                </span>
                <span className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 text-sm font-medium">
                  <a href={appHref(name, own)} data-open target="_blank" rel="noopener" style={{ color: 'var(--app)' }}
                    className="inline-flex items-center gap-1 outline-none after:absolute after:inset-0 after:content-['']">
                    {t.openApp(name)}<ArrowUpRight aria-hidden className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <a href={`https://github.com/nda111/${name}`} data-source target="_blank" rel="noopener"
                    className="peer/source relative z-10 inline-flex items-center gap-1 text-muted-foreground transition-colors duration-200 hover:text-foreground fades-underline">
                    {t.viewSource}<ArrowUpRight aria-hidden className="size-3.5" />
                  </a>
                </span>
              </div>
            </li>
          ))}
          {/* (at most three to a row: a short last row filled with blank cells, so the hairlines' colour doesn't show in the gap) */}
          {Array.from({ length: (2 - (APP_LIST.length % 2)) % 2 }, (_, i) => <li key={`two-${i}`} aria-hidden className="hidden sm:block lg:hidden" />)}
          {Array.from({ length: (3 - (APP_LIST.length % 3)) % 3 }, (_, i) => <li key={`three-${i}`} aria-hidden className="hidden lg:block" />)}
        </ul>
      </Section>

      <Section id="build" title={t.buildTitle} lead={t.buildLead}>
        <ul className="ruled sm:grid-cols-2">
          {BUILD.map((name) => (
            <li key={name}>
              <a href={`https://github.com/nda111/${name}`} data-build={name} target="_blank" rel="noopener" className={cell}>
                <span aria-hidden className="mark size-16 transition-transform duration-300 ease-(--ease-out-soft) group-hover:-translate-y-1 group-hover:scale-105" style={{ '--mark': `url(/${name}.svg)` } as CSSProperties} />
                <span className="text-3xl font-bold tracking-tight">{name}</span>
                <span className="phrases flex-1 text-muted-foreground"><Phrases of={t.build[name]} /></span>
                <span className="inline-flex items-center gap-1 pt-2 text-sm font-medium">
                  {t.viewSource}<ArrowUpRight aria-hidden className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="connection" title={t.accountTitle} close>
        <div className={`pb-16 ${PAD}`}>
          <Connection title={t.accountTitle} level="h2" lead={t.connectionLead} back="/#connection" bare />
          <div className="mt-10"><RunServerFold /></div>
        </div>
      </Section>
    </>
  )
}

show('home', () => null, () => <Home />)
