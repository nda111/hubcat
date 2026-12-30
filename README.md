<p align="center"><picture>
<source media="(prefers-color-scheme: dark)" srcset="brand/hubcat-dark.svg">
<img src="brand/hubcat.svg" width="96" alt="">
</picture></p>

<h1 align="center">hubcat</h1>

<p align="center">
Your own server for the CSW Studio apps.<br>
One account for tabcat, pdfcat, bibcat, dbcat and askcat, their data on a computer of yours, and the hub that connects them.
</p>

<p align="center">
<a href="https://github.com/nda111/hubcat/releases/latest"><img src="https://img.shields.io/github/v/release/nda111/hubcat?label=release&logo=github&color=000000" alt="Latest release"></a>
<a href="https://hubcat.ghyeok.com/"><img src="https://img.shields.io/website?url=https%3A%2F%2Fhubcat.ghyeok.com%2F&label=hubcat.ghyeok.com&color=000000" alt="The hub"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/nda111/hubcat?color=000000" alt="Licence: AGPL-3.0"></a>
</p>

<p align="center">
<a href="https://hubcat.ghyeok.com/"><b>Open the hub</b></a> ·
<a href="server/README.md"><b>Run your own server</b></a> ·
<a href="https://github.com/nda111/hubcat/issues">Report a problem</a>
</p>

<p align="center"><picture>
<source media="(prefers-color-scheme: dark)" srcset="brand/screenshot-dark.png">
<img src="brand/screenshot.png" width="860" alt="hubcat.ghyeok.com: the CSW Studio apps, each with where it works, and links to open it or see its code">
</picture></p>

---

The CSW Studio apps work on their own, right in your browser. hubcat lets them share one server of yours: connect it once,
and every app keeps its data there under one account, on all your devices, and the apps pass work to one another.

