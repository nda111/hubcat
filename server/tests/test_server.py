"""hubcat-server: what makes corecat's server hubcat's (hubcat_server/cli.py), and that it runs as such.

Run from server/: uv run python tests/test_server.py   (on port 8791, a data folder of its own; stopped at the end). The hub's pages
for its own site come from the site's build, put in the package first: `npm run build:server-web` at hubcat's root."""
import json, os, pathlib, subprocess, sys, tempfile, time, urllib.error, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
SERVER = HERE.parent
PORT = 8791
failed = []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg, flush=True)
    if not cond:
        failed.append(msg)


def get(path, host=None, headers=False):
    """(status, content type, body), or with headers=True the headers too; `host`: the address asked for (Host), the server's own if None"""
    req = urllib.request.Request(f'http://127.0.0.1:{PORT}{path}', headers={'Host': host} if host else {})
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            got = r.status, r.headers.get('content-type', ''), r.read()
            return (*got, r.headers) if headers else got
    except urllib.error.HTTPError as e:
        got = e.code, e.headers.get('content-type', ''), e.read()
        return (*got, e.headers) if headers else got


# ---------- the product's settings, before corecat's own, after the person's ----------
from corecat import config as C, updates  # noqa: E402
from hubcat_server import __version__, cli  # noqa: E402

d = cli.defaults()
with tempfile.TemporaryDirectory() as tmp:
    c = C.load(tmp, name=cli.NAME, defaults=d)
    check(c.name == 'hubcat' and c.port == 8070 and c.tailscale_port == 10000, f"hubcat's name and ports ({c.name}, {c.port}, {c.tailscale_port})")
    check(c.db_path.name == 'hubcat.db', f"its database: hubcat.db ({c.db_path.name})")
    check(pathlib.Path(c.logo).read_text().lstrip().startswith('<svg') and pathlib.Path(c.icon).read_bytes()[:8] == b'\x89PNG\r\n\x1a\n',
          "its logo (an SVG) and tab icon (a PNG), in the package")
    check(pathlib.Path(c.preview).read_bytes()[:8] == b'\x89PNG\r\n\x1a\n', 'its link preview picture (a PNG), in the package')
    check(all(pathlib.Path(c.hub_web, p, 'index.html').is_file() for p in ('', 'hub', 'connect', 'connected', 'account')),
          f"the hub's pages for its own site, in the package ({c.hub_web}: npm run build:server-web makes them)")
    pathlib.Path(tmp, 'config.toml').write_text('port = 9123\n')
    check(C.load(tmp, name=cli.NAME, defaults=d).port == 9123, "a port in config.toml comes before hubcat's")
    os.environ['CORECAT_PORT'] = '9124'
    check(C.load(tmp, name=cli.NAME, defaults=d).port == 9124, '...and one in the environment before that')
    del os.environ['CORECAT_PORT']
    check(C.load(tmp, port=9125, name=cli.NAME, defaults=d).port == 9125, '...and the command line before all')
check(C.default_data_dir('hubcat').name == 'hubcat-server', f'its data folder: hubcat-server ({C.default_data_dir("hubcat")})')
cli.product()
check((updates.REPO, updates.PACKAGE, updates.REQUIREMENTS, updates.VERSION) == ('nda111/hubcat', 'hubcat-server', 'requirements.txt', __version__)
      and 'install.ps1 | iex' in updates.REINSTALL,
      f"its releases: nda111/hubcat's, the package hubcat-server, from its requirements.txt; on Windows, the installer again ({updates.REPO}, {updates.PACKAGE}, {updates.VERSION})")

