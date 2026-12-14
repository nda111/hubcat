"""Following the apps: is there a newer release of an app hubcat bundles that it can take as it is? Run by
.github/workflows/follow-apps.yml (every hour, or by hand), from server/:

    uv run --with packaging python follow.py            # what it would do (nothing changes)
    uv run --with packaging python follow.py --apply    # pyproject.toml pinned to them, and the CHANGELOG's new section

An app's plugin (in [tool.uv.sources], from its GitHub release) is moved to the app's newest release when:
  - that release has its plugin's wheel;
  - its version is in hubcat's range for it (`bibcat-server>=2,<3`: a new major is a person's call);
  - the corecat it asks for (its wheel's Requires-Dist) includes the corecat hubcat pins (a newer corecat is a person's call too).
Otherwise it's "held", with why: the workflow opens an issue for it and releases nothing for that app. corecat itself, and
hubcat's own code, are never moved here.

GH_TOKEN (or GITHUB_TOKEN) is used for GitHub's API if it's set (a higher rate limit). What it found is printed as JSON:
{"moved": [{"app", "from", "to", "url", "notes"}], "held": [{"app", "version", "why"}]}.
"""
import io
import json
import os
import re
import sys
import tomllib
import urllib.request
import zipfile
from datetime import date
from pathlib import Path

from packaging.requirements import Requirement
from packaging.version import Version

HERE = Path(__file__).parent
PYPROJECT = HERE / 'pyproject.toml'
CHANGELOG = HERE.parent / 'CHANGELOG.md'
PACKAGE = HERE.parent / 'package.json'
NOT_APPS = {'corecat-server', 'hubcat-server'}
URL = re.compile(r'^https://github\.com/(?P<owner>[^/]+)/(?P<repo>[^/]+)/releases/download/v(?P<version>[^/]+)/(?P<file>[^/]+\.whl)$')


def get(url: str, raw: bool = False):
    request = urllib.request.Request(url, headers={'Accept': 'application/vnd.github+json', 'User-Agent': 'hubcat-follow-apps'})
    token = os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN')
    if token and url.startswith('https://api.github.com/'):
        request.add_header('Authorization', f'Bearer {token}')
    with urllib.request.urlopen(request, timeout=60) as r:
        data = r.read()
    return data if raw else json.loads(data)


def wheel_needs(wheel: bytes, name: str) -> Requirement | None:
    """What a wheel asks of `name` (its METADATA's Requires-Dist), or None if nothing"""
    with zipfile.ZipFile(io.BytesIO(wheel)) as z:
        meta = next(n for n in z.namelist() if n.endswith('.dist-info/METADATA'))
        for line in z.read(meta).decode().splitlines():
            if line.startswith('Requires-Dist:'):
                req = Requirement(line.split(':', 1)[1].strip())
                if req.name == name and not req.marker:
                    return req
    return None


def look() -> tuple[list[dict], list[dict]]:
    project = tomllib.loads(PYPROJECT.read_text())
    ranges = {r.name: r for r in map(Requirement, project['project']['dependencies'])}
    sources = project['tool']['uv']['sources']
    corecat = Version(URL.match(sources['corecat-server']['url'])['version'])
    moved, held = [], []
    for name, source in sources.items():
        if name in NOT_APPS:
            continue
        pinned = URL.match(source['url'])
        app, now = pinned['repo'], Version(pinned['version'])
        latest = get(f"https://api.github.com/repos/{pinned['owner']}/{app}/releases/latest")
        newest = Version(latest['tag_name'].removeprefix('v'))
        if newest <= now:
            continue
        stem = name.replace('-', '_')
        wheel = next((a for a in latest['assets'] if re.fullmatch(rf'{stem}-{re.escape(str(newest))}-py3-none-any\.whl', a['name'])), None)
        if not wheel:
            held.append({'app': app, 'version': str(newest), 'why': f'its release has no {stem} wheel for {newest}'})
            continue
        if newest not in ranges[name].specifier:
            held.append({'app': app, 'version': str(newest), 'why': f'{newest} is outside hubcat\'s range for it ({ranges[name]}): a new major is bundled by hand'})
            continue
        needs = wheel_needs(get(wheel['browser_download_url'], raw=True), 'corecat-server')
        if needs and corecat not in needs.specifier:
            held.append({'app': app, 'version': str(newest), 'why': f'it needs {needs}, and hubcat pins corecat {corecat}: moving corecat is done by hand'})
            continue
        moved.append({'app': app, 'name': name, 'from': str(now), 'to': str(newest), 'url': wheel['browser_download_url'],
                      'notes': latest['html_url']})
    return moved, held


def apply(moved: list[dict], version: str) -> None:
    """pyproject.toml pinned to the moved apps' wheels, and the CHANGELOG's section for `version` (hubcat's next)"""
    text = PYPROJECT.read_text()
    for m in moved:
        text, n = re.subn(rf'^({re.escape(m["name"])} = {{ url = ")[^"]+(" }})$', rf'\g<1>{m["url"]}\g<2>', text, flags=re.M)
        assert n == 1, m['name']
    PYPROJECT.write_text(text)
    project = tomllib.loads(text)
    pins = {n: URL.match(s['url']) for n, s in project['tool']['uv']['sources'].items() if n != 'hubcat-server'}
    bundled = ', '.join(f"**{p['repo']} {p['version']}**" for n, p in pins.items() if n != 'corecat-server')
    lines = [f'## {version} ({date.today().isoformat()})', '',
             f"**hubcat server** (now with {bundled}, on **corecat {pins['corecat-server']['version']}**)"]
    lines += [f"- {m['app']} {m['to']} (was {m['from']}): [what changed]({m['notes']})." for m in moved]
    lines += ['- Nothing else changed: this release only brings the newer apps.', '', '']
    log = CHANGELOG.read_text()
    first = log.index('\n## ') + 1
    CHANGELOG.write_text(log[:first] + '\n'.join(lines) + log[first:])


if __name__ == '__main__':
    moved, held = look()
    if '--apply' in sys.argv and moved:
        version = sys.argv[sys.argv.index('--version') + 1]
        apply(moved, version)
    print(json.dumps({'moved': moved, 'held': held}))