It's one of the CSW Studio family: [tabcat](https://github.com/nda111/tabcat) keeps your tabs,
[pdfcat](https://github.com/nda111/pdfcat) reads and edits PDFs, [bibcat](https://github.com/nda111/bibcat) keeps your papers,
[dbcat](https://github.com/nda111/dbcat) has your files, [askcat](https://github.com/nda111/askcat) asks the models you choose, and [corecat](https://github.com/nda111/corecat) is what they share.

## What's in it

It has two parts:

- **The hub**, at [hubcat.ghyeok.com](https://hubcat.ghyeok.com): the apps' front page, and where your browser connects your
  server. Every app's page asks the server through it, so the token stays with the hub and no app's page ever sees it.
- **hubcat server**, which you run: [corecat](https://github.com/nda111/corecat)'s server core with each app as a plugin. It
  holds the accounts and the data. The apps are opened at `*.ghyeok.com`; or, if you turn on the server's
  [own site](server/README.md#your-own-site), it serves the hub and the apps' pages at your own domain too.

In this repository:

| Folder | What |
|---|---|
| `web/` | hubcat.ghyeok.com: the apps, connecting a server, docs and privacy (React, `@corecat/ui`), and `/hub/`, the hidden page every app puts in (`@corecat/client` only, built apart) |
| `server/` | `hubcat-server`: corecat's server as hubcat (its name, logo, port 8070, Tailscale port 10000, releases) with the apps' plugins, the Docker image `ghcr.io/nda111/hubcat-server`, and the installers (`server/install`) |
| `brand/` | The logos and icons, and `make.py`, which makes them: CSW Studio's for the site, hubcat's own for the server |

## Getting started

**Run a server** on a computer of yours (a desktop, a NAS, a small server). The apps come with it: every released app's
plugin is in each hubcat release (a new app, or a new version of one, comes in the next hubcat release after the app's own;
today: tabcat, pdfcat, bibcat, dbcat and askcat). Three ways, as on [hubcat.ghyeok.com](https://hubcat.ghyeok.com/docs/):

- **Installer.** It installs the server with [uv](https://docs.astral.sh/uv/) (which brings its own Python), starts it now
  and whenever you sign in, and opens it. To update: the admin page's button (Linux, macOS), or run it again (any system).

  ```sh
  # Linux, macOS
  curl -LsSf https://github.com/nda111/hubcat/releases/latest/download/install.sh | sh
  ```
  ```powershell
  # Windows (PowerShell)
  irm https://github.com/nda111/hubcat/releases/latest/download/install.ps1 | iex
  ```

- **Docker** ([server/DOCKER.md](server/DOCKER.md)):

  ```sh
  docker run -d --name hubcat --hostname hubcat --restart unless-stopped \
    -p 127.0.0.1:8070:8070 -v hubcat-data:/data ghcr.io/nda111/hubcat-server
  ```

- **Python** 3.11 or later, from the newest release's wheels (the server and the apps in it; each release lists their
  exact addresses in its `requirements.txt`):

  ```sh
  pip install -r https://github.com/nda111/hubcat/releases/latest/download/requirements.txt
  hubcat-server
  ```

Then open `http://localhost:8070` on that computer and make the first account (the admin). To look after it there (its apps
and versions, turning an app off for a while, updates, starting and stopping it), run `hubcat` ([more](server/README.md#looking-after-it-hubcat)). To reach it from your other
devices, put HTTPS in front: Tailscale (set up from the server's admin page) or a reverse proxy of your own. More in
[server/README.md](server/README.md).

**Connect it** in any CSW Studio app (*Connect a server*), or at [hubcat.ghyeok.com](https://hubcat.ghyeok.com/#connection):
give its address, sign in, and allow the connection. One connection is enough for every app in that browser.

If your server is on your home network or your tailnet, the browser asks once for each app whether it may reach local
devices: allow it.

## Working on it

The site and the server take corecat, and the server each app's plugin, from their GitHub releases' files (`web/package.json`,
`server/pyproject.toml`): moved on as they release. To try a sibling folder's unreleased work, point at it locally and put
the URL back before committing. Python is managed with [uv](https://docs.astral.sh/uv/); `uv sync` here puts Node.js, npm and
Playwright in `.venv`.

```sh
uv sync && export PATH=$PWD/.venv/bin:$PATH && npm install
npm run dev                    # the site at http://localhost:8780
npm run typecheck
npm run build                  # web/dist: the site, with /hub/ built apart
npm run test:web               # the site in Chromium against hubcat's server: web/test/e2e.py, web/test/lna.py

cd server && uv sync
uv run hubcat-server --data-dir /tmp/hubcat-try --port 8795
uv run python tests/test_server.py
uv run python wheels.py        # server/dist: a release's wheels (after npm run build:server-web)

uv run python brand/make.py    # the logos and icons again (from hubcat's folder)
```

- `main` is published to hubcat.ghyeok.com by `.github/workflows/pages.yml`.
- `.github/workflows/release.yml` builds the wheels, the image and the installers, and tries each installer on Linux, macOS
  and Windows (run by hand). For a `vX.Y.Z` tag it publishes them: the installers, the wheels and their `requirements.txt`
  on the release, the image on GHCR. (Not on PyPI for now.)
- `.github/workflows/follow-apps.yml` follows the apps: every hour it looks for a newer release of each app it bundles
  (`server/follow.py`). One it can take as it is (in hubcat's range for it, on the corecat hubcat pins) becomes a hubcat patch
  release by itself: pinned, tested, a CHANGELOG section, the tag, and release.yml. A new major, a newer corecat, or hubcat's
  own unreleased server changes open an issue instead: those are released by hand.
- The site's pages carry their Content-Security-Policy as a `<meta>` (GitHub Pages sets no headers). A `<meta>` can't say
  `frame-ancestors`, so `/hub/` answers only the apps' own origins, and the other pages show nothing inside a frame.

## Licence

© 2026 Yu Geunhyeok. [AGPL-3.0-only](LICENSE).

The site and the server's own pages carry corecat's fonts, Archivo and Pretendard, under the SIL Open Font License 1.1 (their
licences beside them, in [corecat's `ui/src/fonts/`](https://github.com/nda111/corecat/tree/main/ui/src/fonts)).
