"""The site as a server's own site (corecat-server's site.py, turned on: --site-hub, --site-app): hubcat-server gives the hub's pages
and an app's at addresses of its own, all one site (own.localhost, as *.ghyeok.com is one), told apart by the address asked; its
API at its own (127.0.0.1). The pages read where the apps are from /_corecat/site.json as they run, not from the build:
- the app list opens tabcat at the site's address for it (cats.own.localhost), the others at *.ghyeok.com;
- an app page there (the test app page, as tabcat) finds its hub from site.json, and the hub answers it as tabcat;
- /connect says it goes back to tabcat, and connecting comes back to that page (no other rule takes cats.own.localhost for tabcat:
  only site.json's word).

The test build (npm run build:test: dist-test) for both the hub's pages and the app's (test/app/).
Run from hubcat/: npm run test:web   (after e2e.py)"""
import json, os, pathlib, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
HUBCAT = HERE.parents[1]
CORECAT = HUBCAT.parent / 'corecat'
PORT = 8789
SRV = f'http://127.0.0.1:{PORT}'
HUB, CATS = f'http://hub.own.localhost:{PORT}', f'http://cats.own.localhost:{PORT}'
APP = f'{CATS}/test/app/'
DIST = HERE.parent / 'dist-test'
CHROME = pathlib.Path.home() / '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
EXTRA = os.environ.get('HUBCAT_CHROME_ARGS', '').split()  # (as e2e.py)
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
# (hubcat's server as hubcat-server makes it, its own site on: the hub's pages and tabcat's (corecat's test app, given the test
# build for its pages) at addresses of their own)
SERVE = f"""
import sys; sys.path.insert(0, {str(CORECAT / 'server' / 'tests')!r})
from plugins import tabcat_like, bibcat_like
from corecat import config as C
from corecat.server import create_app
from hubcat_server import cli
import uvicorn
tabcat_like.app.web = {str(DIST)!r}
cli.product()
cfg = C.load({DATA!r}, port={PORT}, public_url={SRV!r}, site_hub={HUB!r}, site_apps=('tabcat={CATS}',), hub_web={str(DIST)!r},
             name=cli.NAME, defaults=cli.defaults())
uvicorn.run(create_app(cfg, apps=[tabcat_like.app, bibcat_like.app]), port={PORT}, log_level='warning')
"""


def launch(p):
    """Chromium with ThirdPartyStoragePartitioning as a real Chrome has it (as e2e.py)"""
    probe = p.chromium.launch(executable_path=str(CHROME), args=EXTRA)
    page = probe.new_page(); page.goto('chrome://version')
    flag = next(a for a in page.locator('#command_line').text_content().split() if a.startswith('--disable-features='))
    probe.close()
    kept = [f for f in flag.split('=', 1)[1].split(',') if f != 'ThirdPartyStoragePartitioning']
    return p.chromium.launch(executable_path=str(CHROME), ignore_default_args=[flag], args=['--disable-features=' + ','.join(kept), *EXTRA])


server = subprocess.Popen(['uv', 'run', 'python', '-c', SERVE], cwd=HUBCAT / 'server',
                          env={**os.environ, 'CORECAT_NO_UPDATES': '1', 'CORECAT_NO_MDNS': '1', 'CORECAT_NO_TAILSCALE': '1'})
try:
    until(lambda: urllib.request.urlopen(f'{SRV}/api/core/server').status == 200, 30)
    urllib.request.urlopen(urllib.request.Request(f'{SRV}/api/core/setup', data=json.dumps({'username': 'boss', 'password': 'correct horse'}).encode(),
                                                  headers={'Content-Type': 'application/json'}))
    with sync_playwright() as p:
        browser = launch(p)
        ctx = browser.new_context(locale='en-US')
        problems = []

        # ---------- the app list, at the site's hub ----------
        L = ctx.new_page()
        L.on('pageerror', lambda e: problems.append(f'list: {e}'))
        L.goto(f'{HUB}/'); L.wait_for_selector('[data-app=tabcat] a[data-open]')
        hrefs = until(lambda: (h := {n: L.get_attribute(f'[data-app={n}] a[data-open]', 'href') for n in ('tabcat', 'pdfcat')})['tabcat'] == CATS and h, 5) \
            or {n: L.get_attribute(f'[data-app={n}] a[data-open]', 'href') for n in ('tabcat', 'pdfcat')}
        check(hrefs['tabcat'] == CATS and hrefs['pdfcat'] == 'https://pdfcat.ghyeok.com',
              f"the app list: tabcat at the site's address for it, pdfcat (not there) at pdfcat.ghyeok.com ({hrefs})")
        L.close()

        # ---------- an app page there, connecting through the site's hub ----------
        A = ctx.new_page()
        A.on('pageerror', lambda e: problems.append(f'app: {e}'))
        A.goto(APP); A.wait_for_function('!!window.t')
        s = A.evaluate('t.hub.ready({ wait: 5000 })')  # (no hub given: the one site.json says)
        check(s['hub'] is True and s['server'] is None, f"the app page: the site's hub, from site.json, answering it as tabcat ({s})")
        frame = next((f for f in A.frames if f.url.startswith(f'{HUB}/hub/')), None)
        check(frame is not None, "...the hub in the page: the site's own")
        A.evaluate('t.hub.connect()')
        A.wait_for_url(f'{HUB}/connect/**')
        check(until(lambda: 'tabcat' in A.locator('main').text_content(), 5), "/connect: says it goes back to tabcat (the site's app, from site.json)")
        check(until(lambda: A.input_value('#server') == SRV, 5), f"/connect at the server's own site: its address filled in ({A.input_value('#server')!r})")
        A.click('button[type=submit]')
        A.wait_for_url(f'{SRV}/**'); A.wait_for_selector('#username', state='visible')
        A.fill('#username', 'boss'); A.fill('#password', 'correct horse'); A.keyboard.press('Enter')
        A.wait_for_url(f'{SRV}/connect?**'); A.wait_for_selector('#go', state='visible'); A.click('#go')
        try:
            A.wait_for_url(APP + '**', timeout=15000); back = True
        except Exception:
            back = False
        check(back, f"/connected: back in the app at the site's address ({A.url[:60]})")
        if back:
            A.wait_for_function('!!window.t')
            s = A.evaluate('t.hub.ready({ wait: 5000 })')
            check(s['server'] == SRV and (s.get('user') or {}).get('username') == 'boss',
                  f"connected, through the site's own hub (a hub of the server's without the admin adding it) ({s.get('server')})")
        check(not problems, f'no errors on the pages ({problems[:3]})')
        browser.close()
finally:
    server.terminate()

print('all passed' if not failed else f'{len(failed)} failed')
sys.exit(1 if failed else 0)
