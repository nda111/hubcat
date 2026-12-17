"""The wheels a hubcat release is made of, in server/dist: hubcat-server's own, built here, and the ones it bundles (corecat's
server and each app's plugin), downloaded from the release URLs pyproject.toml pins in [tool.uv.sources].

Run from server/, after `npm run build:server-web` at hubcat's root (the hub's pages for its own site, in the package):
    uv run python wheels.py
The Docker image is built from that folder (docker build -f Dockerfile dist), and release.yml attaches the same files to the
release, with requirements.txt: each wheel's exact address on that release, which the installers and `pip install -r` install
from (never by name from PyPI, where these names aren't ours yet). requirements-local.txt says the same of the files here
(HUBCAT_REQUIREMENTS=dist/requirements-local.txt sh install/install.sh: the installer, tried on them)."""
import hashlib, json, pathlib, shutil, subprocess, sys, tomllib, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
DIST = HERE / 'dist'
REPO = 'nda111/hubcat'


def version() -> str:
    """The repository's one version (its root package.json), as the release's tag has it"""
    return json.loads((HERE.parent / 'package.json').read_text())['version']


def pinned() -> dict[str, str]:
    """{package: its wheel's URL}, from pyproject.toml"""
    sources = tomllib.loads((HERE / 'pyproject.toml').read_text())['tool']['uv']['sources']
    return {name: s['url'] for name, s in sources.items()}


def locked() -> dict[str, str]:
    """{package: its wheel's sha256}, from uv.lock: what was locked is what was tested"""
    out = {}
    for p in tomllib.loads((HERE / 'uv.lock').read_text())['package']:
        for w in p.get('wheels', []):
            if p['source'].get('url') and w.get('hash', '').startswith('sha256:'):
                out[p['name']] = w['hash'].removeprefix('sha256:')
    return out


def main():
    if not (HERE / 'hubcat_server' / 'web' / 'index.html').exists():
        sys.exit("no hub pages in the package: run `npm run build:server-web` at hubcat's root first")
    shutil.rmtree(DIST, ignore_errors=True)
    subprocess.run(['uv', 'build', '--wheel', '-o', str(DIST)], cwd=HERE, check=True)
    sums = locked()
    for name, url in pinned().items():
        to = DIST / url.rsplit('/', 1)[1]
        print(f'{name}: {url}', flush=True)
        with urllib.request.urlopen(url, timeout=60) as r, open(to, 'wb') as f:
            shutil.copyfileobj(r, f)
        # (a release's file can be put in another's place after it was locked and tested)
        if hashlib.sha256(to.read_bytes()).hexdigest() != sums.get(name):
            to.unlink()
            sys.exit(f"{name}: the file at {url} isn't the one in uv.lock. Nothing is released with it: look at that release first.")
    wheels = sorted(DIST.glob('*.whl'))
    name = lambda w: w.name.split('-')[0].replace('_', '-')
    base = f'https://github.com/{REPO}/releases/download/v{version()}/'
    (DIST / 'requirements.txt').write_text(''.join(f'{name(w)} @ {base}{w.name}\n' for w in wheels))
    (DIST / 'requirements-local.txt').write_text(''.join(f'{name(w)} @ {w.as_uri()}\n' for w in wheels))
    print((DIST / 'requirements.txt').read_text(), end='')


if __name__ == '__main__':
    main()