# ---------- hubcat-server, run ----------
data = tempfile.mkdtemp()
env = {**os.environ, 'PYTHONUNBUFFERED': '1', 'CORECAT_NO_UPDATES': '1', 'CORECAT_NO_MDNS': '1', 'CORECAT_NO_TAILSCALE': '1'}
HUB = f'hub.localhost:{PORT}'  # (its own site, turned on: the hub at another name of this computer)
run = subprocess.Popen(['uv', 'run', 'hubcat-server', '--data-dir', data, '--port', str(PORT), '--site-hub', f'http://{HUB}'], cwd=SERVER, env=env,
                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
try:
    end = time.time() + 30
    while time.time() < end:
        try:
            get('/api/core/server')
            break
        except Exception:
            time.sleep(.3)
    status, kind, body = get('/api/core/hello')
    hello = json.loads(body)
    check(status == 200 and hello.get('corecat') is True, f'it answers as a corecat server (/api/core/hello: {hello})')
    status, kind, page = get('/')
    text = page.decode()
    check('hubcat' in text and 'data-nologo' not in text, "its pages: hubcat's name, and its logo")
    status, kind, icon = get('/_server/icon32.png')
    check(status == 200 and icon[:8] == b'\x89PNG\r\n\x1a\n', f"its tab icon, served ({status}, {kind})")
    status, kind, login = get('/login')
    login = login.decode()
    check('property="og:title" content="hubcat"' in login and '/_server/preview.png"' in login and 'summary_large_image' in login,
          "a link to it, shared in a chat app: hubcat's name and its preview picture (og:, twitter:)")
    status, kind, shot = get('/_server/preview.png')
    check(status == 200 and shot[:8] == b'\x89PNG\r\n\x1a\n', f'its preview picture, served ({status}, {kind})')
    check(pathlib.Path(data, 'hubcat.db').exists(), 'its database in the data folder: hubcat.db')

    # (its own site: the hub's pages at the hub's address, the server's as ever at its own)
    status, kind, page = get('/connect/', host=HUB)
    check(status == 200 and 'text/html' in kind and b'<div id="root">' in page and b'/assets/' in page,
          f"its own site: the hub's pages at the hub's address ({status}, {kind})")
    status, kind, page = get('/', host=HUB)
    check(status == 200 and b'id="root"' in page and b'data-nologo' not in page, "...its app list at /, not the server's own page")
    status, kind, page, hs = get('/hub/', host=HUB, headers=True)
    check(status == 200 and 'frame-ancestors' in (hs.get('content-security-policy') or ''),
          f"...its iframe (/hub/), to be framed by the site's apps only ({hs.get('content-security-policy')})")
    status, kind, body = get('/_corecat/site.json', host=HUB)
    site = json.loads(body) if status == 200 else {}
    check(site.get('hub') == f'http://{HUB}', f"...what the site is, for the pages to read (site.json: {site})")
    status, kind, body = get('/api/core/hello', host=HUB)
    check(status != 200 or b'"corecat"' not in body, f"...and the server's API not at the hub's address ({status})")
    status, kind, body = get('/api/core/hello')
    check(status == 200 and json.loads(body).get('corecat') is True, "...while at the server's own address, the API as ever")

    # ---------- `hubcat`: looking after it (corecat's manage), on the same data folder and port ----------
    def hubcat(*args):
        r = subprocess.run(['uv', 'run', 'hubcat', '--data-dir', data, '--lang', 'en', *args], cwd=SERVER, text=True, capture_output=True,
                           env={**env, 'CORECAT_PORT': str(PORT)}, timeout=60)
        return r.returncode, r.stdout + r.stderr
    code, out = hubcat('status', '--json')
    s = json.loads(out) if code == 0 else {}
    names = {a['name']: a for a in s.get('apps', [])}
    check(s.get('name') == 'hubcat' and s.get('version') == __version__ and s.get('server', {}).get('running') is True
          and s.get('server', {}).get('product') == __version__,
          f"hubcat status --json: hubcat {__version__}, running here ({ {k: s.get(k) for k in ('name', 'version', 'server')} })")
    check({'tabcat', 'pdfcat', 'bibcat', 'dbcat', 'askcat'} <= set(names) and all(a['state'] == 'on' for a in names.values()),
          f"...with the apps it bundles, all on ({ {n: (a['version'], a['state']) for n, a in names.items()} })")
    hubcat('apps', 'off', 'bibcat')
    def apps_said():
        return set(json.loads(get('/api/core/hello')[2]).get('apps', {}))
    end = time.time() + 5
    while 'bibcat' in apps_said() and time.time() < end:
        time.sleep(.3)
    status = get('/api/bibcat/files')[0]
    check('bibcat' not in apps_said() and {'tabcat', 'pdfcat'} <= apps_said() and status == 503,
          f"hubcat apps off bibcat: gone from hello within seconds, the others still there, its API 503 ({sorted(apps_said())}, {status})")
    check(json.loads(hubcat('status', '--json')[1])['apps'] and
          next(a for a in json.loads(hubcat('status', '--json')[1])['apps'] if a['name'] == 'bibcat')['state'] == 'off', "...and status says it's off")
    hubcat('apps', 'on', 'bibcat')
    end = time.time() + 5
    while 'bibcat' not in apps_said() and time.time() < end:
        time.sleep(.3)
    check('bibcat' in apps_said() and get('/api/bibcat/files')[0] == 401, "hubcat apps on bibcat: back in hello, its API as before (401 signed out)")
finally:
    run.terminate()
    out = run.communicate(timeout=10)[0]
check('hubcat-server: data in' in out and f':{PORT}' in out, f'it says what it is and where ({out.strip().splitlines()[0] if out.strip() else ""})')
check(f'its own site: the hub at http://{HUB}' in out and 'no hub pages given' not in out, "...and its own site's hub, with its pages")

print('all passed' if not failed else f'{len(failed)} failed')
sys.exit(1 if failed else 0)
