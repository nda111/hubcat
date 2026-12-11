# hubcat

The CSW Studio hub: one common server that holds every app as a plugin, and the static site at
[hubcat.ghyeok.com](https://hubcat.ghyeok.com). Work in progress. AGPL-3.0-only.

| Folder | What |
|---|---|
| `web/` | hubcat.ghyeok.com: the app list, `/connect`, `/connected`, `/account`, `/privacy`, `/docs` (React, `@corecat/ui`), and `/hub/`, the iframe every app page puts in (`@corecat/client/hub` only, built apart) |
| `server/` | `hubcat-server`: corecat's server core as hubcat (name, logo, port 8070, Tailscale port 10000, releases), with the apps' plugins once they're made. Docker image `ghcr.io/nda111/hubcat-server`. See [server/README.md](server/README.md) |
| `brand/` | `make.py` makes the logos and icons: CSW Studio's (`CSW-Studio-v2.svg` → `logo.svg`, the site's), hubcat's own (`cat-network.svg` → `hubcat.svg` and `hubcat/` icons: the server's pages, installers, image), and corecat's for the site (from `../corecat/brand`) |

## Working on it

corecat's folder sits beside this one (`../corecat`): the site takes `@corecat/ui` and `@corecat/client` from there.

```sh
uv sync                        # Node.js, npm and Playwright, in .venv
export PATH=$PWD/.venv/bin:$PATH
npm install
npm run dev                    # http://localhost:8780
npm run typecheck
npm run build                  # web/dist: the site, with /hub/ built apart
npm run test:web               # the site in Chromium against hubcat's server: web/test/e2e.py (screenshots to .claude/shots/),
                               # web/test/lna.py (whose local network permission the hub's requests use)
uv run python brand/make.py    # the logo and icons again
```

`main` is published to hubcat.ghyeok.com by `.github/workflows/pages.yml`, which checks out corecat beside hubcat to build.
`.github/workflows/release.yml` builds and tests the server's wheel and image (run by hand), and publishes them for a `vX.Y.Z` tag.

The server: `cd server && uv sync && uv run python tests/test_server.py` (see [server/README.md](server/README.md)).

The pages carry their Content-Security-Policy as a `<meta>` when built (GitHub Pages sets no headers). A `<meta>` can't say
`frame-ancestors`: `/hub/` answers only the apps' own origins, and the other pages show nothing inside a frame.
