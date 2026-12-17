// Every page of the site but the hub's iframe: the header (logo, pages, language), the page, the footer. Drawn anew when the language
// changes (what was there fading into the new: i18n.ts).
import './styles.css'
import { StrictMode, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Button } from '@corecat/ui/components/button'
import { ScrollArea, useScroller } from '@corecat/ui/components/scroll-area'
import { ChoiceMenu } from '@corecat/ui/components/choice-menu'
import { setApp } from '@corecat/ui/lib/app'
import { LANGS, lang, setLang, t, useLang, type LangChoice } from './i18n'
import { LanguageIcon } from './icons'
import { Bulb, NEWS_WORDS, NewsDialog, useNews } from '@corecat/ui/components/whats-new'
import { NEWS, RELEASES } from './news'

const SOURCE = 'https://github.com/nda111/hubcat'
const LICENSE = `${SOURCE}/blob/main/LICENSE`
type Here = 'home' | 'docs' | 'privacy' | 'account' | 'connect'

/**
 * The header: stuck to the top (and stays there when the page is pulled past its end: data-stays, for scroll-feel), the page's
 * width end to end; a shadow under it once the page is scrolled down from its top. `lit` (the home page): at the very top it's
 * see-through, with no line under it, the hero's shade showing behind it (styles.css); scrolled, it eases back to its own.
 * The same from page to page, it stays put while the rest fades into the next page (styles.css: @view-transition).
 */
function Header({ lit, onHeight, children }: { lit?: boolean; onHeight: (px: number) => void; children: ReactNode }) {
  const scroller = useScroller()
  const [down, setDown] = useState(false)
  const box = useRef<HTMLElement>(null)
  // (how tall it is, for the scrollbar to stay below it)
  useLayoutEffect(() => {
    const sized = new ResizeObserver(() => onHeight(box.current!.offsetHeight))
    sized.observe(box.current!)
    return () => sized.disconnect()
  }, [onHeight])
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const seen = () => setDown(el.scrollTop > 0)
    seen()
    el.addEventListener('scroll', seen, { passive: true })
    return () => el.removeEventListener('scroll', seen)
  }, [scroller])
  return (
    <header ref={box} data-stays data-down={down || undefined} data-lit={lit || undefined}
      className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md transition-shadow duration-200 data-down:shadow-[0_4px_16px_-6px_rgb(0_0_0/0.18)] dark:data-down:shadow-[0_4px_16px_-6px_rgb(0_0_0/0.6)]">
      {children}
    </header>
  )
}

/**
 * Where the page was scrolled to, kept as the browser keeps it for a page that scrolls itself: loaded again (reload, back, forward), it's
 * there again; come to by a link, it starts at the top, or at the part its address names (#connection), the name then taken off the
 * address; a link to a part of it scrolls there without putting it in the address. (It scrolls in a box here, which the browser neither
 * keeps nor scrolls to a part of.)
 */
function KeepsPlace() {
  const scroller = useScroller()
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const key = `hubcat.scroll:${location.pathname}`
    const how = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type
    const kept = Number(sessionStorage.getItem(key))
    // (once it's drawn: what's in it is as tall as it'll be)
    if ((how === 'reload' || how === 'back_forward') && kept > 0) requestAnimationFrame(() => el.scrollTo({ top: kept, behavior: 'instant' }))
    // (come to a part of it, /#connection say, as /connected/ sends back to: there, as the browser would do in a page scrolling itself;
    // the part's name then taken off the address, which stays the page's own)
    else if (location.hash.length > 1) {
      const id = decodeURIComponent(location.hash.slice(1))
      history.replaceState(history.state, '', location.pathname + location.search)
      const to = () => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
      requestAnimationFrame(to)
      void document.fonts.ready.then(() => requestAnimationFrame(to))  // (and again once the fonts are in: what's above may be taller)
    }
    // (a link to a part of this page, "See the apps" say: scrolled there, the address left as it is)
    const part = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]')
      const there = a && document.getElementById(decodeURIComponent(a.getAttribute('href')!.slice(1)))
      if (!there) return
      e.preventDefault()
      there.scrollIntoView({ block: 'start' })
    }
    document.addEventListener('click', part)
    let later = 0
    const keep = () => { try { sessionStorage.setItem(key, String(Math.round(el.scrollTop))) } catch { /* not kept */ } }
    const scrolled = () => { clearTimeout(later); later = window.setTimeout(keep, 150) }
    el.addEventListener('scroll', scrolled, { passive: true })
    addEventListener('pagehide', keep)
    return () => { clearTimeout(later); el.removeEventListener('scroll', scrolled); removeEventListener('pagehide', keep); document.removeEventListener('click', part) }
  }, [scroller])
  return null
}

