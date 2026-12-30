"""The site (hubcat.ghyeok.com) in Chromium, against a corecat server: the pages, both languages, connecting from an app page through
/connect and the server's sign-in back to the app, a back address that isn't an app's, wrong addresses, /account and disconnecting,
a /connected that isn't this browser's; and screenshots of each page, light and dark (to .claude/shots/, outside git).

The test build (npm run build:test: dist-test) is served from one port at several *.csw.localhost names, each its own origin and all
one site, as *.ghyeok.com are: hub.* is the site, pdfcat.* the app stand-in (test/app/). Storage partitioning on, as in a real Chrome.

Run from hubcat/: npm run test:web   (the server from corecat's server/ uv environment, beside this repository)"""
import json, os, pathlib, struct, subprocess, sys, tempfile, time, urllib.request, zlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
HUBCAT = HERE.parents[1]
CORECAT = HUBCAT.parent / 'corecat'
STATIC, SERVER = 8786, 8787
SITE = 'csw.localhost'
HUB = f'http://hub.{SITE}:{STATIC}'
APP = f'http://pdfcat.{SITE}:{STATIC}/test/app/'
SRV = f'http://127.0.0.1:{SERVER}'
CHROME = pathlib.Path.home() / '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
# (more of Chrome's flags, if this computer needs them: HUBCAT_CHROME_ARGS=--use-gl=disabled when its GPU driver is broken, and no
# frame is ever drawn)
EXTRA = os.environ.get('HUBCAT_CHROME_ARGS', '').split()
SHOTS = HUBCAT / '.claude/shots'
failed = []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg, flush=True)
    if not cond:
        failed.append(msg)


def until(fn, wait=10.0, every=.2):
    end = time.time() + wait
    while time.time() < end:
        try:
            got = fn()
            if got:
                return got
        except Exception:
            pass
        time.sleep(every)
    return fn()


DATA = tempfile.mkdtemp()
# (hubcat's server as hubcat-server makes it (its name, logo, settings: hubcat_server/cli.py), with corecat's test apps for plugins:
# the real apps' come in step 8)
SERVE = f"""
import sys; sys.path.insert(0, {str(CORECAT / 'server' / 'tests')!r})
from plugins import tabcat_like, bibcat_like
from corecat import App, config as C
from corecat.server import create_app
from hubcat_server import cli
import uvicorn
pdfcat = App(name='pdfcat', version='2.0.0.dev0', caps=['open'])
cli.product()
uvicorn.run(create_app(C.load({DATA!r}, port={SERVER}, hub_origins='{HUB}', name=cli.NAME, defaults=cli.defaults()), apps=[tabcat_like.app, bibcat_like.app, pdfcat]), port={SERVER}, log_level='warning')
"""


def launch(p):
    """Chromium with ThirdPartyStoragePartitioning and the back-forward cache as a real Chrome has them (Playwright turns them off)."""
    probe = p.chromium.launch(executable_path=str(CHROME), args=EXTRA)
    page = probe.new_page(); page.goto('chrome://version')
    flag = next(a for a in page.locator('#command_line').text_content().split() if a.startswith('--disable-features='))
    probe.close()
    kept = [f for f in flag.split('=', 1)[1].split(',') if f != 'ThirdPartyStoragePartitioning']
    # (and the back-forward cache on, as in a real Chrome: Playwright turns that off too, --disable-back-forward-cache)
    return p.chromium.launch(executable_path=str(CHROME), ignore_default_args=[flag, '--disable-back-forward-cache'], args=['--disable-features=' + ','.join(kept), *EXTRA])


problems = []


def watch(page, name):
    """Errors on a page, and anything the CSP refused, gathered"""
    page.on('pageerror', lambda e: problems.append(f'{name}: {e}'))
    page.on('console', lambda m: problems.append(f'{name}: {m.text}') if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    return page


def app_page(ctx):
    page = watch(ctx.new_page(), 'app')
    page.goto(APP)
    page.wait_for_function('!!window.t')
    return page


def whole(page, path):
    """The whole page in one picture: it scrolls in a box, not the window, so the window is made as tall as it for a moment"""
    size = page.viewport_size
    tall = page.evaluate("document.querySelector('[data-scroll-content]').offsetHeight")
    page.set_viewport_size({'width': size['width'], 'height': tall}); page.wait_for_timeout(150)
    page.screenshot(path=path)
    page.set_viewport_size(size)


def pixel(page, x, y):
    """The colour shown at (x, y) in the page (its screenshot, one pixel: whatever a 1x1 PNG's row filter, its bytes are the colour)"""
    png = page.screenshot(clip={'x': x, 'y': y, 'width': 1, 'height': 1})
    at, data, kind = 8, b'', None
    while at < len(png):
        n, tag = struct.unpack('>I4s', png[at:at + 8]); body = png[at + 8:at + 8 + n]; at += 12 + n
        if tag == b'IHDR': kind = body[9]
        elif tag == b'IDAT': data += body
    raw = zlib.decompress(data)
    return tuple(raw[1:4]) if kind in (2, 6) else None


def contrast(a, b):
    """WCAG contrast of two sRGB colours (0-255)"""
    def lum(c):
        ch = [v / 255 for v in c]
        ch = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in ch]
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def css_rgb(text):
    """'rgb(36, 33, 30)' (or with an alpha, laid over nothing: as it is) -> (36, 33, 30)"""
    return tuple(round(float(v)) for v in text[text.index('(') + 1:].replace(')', ' ').replace(',', ' ').replace('/', ' ').split()[:3])


