"""The wheels a hubcat release is made of, in server/dist: hubcat-server's own, built here, and the ones it bundles (corecat's
server and each app's plugin), downloaded from the release URLs pyproject.toml pins in [tool.uv.sources].

Run from server/, after `npm run build:server-web` at hubcat's root (the hub's pages for its own site, in the package):
    uv run python wheels.py
The Docker image is built from that folder (docker build -f Dockerfile dist), release.yml attaches the same files to the
release and puts them on PyPI, and the installers install them."""
import pathlib, shutil, subprocess, sys, tomllib, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
DIST = HERE / 'dist'


def pinned() -> dict[str, str]:
    """{package: its wheel's URL}, from pyproject.toml"""
    sources = tomllib.loads((HERE / 'pyproject.toml').read_text())['tool']['uv']['sources']
    return {name: s['url'] for name, s in sources.items()}


def main():
    if not (HERE / 'hubcat_server' / 'web' / 'index.html').exists():
        sys.exit("no hub pages in the package: run `npm run build:server-web` at hubcat's root first")
    shutil.rmtree(DIST, ignore_errors=True)
    subprocess.run(['uv', 'build', '--wheel', '-o', str(DIST)], cwd=HERE, check=True)
    for name, url in pinned().items():
        to = DIST / url.rsplit('/', 1)[1]
        print(f'{name}: {url}', flush=True)
        with urllib.request.urlopen(url, timeout=60) as r, open(to, 'wb') as f:
            shutil.copyfileobj(r, f)
    print('\n'.join(sorted(p.name for p in DIST.glob('*.whl'))))


if __name__ == '__main__':
    main()