function Shell({ here, title, tab, page }: { here: Here; title: () => string | null; tab?: () => string; page: () => ReactNode }) {
  const choice = useLang()
  const named = title()
  const tabTitle = tab ? tab() : named ? `${named} · ${t.brand}` : t.brand
  useEffect(() => { document.title = tabTitle }, [tabTitle])
  // (the keys scroll the page from the start, as the browser's own would)
  useEffect(() => { document.querySelector<HTMLElement>('[data-scroller]')?.focus({ preventScroll: true }) }, [])
  const nav: [Here, string, string][] = [['docs', '/docs/', t.nav.docs], ['privacy', '/privacy/', t.nav.privacy]]
  const footLink = 'fades-underline transition-colors duration-200 hover:text-foreground'
  const frame = 'mx-auto w-full max-w-6xl'
  // (What's new: a bulb beside the language, lit until its news is opened once; never opening by itself)
  const news = useNews(NEWS)
  const [newsOpen, setNewsOpen] = useState(false)
  /** the header's height: the scrollbar runs below it, not over it */
  const [under, setUnder] = useState(0)
  // (the language menu, opened by a click: closed, its button keeps no focus; by the keyboard, it gets it back)
  const [byPointer, setByPointer] = useState(false)
  return (
    // (the whole page scrolls in a ScrollArea, as the other apps' pages do: with give at its ends, and their slim scrollbar)
    <ScrollArea className="h-dvh" label={t.brand} under={under}>
    <div className="flex flex-1 flex-col" style={{ '--head': `${under}px` } as React.CSSProperties}>
      <KeepsPlace />
      <Header lit={here === 'home'} onHeight={setUnder}>
        <div className="flex h-14 items-center gap-2 px-5 whitespace-nowrap sm:h-15 sm:px-8">
          <a href="/" className="flex min-w-0 items-center gap-2.5 text-foreground">
            <span className="logo size-9 shrink-0 sm:size-10" aria-hidden />
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="truncate text-lg font-bold tracking-tight sm:text-xl">{t.brand}</span>
              <span className="hidden text-sm text-muted-foreground/80 sm:inline">CSW Studio</span>
            </span>
          </a>
          {/* (its three are reached by Tab, but take no focus from a click: none left on them after, nor on the language once its menu,
              opened so, is closed) */}
          <nav className="ml-auto flex shrink-0 items-center gap-0.5">
            {nav.map(([k, href, label]) => (
              <Button key={k} asChild variant="ghost" size="sm"
                className="hidden px-2.5 font-normal text-muted-foreground aria-[current=page]:text-foreground sm:inline-flex">
                <a href={href} aria-current={here === k ? 'page' : undefined} onMouseDown={(e) => e.preventDefault()}><span data-w>{label}</span></a>
              </Button>
            ))}
            <Button variant="ghost" size="sm" className="gap-1.5 px-2 font-normal text-muted-foreground sm:px-2.5" data-news-lit={news.lit || undefined}
              aria-label={NEWS_WORDS[lang()].row} title={NEWS_WORDS[lang()].row} onClick={() => { setNewsOpen(true); news.seen() }} onMouseDown={(e) => e.preventDefault()}>
              <Bulb lit={news.lit} />
              <span data-w className="hidden lg:inline">{NEWS_WORDS[lang()].row}</span>
            </Button>
            <ChoiceMenu fit side="bottom" returnFocus={!byPointer} label={t.language} value={choice}
              options={[{ value: 'auto', label: t.languageAuto }, ...LANGS] as { value: LangChoice; label: string }[]} onChange={setLang}>
              <Button variant="ghost" size="sm" className="gap-1.5 px-2 font-normal text-muted-foreground sm:px-2.5" aria-label={t.language}
                onPointerDown={() => setByPointer(true)} onKeyDown={() => setByPointer(false)} onMouseDown={(e) => e.preventDefault()}>
                <LanguageIcon className="size-4" on={lang() === 'ko' ? 'ga' : 'a'} />
                <span data-w className="hidden sm:inline">{LANGS.find((l) => l.value === lang())?.label}</span>
              </Button>
            </ChoiceMenu>
          </nav>
        </div>
      </Header>
      <NewsDialog open={newsOpen} onOpenChange={setNewsOpen} lang={lang()} news={NEWS} releases={RELEASES} />
      <main className={`${frame} flex-1`}>
        {here === 'home' ? page() : (
          <div className="px-5 py-10 sm:px-10">{page()}</div>
        )}
      </main>
      <footer className="border-t">
        <div className={`${frame} flex flex-wrap justify-center gap-x-1.5 gap-y-1 px-5 py-6 text-center text-xs text-muted-foreground/80`}>
          <span>© 2026 Yu Geunhyeok</span><span className="hidden sm:inline">·</span>
          {/* (on a phone, the links on a line of their own) */}
          <span aria-hidden className="basis-full sm:hidden" />
          <a href="/docs/" className={footLink}>{t.nav.docs}</a>·
          <a href="/privacy/" className={footLink}>{t.nav.privacy}</a>·
          <a href={SOURCE} className={footLink}>{t.nav.source}</a>·
          <a href={LICENSE} className={footLink}>AGPL-3.0</a>
        </div>
      </footer>
    </div>
    </ScrollArea>
  )
}

/**
 * Show a page: `page` draws it (again, in another language), `title` names it (null: the app list); the tab says that and the site's
 * name, or `tab` (the privacy page's, as the apps have it: "pdfcat Privacy Statement"). Not inside another site's frame
 * (a <meta> CSP can't say frame-ancestors): then nothing is shown.
 */
export function show(here: Here, title: () => string | null, page: () => ReactNode, tab?: () => string) {
  if (window.top !== window.self) return
  setApp('hubcat')
  const root = createRoot(document.getElementById('root')!)
  // (drawn at once, before the browser shows the page (its script blocks that: blocking="render"): come from another of the site's
  // pages, the first frame is the page, for that page to fade into, not an empty one)
  flushSync(() => root.render(<StrictMode><Shell here={here} title={title} tab={tab} page={page} /></StrictMode>))
}