def sign_in_and_allow(page, first=True):
    page.wait_for_url(f'{SRV}/**')
    if first:
        page.wait_for_selector('#username', state='visible')
        page.fill('#username', 'boss'); page.fill('#password', 'correct horse'); page.keyboard.press('Enter')
    page.wait_for_url(f'{SRV}/connect?**')
    if not first:  # (signed in already: the accounts here first, the one in use picked, then asked)
        page.locator('#choose .pick-row[aria-pressed=true]').click()
    page.wait_for_selector('#go', state='visible'); page.click('#go')


static = subprocess.Popen([sys.executable, '-m', 'http.server', str(STATIC), '--bind', '127.0.0.1'], cwd=HERE.parent / 'dist-test',
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
server = subprocess.Popen(['uv', 'run', 'python', '-c', SERVE], cwd=HUBCAT / 'server',
                          env={**os.environ, 'CORECAT_NO_UPDATES': '1', 'CORECAT_NO_MDNS': '1', 'CORECAT_NO_TAILSCALE': '1'})
try:
    until(lambda: urllib.request.urlopen(f'{SRV}/api/core/server').status == 200, 30)
    urllib.request.urlopen(urllib.request.Request(f'{SRV}/api/core/setup', data=json.dumps({'username': 'boss', 'password': 'correct horse'}).encode(),
                                                  headers={'Content-Type': 'application/json'}))
    with urllib.request.urlopen(SRV + '/') as r:
        check('hubcat' in r.read().decode(), "the test server is hubcat's (hubcat-server's name and settings)")
    with sync_playwright() as p:
        browser = launch(p)
        ctx = browser.new_context(locale='en-US')

        # ---------- the app list ----------
        home = watch(ctx.new_page(), 'home')
        home.goto(f'{HUB}/')
        home.wait_for_selector('[data-app]')
        links = home.eval_on_selector_all('[data-app]', 'els => els.map((c) => [c.dataset.app, c.querySelector("[data-open]").href])')
        check(links == [['tabcat', 'https://tabcat.ghyeok.com/'], ['pdfcat', 'https://pdfcat.ghyeok.com/'], ['bibcat', 'https://bibcat.ghyeok.com/'], ['dbcat', 'https://dbcat.ghyeok.com/'], ['askcat', 'https://askcat.ghyeok.com/']],
              f'/: the five apps, each opened at its own address ({links})')
        check(home.evaluate("Promise.all([...document.querySelectorAll('[data-app] [data-icon]')].map((i) => new Promise((ok) => { const m = new Image(); m.onload = () => ok(m.naturalWidth > 0); m.onerror = () => ok(false); m.src = getComputedStyle(i).maskImage.slice(5, -2) }))).then((all) => all.length === 5 && all.every(Boolean))"), "and each app's icon shown")
        check('Content-Security-Policy' in home.content(), 'the page carries its CSP')
        check(home.title() == 'Cats Save the World', f'the tab: the site\'s name, no "CSW Studio" ({home.title()})')
        pv = watch(ctx.new_page(), 'privacy title'); pv.goto(f'{HUB}/privacy/'); pv.wait_for_selector('main h1')
        check(pv.title() == 'Cats Save the World Privacy Statement' and pv.locator('main h1').text_content() == 'Privacy Statement',
              f'the privacy page as pdfcat\'s: "<name> Privacy Statement" in its tab, "Privacy Statement" on it ({pv.title()})')
        pv.close()
        check(home.eval_on_selector_all('[data-app] a', 'els => els.every((a) => a.target === "_blank" && a.rel.includes("noopener"))'), 'each app opens in a new tab (and its code)')
        sources = home.eval_on_selector_all('[data-app] [data-source]', 'els => els.map((a) => a.href)')
        check(sources == [f'https://github.com/nda111/{n}' for n in ('tabcat', 'pdfcat', 'bibcat', 'dbcat', 'askcat')], f'each app card: View on GitHub, to its code ({sources})')
        home.evaluate("document.querySelector('[data-app=pdfcat]').scrollIntoView({ block: 'center', behavior: 'instant' })"); home.wait_for_timeout(300)
        hit = home.evaluate("(() => { const c = document.querySelector('[data-app=pdfcat]'), r = c.getBoundingClientRect(); return [document.elementFromPoint(r.left + r.width - 12, r.top + 12)?.closest('a')?.dataset, document.elementFromPoint(...(() => { const s = c.querySelector('[data-source]').getBoundingClientRect(); return [s.left + 4, s.top + s.height / 2] })())?.closest('a')?.hasAttribute('data-source')] })()")
        check(hit[0] is not None and 'open' in hit[0] and hit[1] is True, f'pressed anywhere, the card opens the app; its View on GitHub is a link of its own ({hit})')
        check(home.locator('#connection').count() == 1 and home.locator('#connection #server').count() == 1 and home.locator('#connection button[type=submit]').count() == 1,
              'under the apps: the Connection section, with the address and Connect in it')
        home.click('a[href="#connection"]')
        # (there: its top under the header, or the page at its end, short of that)
        at = "(() => { const s = document.querySelector('[data-scroller]'); return [Math.round(document.getElementById('connection').getBoundingClientRect().top - document.querySelector('header').offsetHeight), Math.round(s.scrollHeight - s.clientHeight - s.scrollTop)] })()"
        there = until(lambda: (lambda v: abs(v[0]) < 4 or v[1] < 2)(home.evaluate(at)), 3)
        check(there and '#' not in home.url, f'"Connect a server" at the top: scrolled to the Connection section ({home.evaluate(at)}), the address left without #connection ({home.url})')
        home.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })")
        check('© 2026 Yu Geunhyeok' in home.locator('footer').text_content(), 'the footer: the copyright line')
        works = dict(home.eval_on_selector_all('[data-app]', 'els => els.map((a) => [a.dataset.app, a.querySelector("[data-works]").dataset.works])'))
        check(works == {'tabcat': 'desktop extension', 'pdfcat': 'desktop mobile extension', 'bibcat': 'desktop mobile', 'dbcat': 'desktop mobile', 'askcat': 'desktop mobile'}, f'where each app works shown: tabcat not on phones ({works})')
        build = home.eval_on_selector_all('#build [data-build]', 'els => els.map((a) => [a.dataset.build, a.href, a.target])')
        check(build == [['corecat', 'https://github.com/nda111/corecat', '_blank'], ['hubcat', 'https://github.com/nda111/hubcat', '_blank']], f'Build your own: corecat, then hubcat, to their code ({build})')
        marks = [home.request.get(f'{HUB}/{n}.svg') for n in ('corecat', 'hubcat')]
        check(all(r.status == 200 and '<svg' in r.text() for r in marks) and home.locator('#build .mark').count() == 2, 'Build your own: corecat\'s and hubcat\'s own logos')
        at = lambda pg: pg.evaluate("document.querySelector('header .logo').getBoundingClientRect().left")
        here = at(home)
        priv = watch(ctx.new_page(), 'privacy'); priv.goto(f'{HUB}/privacy/'); priv.wait_for_selector('main')
        check(priv.evaluate("(e => e.scrollHeight > e.clientHeight)(document.querySelector('[data-scroller]'))") and at(priv) == here, f'a long page (privacy, scrolled) sits where a short one does ({at(priv)} vs {here})')
        native = priv.evaluate("(e => innerWidth - e.clientWidth)(document.querySelector('[data-scroller]'))")
        priv.mouse.move(600, 400); priv.mouse.wheel(0, 600); priv.wait_for_timeout(300)
        check(native == 0 and priv.locator('[data-scroll-thumb]').get_attribute('data-shown') == 'true', f"the page's scroll bar: the browser's takes no room ({native}px), ours shown while scrolling")
        tops = []
        for y in (0, 10**6):
            priv.evaluate(f"document.querySelector('[data-scroller]').scrollTo({{ top: {y}, behavior: 'instant' }})"); priv.wait_for_timeout(150)
            tops.append(priv.evaluate("[document.querySelector('[data-scroll-thumb]').getBoundingClientRect().top, document.querySelector('header').getBoundingClientRect().bottom]"))
        check(all(bar >= head - 0.5 for bar, head in tops), f'the scroll bar runs below the header, never over it (bar top, header bottom: {tops})')
        priv.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })"); priv.wait_for_timeout(200)
        priv.wait_for_timeout(1000)  # (the jump to the top bounces a little by itself, a moment; another bounce isn't taken meanwhile)
        priv.mouse.wheel(0, -400)
        moved = "(e => (e.style.translate || '') + (e.firstElementChild.style.translate || ''))(document.querySelector('[data-scroller]'))"
        held = "document.querySelector('header').style.translate || ''"
        both = until(lambda: (lambda m, h: (m, h) if m else None)(*priv.evaluate(f'[{moved}, {held}]')), 1, .02)
        pulled, header_held = (both or ('', ''))
        back = until(lambda: priv.evaluate(moved) == '', 3)
        check(bool(pulled) and back and header_held != '', f'at the top, scrolled further: the page gives a little and springs back (corecat scroll-feel), the header held in place ({header_held})')
        check(priv.locator('header').get_attribute('data-down') is None, 'at the top: no shadow under the header')
        priv.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 300, behavior: 'instant' })")
        check(until(lambda: priv.locator('header').get_attribute('data-down') == 'true', 2) and 'rgb' in priv.evaluate("getComputedStyle(document.querySelector('header')).boxShadow"),
              'scrolled down: a shadow under the header')
        # loaded again, it's where it was; come to by a link, at the top
        priv.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 200, behavior: 'instant' })"); priv.wait_for_timeout(400)
        was = priv.evaluate("document.querySelector('[data-scroller]').scrollTop")
        priv.reload(); priv.wait_for_selector('main h1'); priv.wait_for_timeout(400)
        again = priv.evaluate("document.querySelector('[data-scroller]').scrollTop")
        priv.goto(f'{HUB}/privacy/'); priv.wait_for_selector('main h1'); priv.wait_for_timeout(400)
        fresh = priv.evaluate("document.querySelector('[data-scroller]').scrollTop")
        check(was > 0 and abs(again - was) < 2 and fresh == 0, f'reloaded: where it was ({was} -> {again}); come to afresh: the top ({fresh})')
        priv.close()
        home.get_by_role('link', name='See the apps').click()
        check(until(lambda: abs(home.evaluate("document.getElementById('apps').getBoundingClientRect().top") - home.evaluate("document.querySelector('header').offsetHeight")) < 4, 3), "the hero's 'See the apps': down to the apps, just under the header")
        home.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })")
        fold = home.locator('#run-server > button')
        check(fold.get_attribute('aria-expanded') == 'false' and home.locator('#run-server-steps').count() == 0, 'How to run my own server: folded at first')
        fold.click()
        home.locator('#run-server-steps').wait_for()
        check(fold.get_attribute('aria-expanded') == 'true' and 'install.sh | sh' in home.locator('#run-server-steps').text_content(), 'opened: the steps (the installers first)')
        check(until(lambda: home.evaluate("(e => Math.abs(e.scrollTop + e.clientHeight - e.scrollHeight) < 2)(document.querySelector('[data-scroller]'))"), 3), 'and the page down to its end')
        fold.click()
        check(until(lambda: home.locator('#run-server-steps').count() == 0, 3), 'and folded again')
        # folded again before it's all open: it folds from where it got to, the page with it (motion's 'auto' snapped to nothing for a frame)
        home.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 1e6, behavior: 'instant' })"); home.wait_for_timeout(1000)
        fold.click(); home.wait_for_timeout(90); fold.click()
        tops = []
        for _ in range(8):
            tops.append(home.evaluate("document.querySelector('[data-scroller]').scrollTop")); home.wait_for_timeout(25)
        steps = [round(a - b) for a, b in zip(tops, tops[1:])]
        check(max(steps) < 150, f'folded again half open: it folds smoothly, the page coming up a little at a time (steps {steps})')
        home.wait_for_timeout(500)
        home.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })")
        home.evaluate('window.__same = 1')
        home.get_by_role('button', name='Language').click()
        home.get_by_role('menuitemradio', name='한국어').click()
        home.locator('h1', has_text='모두 함께 쓰는').wait_for()
        check(home.evaluate('document.documentElement.lang') == 'ko' and home.evaluate('window.__same') == 1, 'Korean chosen from the menu: the page in Korean, without loading it again')
        check('연결' in home.locator('#connection').text_content(), '(the Connection section too)')
        check(until(lambda: home.evaluate("document.querySelectorAll('[data-seen]').length") == 0, 2), "(what was marked to change piece by piece, in sight only: unmarked after)")
        home.get_by_role('button', name='언어').click()
        home.get_by_role('menuitemradio', name='English').click()
        home.locator('h1', has_text='Apps for you').wait_for()
        check(home.evaluate('window.__same') == 1, 'and back to English')

        # ---------- the hero lit: the light, on the line from the logo through the mouse, the shadows with it; the header over the shade; the darkest still reads ----------
        for scheme in ('light', 'dark'):
            c = browser.new_context(color_scheme=scheme, locale='en-US', viewport={'width': 1280, 'height': 800})
            L = watch(c.new_page(), f'light {scheme}')
            L.add_init_script("addEventListener('pagereveal', (e) => { window.__faded = !!e.viewTransition })")
            L.goto(f'{HUB}/'); L.wait_for_selector('[data-app]'); L.wait_for_timeout(300)
            lit = "(s => ['--lx', '--logo-x', '--title-x'].map((v) => parseFloat(s.getPropertyValue(v))))(document.querySelector('[data-hero]').style)"
            L.mouse.move(150, 400, steps=4)
            left = until(lambda: (lambda v: v if v[0] < 300 else None)(L.evaluate(lit)), 3)
            L.mouse.move(1130, 400, steps=4)
            right = until(lambda: (lambda v: v if v[0] > 980 else None)(L.evaluate(lit)), 3)
            check(bool(left and right) and left[1] > 0 > right[1] and left[2] > 0 > right[2],
                  f'{scheme}: the light out past the mouse, on its side of the logo (--lx), the logo\'s and the heading\'s shadows away from it ({left} -> {right})')
            head = "(s => [s.backgroundColor, s.borderBottomColor])(getComputedStyle(document.querySelector('header')))"
            L.wait_for_timeout(400)
            top = L.evaluate(head)
            # (the darkest: away from the light, at the very top; the header's words and the full ink over it)
            # (in the light, the darkest is out of the beam; in the dark, the brightest haze is in it)
            L.mouse.move(1270 if scheme == 'light' else 900, 790); L.wait_for_timeout(500)
            dark = pixel(L, 900, 4)
            words = [css_rgb(L.evaluate(f"getComputedStyle(document.querySelector('header {q}')).color")) for q in ('a[href=\"/docs/\"]', 'a[href=\"/\"] .text-lg')]
            worst = min(contrast(dark, w) for w in words)
            print(f'  ({scheme}: the darkest at the top {dark}, the header\'s words {words}: {worst:.2f}:1)')
            check(worst >= 4.5, f'{scheme}: the header\'s words over the darkest of the shade: at least 4.5:1 ({worst:.2f}:1)')
            near = L.evaluate("(r => [r.left - 6, r.top + r.height / 2])(document.querySelector('[data-cast=intro]').getBoundingClientRect())")
            intro = contrast(pixel(L, *near), css_rgb(L.evaluate("getComputedStyle(document.querySelector('[data-cast=intro]')).color")))
            check(intro >= 4.5, f'{scheme}: the hero\'s lighter words over the shade where they are: at least 4.5:1 ({intro:.2f}:1)')
            L.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 200, behavior: 'instant' })")
            check(until(lambda: L.locator('header').get_attribute('data-down') == 'true', 2), '(scrolled)')
            L.wait_for_timeout(500)
            down = L.evaluate(head)
            clear = lambda col: col in ('transparent', 'rgba(0, 0, 0, 0)') or col.endswith(' 0)')
            check(clear(top[0]) and clear(top[1]) and not clear(down[0]) and not clear(down[1]),
                  f'{scheme}: the header at the very top see-through, no line under it; scrolled, its own background and line ({top} -> {down})')
            # page to page: the header stays put (a view transition of its own), the rest fading
            L.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })"); L.wait_for_timeout(300)
            was = L.evaluate("JSON.stringify(document.querySelector('header .logo').getBoundingClientRect())")
            L.get_by_role('link', name='Docs').first.click(); L.wait_for_url(f'{HUB}/docs/'); L.wait_for_selector('main h1')
            now = L.evaluate("JSON.stringify(document.querySelector('header .logo').getBoundingClientRect())")
            named = L.evaluate("getComputedStyle(document.querySelector('header')).viewTransitionName")
            check(L.evaluate('window.__faded') is True and named == 'site-header' and was == now,
                  f'{scheme}: to /docs/: faded into it (a view transition), the header one piece of its own, in the same place ({named}, {L.evaluate("window.__faded")})')
            c.close()

        # ---------- connecting, from an app's page ----------
        A = app_page(ctx)
        s = A.evaluate('t.ready()')
        check(s['hub'] is True and s['server'] is None, f'an app page: the site\'s /hub/ there (the release-like build, --mode test), not connected ({s})')
        A.evaluate('t.hub.connect()')
        A.wait_for_url(f'{HUB}/connect/**')
        check('pdfcat' in A.locator('main').text_content(), '/connect: says it goes back to pdfcat after')
        A.fill('#server', 'http://example.com')
        A.click('button[type=submit]')
        check(until(lambda: 'https://' in A.locator('#msg').text_content(), 3), 'an http:// address (not this computer): https only')
        A.fill('#server', 'http://127.0.0.1:9')
        A.click('button[type=submit]')
        check(until(lambda: 'No hubcat server' in A.locator('#msg').text_content(), 8), 'an address where nothing answers: said so')
        A.fill('#server', SRV)
        A.click('button[type=submit]')
        sign_in_and_allow(A)
        # (page.url moves on only as Playwright is called: waited for with it, not looked at between sleeps)
        try:
            A.wait_for_url(APP + '**', timeout=15000); back_in_app = True
        except Exception:
            back_in_app = False
        check(back_in_app, f'/connected: the code turned into a connection, and straight back to the app (nothing shown on the way) ({A.url[:60]})')
        A.wait_for_function('!!window.t')
        s = A.evaluate('t.ready()')
        check(s['server'] == SRV and s['user']['username'] == 'boss', f'back in the app, connected ({s["server"]}, {s["user"]})')
        check(until(lambda: A.evaluate('t.hub.state.bus') == 'open'), 'the bus open (the site\'s hub)')
        check('token' not in json.dumps(A.evaluate('t.hub.state')), 'the token: not in the app\'s page')

        # ---------- a back address that isn't an app's: the app list ----------
        P = watch(ctx.new_page(), 'connect')
        P.goto(f'{HUB}/connect/?back=https://evil.example/')
        check('evil' not in P.locator('main').text_content(), '/connect with a back address elsewhere: not promised')
        check(SRV in P.locator('main').text_content() and P.get_by_role('button', name=SRV).count() == 0,
              'it says what is connected now; the server connected now is not among the recent ones to connect')
        P.fill('#connection #server', SRV); P.click('#connection button[type=submit]')  # (the same server: not asked about)
        sign_in_and_allow(P, first=False)
        P.wait_for_url(f'{HUB}/', timeout=10000)
        check(P.url == f'{HUB}/', f'after connecting: to the app list, not to evil.example ({P.url})')

        # ---------- to the server's sign-in and Back: not still "looking" (the browser shows the page as it was left), and connected as it is ----------
        P.goto(f'{HUB}/'); P.wait_for_selector('#connection #server')
        P.evaluate('window.__left = 1')
        went = []
        P.on('request', lambda r: went.append(r.url) if r.is_navigation_request() and r.url.startswith(SRV) else None)
        P.fill('#connection #server', SRV); P.click('#connection button[type=submit]')
        P.wait_for_url(f'{SRV}/**')
        check(bool(went) and 'lang=en' in went[0], f"to the server's sign-in in the site's language: lang=en on its address ({went[:1]})")
        P.go_back(wait_until='commit'); P.wait_for_selector('#connection #state')  # (kept by the browser: no load again)
        P.wait_for_timeout(500)
        kept = P.evaluate('window.__left === 1')
        msg = P.locator('#connection #msg').text_content()
        check(kept and 'Looking' not in msg and SRV in P.locator('#connection #state').text_content(),
              f'Back from the server\'s sign-in: not still looking, and it says what\'s connected (page kept by the browser: {kept}; message: {msg!r})')

        # (and in Korean, chosen on the site: lang=ko)
        P.goto(f'{HUB}/'); P.evaluate("localStorage.setItem('hubcat.lang', 'ko')"); P.reload(); P.wait_for_selector('#connection #server')
        went.clear()
        P.fill('#connection #server', SRV); P.click('#connection button[type=submit]')
        P.wait_for_url(f'{SRV}/**')
        check(bool(went) and 'lang=ko' in went[0], f'(in Korean: lang=ko) ({went[:1]})')
        P.goto(f'{HUB}/'); P.evaluate("localStorage.removeItem('hubcat.lang')")

        # ---------- turned down on the server (Cancel there): straight back to the start, nothing said ----------
        P.goto(f'{HUB}/'); P.wait_for_selector('#connection #server')
        P.fill('#connection #server', SRV); P.click('#connection button[type=submit]')
        P.wait_for_url(f'{SRV}/connect?**'); P.locator('#choose .pick-row[aria-pressed=true]').click(); P.wait_for_selector('#no', state='visible'); P.click('#no')
        P.wait_for_url(f'{HUB}/', timeout=10000); P.wait_for_selector('#connection #state')
        check(P.url == f'{HUB}/' and 'Not connected' not in P.locator('main').text_content(), f'Cancel on the server: back at the start, no "not connected" ({P.url})')
        # (started from an app: Cancel goes back to the app, not to the hub's start)
        B = app_page(ctx)
        B.evaluate('t.ready()'); B.evaluate('t.hub.connect()')
        B.wait_for_url(f'{HUB}/connect/**'); B.fill('#server', SRV); B.click('button[type=submit]')
        B.wait_for_url(f'{SRV}/connect?**'); B.locator('#choose .pick-row[aria-pressed=true]').click(); B.wait_for_selector('#no', state='visible'); B.click('#no')
        try:
            B.wait_for_url(APP + '**', timeout=10000); back_in_app = True
        except Exception:
            back_in_app = False
        check(back_in_app, f'Cancel on the server, started from an app: back in the app ({B.url[:60]})')
        B.close()

        # ---------- connected, and another server asked for: warned first that this one is let go (the same one again: not asked, as above) ----------
        other = f'http://localhost:{SERVER}'  # (the same server, but another origin: to the browser, another server)
        P.fill('#connection #server', other); P.click('#connection button[type=submit]')
        P.locator('#replace').wait_for()
        said = P.locator('#replace').text_content()
        P.get_by_role('button', name='Cancel').click()
        P.locator('#replace').wait_for(state='detached')
        stayed = P.url.startswith(HUB) and SRV in P.locator('#connection #state').text_content()
        P.click('#connection button[type=submit]'); P.locator('#replace').wait_for()
        P.get_by_role('button', name='Connect anyway').click()
        P.wait_for_url(f'{other}/**')
        check(SRV in said and 'boss' in said and other in said and 'disconnects' in said and stayed,
              f'another server while connected: asked first, what goes and what comes ({said!r}); Cancel stays; Connect anyway goes on')
        P.goto(f'{HUB}/'); P.wait_for_selector('#connection #state')

        # ---------- /connected that this browser didn't start ----------
        P.goto(f'{HUB}/connected/?code=abc&state=nope')
        P.locator('#connection #msg', has_text='Start again').wait_for(); P.wait_for_timeout(300)
        top = P.evaluate("document.getElementById('connection').getBoundingClientRect().top - document.querySelector('header').offsetHeight")
        check(abs(top) < 4 and P.url == f'{HUB}/', f'/connected with a state of no one\'s: refused, back at the app list\'s Connection (scrolled there: {top}), why said there; the address without #connection ({P.url})')

        # ---------- /account: what's connected, and disconnecting ----------
        P.goto(f'{HUB}/account/')
        text = P.locator('#state').text_content()
        check(SRV in text and 'boss' in text and 'pdfcat' in text, f'/account: the server, who, the apps ({text})')
        cards = P.locator('[data-server-app]').evaluate_all("cs => cs.map((c) => ({ name: c.dataset.serverApp, top: Math.round(c.getBoundingClientRect().top), icon: getComputedStyle(c.querySelector('.app-icon')).maskImage }))")
        check([c['name'] for c in cards] == ['tabcat', 'pdfcat', 'bibcat'] and len({c['top'] for c in cards}) == 1 and all(c['name'] in c['icon'] for c in cards),
              f"...the apps as cards with their logos, three to a row, in the app list's order ({cards})")
        P.click('#disconnect')
        P.locator('#state', has_text='Disconnected').wait_for()
        check(until(lambda: A.evaluate('t.hub.state.server') is None, 8), "disconnected: the app's page not connected any more, at once")

        # ---------- disconnecting on the app list: what's connected fades and folds away, the rest slides up, the page with it ----------
        P.goto(f'{HUB}/'); P.wait_for_selector('#connection #server')
        P.get_by_role('button', name=SRV).click()  # (a recent server: connected again)
        sign_in_and_allow(P, first=False)
        P.wait_for_url(f'{HUB}/**'); P.locator('#connection #disconnect').wait_for()
        check(until(lambda: P.url == f'{HUB}/', 3), f'connected from the app list: back at it, the address without #connection ({P.url})')
        P.evaluate("document.querySelector('[data-scroller]').scrollTo({ top: 1e6, behavior: 'instant' })"); P.wait_for_timeout(1200)
        P.evaluate("document.querySelector('#connection #server').dataset.same = '1'")
        folded = "(() => { const d = document.querySelector('#connection dl'); return d ? Math.round(d.closest('.overflow-hidden').offsetHeight) : 0 })()"
        P.click('#connection #disconnect')
        tops, tall = [], []
        for _ in range(24):
            tops.append(P.evaluate("document.querySelector('[data-scroller]').scrollTop")); tall.append(P.evaluate(folded)); P.wait_for_timeout(25)
        P.locator('#state', has_text='Disconnected').wait_for()
        steps = [round(a - b) for a, b in zip(tops, tops[1:])]
        between = [h for h in tall if 0 < h < tall[0]]
        same = P.evaluate("document.querySelector('#connection #server').dataset.same === '1'")
        check(same and len(between) >= 4 and max(steps) < 120, f'disconnected: what was connected folds away over frames ({tall[:12]}), the rest coming up with it, the page never jumping (steps {steps}); the address field the same one: {same}')

        # ---------- screenshots, light and dark ----------
        SHOTS.mkdir(parents=True, exist_ok=True)
        for scheme in ('light', 'dark'):
            for lang in ('en', 'ko'):
                c = browser.new_context(color_scheme=scheme, locale='ko-KR' if lang == 'ko' else 'en-US', viewport={'width': 1280, 'height': 800})
                pg = watch(c.new_page(), f'shot {scheme} {lang}')
                for name, path in [('home', '/'), ('connect', '/connect/?back=' + APP), ('account', '/account/'), ('docs', '/docs/'), ('privacy', '/privacy/')]:
                    if lang == 'ko' and name not in ('home', 'connect'):
                        continue
                    pg.goto(HUB + path); pg.wait_for_selector('main'); pg.wait_for_timeout(250)
                    whole(pg, SHOTS / f'{name}-{lang}-{scheme}.png')
                c.close()
            c = browser.new_context(color_scheme=scheme, locale='en-US', viewport={'width': 390, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = watch(c.new_page(), f'shot phone {scheme}')
            pg.goto(HUB + '/'); pg.wait_for_selector('[data-app]'); pg.wait_for_timeout(250)
            whole(pg, SHOTS / f'home-phone-{scheme}.png')
            c.close()
        print(f'screenshots: {SHOTS}')

        # ---------- the docs' code: sideways, with our own thin bar ----------
        wide = browser.new_context(locale='en-US', viewport={'width': 1280, 'height': 800})
        w = watch(wide.new_page(), 'docs wide'); w.goto(f'{HUB}/'); w.click('#run-server > button'); w.locator('#run-server-steps .code').first.wait_for(); w.wait_for_timeout(700)
        check(w.evaluate("[...document.querySelectorAll('#run-server-steps .scroll-x-list')].every((e) => e.scrollWidth <= e.clientWidth)"), 'How to run my own server, wide: its code fits, nothing to scroll')
        tabs = w.eval_on_selector_all('#run-steps [role=tab]', 'els => els.map((e) => e.textContent)')
        w.get_by_role('tab', name='Docker').click(); w.wait_for_timeout(600)
        w.evaluate("(e => e.scrollTo({ top: e.scrollHeight, behavior: 'instant' }))(document.querySelector('[data-scroller]'))"); w.wait_for_timeout(300)
        w.get_by_role('tab', name='Installer').click()
        w.wait_for_timeout(600)
        ends = w.evaluate("[document.querySelector('#way-pane').parentElement.getBoundingClientRect().bottom, document.querySelector('[data-scroller]').getBoundingClientRect().bottom]")
        mark = w.evaluate("!!document.querySelector('#way-installer [aria-hidden].absolute')")
        check(ends[0] <= ends[1] and mark, f'another way: the box grows to it with the page going down along, its end still in sight; the mark under the new tab ({ends}, {mark})')
        oses = w.eval_on_selector_all('#way-pane [data-os]', 'els => els.map((e) => e.dataset.os)')
        lines = w.eval_on_selector_all('#way-pane [data-code]', 'els => els.map((e) => e.textContent)')
        check(tabs == ['Installer', 'Docker', 'Python', 'AI Agent'] and sorted(oses) == ['linux macos', 'windows']
              and any('curl -LsSf https://github.com/nda111/hubcat/releases/latest/download/install.sh | sh' in l for l in lines)
              and any('irm https://github.com/nda111/hubcat/releases/latest/download/install.ps1 | iex' in l for l in lines),
              f'the ways: the installers first (Linux and macOS, Windows: their lines), Docker, Python ({tabs}, {oses})')
        w.get_by_role('tab', name='Docker').click(); w.wait_for_timeout(400)
        wide.grant_permissions(['clipboard-read', 'clipboard-write'], origin=HUB)
        w.locator('#way-pane [data-code] button').click()
        docker = w.evaluate('navigator.clipboard.readText()')
        check(docker == 'docker run -d --name hubcat --hostname hubcat \\\n  --restart unless-stopped \\\n  -p 127.0.0.1:8070:8070 -v hubcat-data:/data \\\n  ghcr.io/nda111/hubcat-server'
              and w.locator('#way-pane [data-code] button').get_attribute('aria-label') == 'Copied', f'Docker: its copy button copies the command as it is ({docker!r})')
        w.get_by_role('tab', name='Python').click(); w.wait_for_timeout(400)
        w.locator('#way-pane [data-code] button').click()
        python = w.evaluate('navigator.clipboard.readText()')
        check(python == 'pip install -r https://github.com/nda111/hubcat/releases/latest/download/requirements.txt\nhubcat-server', f'Python: pip from the release\'s list, then the command, neither indented ({python!r})')
        w.get_by_role('tab', name='AI Agent').click(); w.wait_for_timeout(400)
        w.locator('#way-pane [data-code] button').click()
        agent = w.evaluate('navigator.clipboard.readText()')
        check(agent == w.locator('#way-pane [data-code] pre').text_content() and all(x in agent for x in ('releases/latest/download/install.sh | sh', 'releases/latest/download/install.ps1 | iex', 'ghcr.io/nda111/hubcat-server', 'http://localhost:8070/api/core/hello', 'Never ask me for the password'))
              and w.evaluate("(e => e.scrollWidth <= e.clientWidth)(document.querySelector('#way-pane [data-code] pre'))"), f'AI Agent: a prompt to copy whole, its lines wrapped, with the same addresses as the other ways ({len(agent)} characters)')
        wide.close()
        c = browser.new_context(locale='en-US', viewport={'width': 280, 'height': 700})
        d = watch(c.new_page(), 'docs'); d.goto(f'{HUB}/docs/'); d.wait_for_selector('.code')
        code = d.locator('.code .scroll-x-list').first
        native = code.evaluate('(e) => e.offsetHeight - e.clientHeight')
        code.hover(); code.evaluate('(e) => { e.scrollLeft = 200 }'); d.wait_for_timeout(200)
        shown = d.locator('.code .thumb-x').first.get_attribute('data-shown')
        check(native == 0 and shown == 'true', f"the docs' long line: no browser bar, ours shown while scrolled (browser bar {native}px, ours {shown})")
        d.locator('.code').first.screenshot(path=SHOTS / 'docs-code-scrolled.png')
        c.close()

        check(not problems, 'no page errors, nothing refused by the CSP' + (': ' + '; '.join(problems[:6]) if problems else ''))
        browser.close()
finally:
    server.terminate(); static.terminate()

print('all passed' if not failed else f'{len(failed)} failed')
sys.exit(1 if failed else 0)
