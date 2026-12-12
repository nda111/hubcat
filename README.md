<p align="center"><picture>
<source media="(prefers-color-scheme: dark)" srcset="brand/hubcat-dark.svg">
<img src="brand/hubcat.svg" width="96" alt="">
</picture></p>

<h1 align="center">hubcat</h1>

<p align="center">
Your own server for the CSW Studio apps.<br>
One account for tabcat, pdfcat and bibcat, their data on a computer of yours, and the hub that connects them.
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

<p align="center"><img src="brand/screenshot.png" width="860" alt="hubcat.ghyeok.com: the CSW Studio apps, each with where it works, and links to open it or see its code"></p>

---

The CSW Studio apps work on their own, right in your browser. hubcat lets them share one server of yours: connect it once,
and every app keeps its data there under one account, on all your devices, and the apps pass work to one another.

It has two parts:

- **The hub**, at [hubcat.ghyeok.com](https://hubcat.ghyeok.com): the apps' front page, and where your browser connects your
  server. Every app's page asks the server through it, so the token stays with the hub and no app's page ever sees it.
- **hubcat server**, which you run: [corecat](https://github.com/nda111/corecat)'s server core with each app as a plugin. It
  holds the accounts and the data. The apps are opened at `*.ghyeok.com`; or, if you turn on the server's
  [own site](server/README.md#your-own-site), it serves the hub and the apps' pages at your own domain too.

It's one of the CSW Studio family: [tabcat](https://github.com/nda111/tabcat) keeps your tabs,
[pdfcat](https://github.com/nda111/pdfcat) reads and edits PDFs, [bibcat](https://github.com/nda111/bibcat) keeps your papers.

## Getting started

**Run a server** on a computer of yours (a desktop, a NAS, a small server). With Docker:

```sh
docker run -d --name hubcat --hostname hubcat --restart unless-stopped \
  -p 127.0.0.1:8070:8070 -v hubcat-data:/data ghcr.io/nda111/hubcat-server
```

Open `http://localhost:8070` on that computer and make the first account (the admin). To reach it from your other devices,
put HTTPS in front: Tailscale (set up from the server's admin page) or a reverse proxy of your own. More in
[server/README.md](server/README.md) and [server/DOCKER.md](server/DOCKER.md).

**Connect it** in any CSW Studio app (*Connect a server*), or at [hubcat.ghyeok.com](https://hubcat.ghyeok.com/#connection):
give its address, sign in, and allow the connection. One connection is enough for every app in that browser.

If your server is on your home network or your tailnet, the browser asks once for each app whether it may reach local
devices: allow it.

## What's here

| Folder | What |
|---|---|
| `web/` | hubcat.ghyeok.com: the apps, connecting a server, docs and privacy (React, `@corecat/ui`), and `/hub/`, the hidden page every app puts in (`@corecat/client` only, built apart) |
| `server/` | `hubcat-server`: corecat's server as hubcat (its name, logo, port 8070, Tailscale port 10000, releases), and the Docker image `ghcr.io/nda111/hubcat-server` |
| `brand/` | The logos and icons, and `make.py`, which makes them: CSW Studio's for the site, hubcat's own for the server |

## Working on it

corecat's folder sits beside this one (`../corecat`): the site and the server take corecat's from there. Python is managed
with [uv](https://docs.astral.sh/uv/); `uv sync` here puts Node.js, npm and Playwright in `.venv`.

```sh
uv sync && export PATH=$PWD/.venv/bin:$PATH && npm install
npm run dev                    # the site at http://localhost:8780
npm run typecheck
npm run build                  # web/dist: the site, with /hub/ built apart
npm run test:web               # the site in Chromium against hubcat's server: web/test/e2e.py, web/test/lna.py

cd server && uv sync
uv run hubcat-server --data-dir /tmp/hubcat-try --port 8795
uv run python tests/test_server.py

uv run python brand/make.py    # the logos and icons again (from hubcat's folder)
```

- `main` is published to hubcat.ghyeok.com by `.github/workflows/pages.yml`.
- `.github/workflows/release.yml` builds and tests the server's wheel and image (run by hand), and publishes them for a
  `vX.Y.Z` tag.
- The site's pages carry their Content-Security-Policy as a `<meta>` (GitHub Pages sets no headers). A `<meta>` can't say
  `frame-ancestors`, so `/hub/` answers only the apps' own origins, and the other pages show nothing inside a frame.

## Licence

[AGPL-3.0-only](LICENSE).
