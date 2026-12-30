"""Chrome's Local Network Access permission, with the site's own hub: whose permission does a request from the hub's iframe in an
app's page use? (The hub prototype's finding, step 1: the app's, the top page's, not the hub's. See .claude/tasks/01_hub_prototype_result.md.)

The test build (dist-test) is served at *.csw.localhost, its address told to Chrome as a public one (--ip-address-space-overrides), so a
request from it to the corecat server on 127.0.0.1 is one to a local address, as from hubcat.ghyeok.com to a server at home. Each way of
granting the permission is tried in a browser of its own: none, the hub's origin only, the app's only, both.

Run from hubcat/, after npm run build:test -w @hubcat/web:  uv run python web/test/lna.py"""
import json, os, pathlib, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
HUBCAT = HERE.parents[1]
CORECAT = HERE.parents[2] / 'corecat'
STATIC, SERVER = 8789, 8790
HUB = f'http://hub.csw.localhost:{STATIC}'
APP = f'http://pdfcat.csw.localhost:{STATIC}'
SRV = f'http://127.0.0.1:{SERVER}'
CHROME = pathlib.Path.home() / '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
# (more of Chrome's flags, if this computer needs them: HUBCAT_CHROME_ARGS=--use-gl=disabled when its GPU driver is broken, and no
# frame is ever drawn)
EXTRA = os.environ.get('HUBCAT_CHROME_ARGS', '').split()
PUBLIC = f'--ip-address-space-overrides=127.0.0.1:{STATIC}=public,[::1]:{STATIC}=public'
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
failed = []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg, flush=True)
    if not cond:
        failed.append(msg)


def until(fn, wait=10.0, every=.2):
    end = time.time() + wait
    while time.time() < end:
        try:
            if got := fn():
                return got
        except Exception:
            pass
        time.sleep(every)
    return fn()


def launch(p):
    """Chromium partitioning storage as a real Chrome (Playwright turns that off), the test site taken for a public address"""
    probe = p.chromium.launch(executable_path=str(CHROME), args=EXTRA)
    page = probe.new_page(); page.goto('chrome://version')
    flag = next(a for a in page.locator('#command_line').text_content().split() if a.startswith('--disable-features='))
    probe.close()
    kept = [f for f in flag.split('=', 1)[1].split(',') if f != 'ThirdPartyStoragePartitioning']
    return p.chromium.launch(executable_path=str(CHROME), ignore_default_args=[flag], args=['--disable-features=' + ','.join(kept), PUBLIC, *EXTRA])


def tried(p, granted: list[str]):
    """Connected on the hub's own page (that one allowed), then with only `granted` allowed: the app asks the server through the hub"""
    browser = launch(p)
    ctx = browser.new_context(locale='en-US')
    ctx.grant_permissions(['local-network-access'], origin=HUB)
    page = ctx.new_page()
    page.goto(f'{HUB}/connect/')
    page.fill('#server', SRV); page.click('#connection button[type=submit]')
    page.wait_for_url(f'{SRV}/**')
    page.wait_for_selector('#username', state='visible')
    page.fill('#username', 'boss'); page.fill('#password', 'correct horse'); page.keyboard.press('Enter')
    page.wait_for_url(f'{SRV}/connect?**'); page.wait_for_selector('#go', state='visible'); page.click('#go')
    page.wait_for_url(f'{HUB}/', timeout=15000)
    ctx.clear_permissions()
    for origin in granted:
        ctx.grant_permissions(['local-network-access'], origin=origin)
    app = ctx.new_page()
    app.goto(f'{APP}/test/app/'); app.wait_for_function('!!window.t')
    app.evaluate('t.ready()')
    got = app.evaluate("t.hub.api('GET', '/api/core/me').then((r) => r.status, (e) => e.reason)")
    browser.close()
    return got


static = subprocess.Popen([sys.executable, '-m', 'http.server', str(STATIC), '--bind', '127.0.0.1'], cwd=HERE.parent / 'dist-test',
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
server = subprocess.Popen(['uv', 'run', 'python', '-c', SERVE], cwd=HUBCAT / 'server',
                          env={**os.environ, 'CORECAT_NO_UPDATES': '1', 'CORECAT_NO_MDNS': '1', 'CORECAT_NO_TAILSCALE': '1'})
try:
    until(lambda: urllib.request.urlopen(f'{SRV}/api/core/server').status == 200, 30)
    urllib.request.urlopen(urllib.request.Request(f'{SRV}/api/core/setup', data=json.dumps({'username': 'boss', 'password': 'correct horse'}).encode(),
                                                  headers={'Content-Type': 'application/json'}))
    with sync_playwright() as p:
        got = {name: tried(p, granted) for name, granted in [('nobody', []), ('the hub', [HUB]), ('the app', [APP]), ('both', [HUB, APP])]}
    print(json.dumps(got))
    check(got['nobody'] == 'local-network', f"allowed to nobody: the app is told it's the local network permission ({got['nobody']})")
    check(got['the hub'] == 'local-network', f"allowed to the hub only: still refused, it's not the hub's that counts ({got['the hub']})")
    check(got['the app'] == 200, f"allowed to the app only: through the hub's iframe, it goes ({got['the app']})")
    check(got['both'] == 200, f"allowed to both: it goes ({got['both']})")
finally:
    server.terminate(); static.terminate()

print('all passed' if not failed else f'{len(failed)} failed')
sys.exit(1 if failed else 0)
