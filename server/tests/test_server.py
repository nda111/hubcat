"""hubcat-server: what makes corecat's server hubcat's (hubcat_server/cli.py), and that it runs as such.

Run from server/: uv run python tests/test_server.py   (on port 8791, a data folder of its own; stopped at the end)"""
import json, os, pathlib, subprocess, sys, tempfile, time, urllib.error, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
SERVER = HERE.parent
PORT = 8791
failed = []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg, flush=True)
    if not cond:
        failed.append(msg)


def get(path):
    with urllib.request.urlopen(f'http://127.0.0.1:{PORT}{path}', timeout=5) as r:
        return r.status, r.headers.get('content-type', ''), r.read()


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
    pathlib.Path(tmp, 'config.toml').write_text('port = 9123\n')
    check(C.load(tmp, name=cli.NAME, defaults=d).port == 9123, "a port in config.toml comes before hubcat's")
    os.environ['CORECAT_PORT'] = '9124'
    check(C.load(tmp, name=cli.NAME, defaults=d).port == 9124, '...and one in the environment before that')
    del os.environ['CORECAT_PORT']
    check(C.load(tmp, port=9125, name=cli.NAME, defaults=d).port == 9125, '...and the command line before all')
check(C.default_data_dir('hubcat').name == 'hubcat-server', f'its data folder: hubcat-server ({C.default_data_dir("hubcat")})')
cli.product()
check((updates.REPO, updates.PACKAGE, updates.SUBDIRECTORY, updates.VERSION) == ('nda111/hubcat', 'hubcat-server', 'server', __version__),
      f"its releases: nda111/hubcat's, the package hubcat-server in server/ ({updates.REPO}, {updates.PACKAGE}, {updates.VERSION})")

# ---------- hubcat-server, run ----------
data = tempfile.mkdtemp()
env = {**os.environ, 'PYTHONUNBUFFERED': '1', 'CORECAT_NO_UPDATES': '1', 'CORECAT_NO_MDNS': '1', 'CORECAT_NO_TAILSCALE': '1'}
run = subprocess.Popen(['uv', 'run', 'hubcat-server', '--data-dir', data, '--port', str(PORT)], cwd=SERVER, env=env,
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
finally:
    run.terminate()
    out = run.communicate(timeout=10)[0]
check('hubcat-server: data in' in out and f':{PORT}' in out, f'it says what it is and where ({out.strip().splitlines()[0] if out.strip() else ""})')

print('all passed' if not failed else f'{len(failed)} failed')
sys.exit(1 if failed else 0)
