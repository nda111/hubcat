# hubcat server

Your own server for the CSW Studio apps (tabcat, pdfcat, bibcat, dbcat, askcat): one account for all of them, their data on a computer of
yours, and the apps passing work to one another. The apps are opened at `*.ghyeok.com`, and reach this server through the
hub at [hubcat.ghyeok.com](https://hubcat.ghyeok.com); or, if you turn on its [own site](#your-own-site), at addresses of
yours too.

It's [corecat](https://github.com/nda111/corecat)'s server core with hubcat's name, logo and settings, and the apps' plugins.

## The apps in it

Every released app's plugin comes with each hubcat release, whichever way it's installed: nothing to add by hand. A new app,
or a new version of one, comes in the next hubcat release after the app's own. Today: **tabcat**, **pdfcat**, **bibcat** and **dbcat**. Each release's
[CHANGELOG](../CHANGELOG.md) says which version of each app (and of corecat) it bundles; the admin page lists the apps running.

## Install and run it

Three ways, the same server in each:

- **Installer** (Linux, macOS, Windows): installs it with [uv](https://docs.astral.sh/uv/), which brings its own Python;
  starts it now and whenever you sign in (a systemd user service, a launchd agent, a scheduled task: no administrator
  needed); opens `http://localhost:8070`.

  ```sh
  curl -LsSf https://github.com/nda111/hubcat/releases/latest/download/install.sh | sh   # Linux, macOS (a terminal)
  irm https://github.com/nda111/hubcat/releases/latest/download/install.ps1 | iex                     # Windows (PowerShell)
  ```

  Run it again to update. To remove it (the data stays): `sh install.sh uninstall`, or `install.ps1 -Uninstall`. On Linux,
  to keep it running while you're signed out: `loginctl enable-linger $USER`.
- **Docker**: see [DOCKER.md](DOCKER.md).
- **Python** (3.11 or later), from a release's wheels: its `requirements.txt` gives each one's exact address on it (the
  server, corecat's server and each app's plugin). The newest release:

  ```sh
  pip install -r https://github.com/nda111/hubcat/releases/latest/download/requirements.txt
  hubcat-server            # http://127.0.0.1:8070
  ```

  Another release: `https://github.com/nda111/hubcat/releases/download/vX.Y.Z/requirements.txt`. (Not on PyPI for now:
  `pip install hubcat-server` by name gets nothing of ours.)

Open it on the same computer and make the first account (the admin). To reach it from your other devices with HTTPS, use
Tailscale (the admin page sets up `tailscale serve` on port 10000) or a reverse proxy of your own (`--public-url`).

Everything it keeps is in its data folder: `~/.local/share/hubcat-server` (Windows: `%LOCALAPPDATA%\hubcat-server`), or
`--data-dir`. `hubcat-server --help` lists the rest (resetting a password, making an admin again...).

## Updating

When a newer hubcat is out, the admin page's version row says so. Each way updates to the new release's own wheels:

- **Installer, Linux and macOS; Python (pip):** the admin page's *Update and restart*, opened on the server's computer. Or
  run the installer again (`pip install --upgrade -r` the new `requirements.txt`).
- **Installer, Windows:** run the installer again (Windows won't replace a running server's files, so the page says so).
- **Docker:** pull the new image and make the container again ([DOCKER.md](DOCKER.md#updating)).

The data stays, whichever way.

## Looking after it: `hubcat`

The installers (and pip) put a second command beside `hubcat-server`: **`hubcat`**, for the server's own computer. In a terminal
it opens a menu (arrow keys, Enter; Esc or q to go back) under a summary: whether the server runs, hubcat's and corecat's
versions, how it was installed, and each app with its version and whether it's on.

- **Apps:** turn one off for a while, or on again. The running server sees it within a second; nothing of the app's data is
  deleted. The admin page has the same switch.
- **Updates:** a newer hubcat, and installing it where the admin page could (else how: Docker's pull, Windows's installer).
  Each app's newest release too: it comes with the next hubcat release, which follows the apps by itself.
- **The server:** start, stop, restart, and the last lines of its log, as its installer runs it (systemd on Linux, launchd on
  macOS, Task Scheduler on Windows; on Windows it keeps no log).
- **Repairs:** reset a password, make an admin, reset two-step sign-in.

Without a terminal (a script, `docker exec` without `-t`), one thing at a time:

```sh
hubcat status [--json]
hubcat apps                 # hubcat apps off bibcat, hubcat apps on bibcat
hubcat update [--check]
hubcat start | stop | restart | logs
```

`hubcat-server` with nothing after it still runs the server, as the installers' services start it. In Docker:
`docker exec -it hubcat hubcat`.

## Settings

hubcat's own defaults (in `hubcat_server/cli.py`): port **8070**, Tailscale port **10000**, hubcat's logo. Anything you say
comes first: the command line (`--port 9000`), the environment (`CORECAT_PORT=9000`), or `config.toml` in the data folder
(`port = 9000`).

## Your own site

To open the hub and the apps at your own domain, not only at `*.ghyeok.com`, give the server the addresses they take. It then
serves the hub's pages (hubcat.ghyeok.com's, in this package) and each app's pages (in its plugin), choosing by the address
the browser asked for, and keeps its API and its own pages at its own address.

```toml
# config.toml, in the data folder
[site]
hub = "https://hub.example.com"
apps = { tabcat = "https://tabcat.example.com" }
```

or `--site-hub https://hub.example.com --site-app tabcat=https://tabcat.example.com` (`--site-app` again for each app), or
`CORECAT_SITE_HUB` and `CORECAT_SITE_APPS=tabcat=https://tabcat.example.com,pdfcat=...`.

- **One site.** The hub and the apps must be subdomains of one domain, or ports of one host. An app's page holds the hub in
  a hidden frame, and the browser keeps that frame's storage (the connection) apart when it's from another site.
- **Addresses of their own.** The hub, each app and the server itself each need a different address. The hub's address is
  taken as a hub (no need to add it to the hubs allowed).
- **The extension.** On a site of yours, an app asks once to let the extension in there (Chrome asks you to allow it). Until
  then the app works without the extension's parts (open tabs, saving the current page).

Two ways to send those addresses to the one server:

**Subdomains, through a reverse proxy.** Each name to the server, the name passed on (Caddy does it as is):

```caddyfile
hub.example.com, tabcat.example.com, pdfcat.example.com, bibcat.example.com, dbcat.example.com, server.example.com {
    reverse_proxy 127.0.0.1:8070
}
```

with `public_url = "https://server.example.com"` for the server's own address.

**Ports of one host, through `tailscale serve`.** Each HTTPS port to the server's one port:

```sh
tailscale serve --bg --https=10000 http://127.0.0.1:8070   # the hub
tailscale serve --bg --https=10011 http://127.0.0.1:8070   # tabcat
tailscale serve --bg --https=10010 http://127.0.0.1:8070   # the server itself
hubcat-server --tailscale-port 10010 \
  --site-hub https://myhost.tailnet.ts.net:10000 --site-app tabcat=https://myhost.tailnet.ts.net:10011
```

(the server's own Tailscale port moved off 10000, which the hub takes.) Without the hub's pages (a build of the package
without them), the hub's address says so.

## Working on it

The server takes corecat's server and each app's plugin from their GitHub releases' wheels (`[tool.uv.sources]` in
`pyproject.toml`); the wheel itself only says the ranges (`corecat-server>=1.6,<2`, `tabcat-server>=2,<3`, `pdfcat-server>=2,<3`, `bibcat-server>=2,<3`, `dbcat-server>=1,<2`). To
bundle a new release of one, change its URL there (and the range if its major version moved), then `uv lock`.

```sh
uv sync
(cd .. && npm run build:server-web)    # the hub's pages for its own site, in the package (not in git)
uv run hubcat-server --data-dir /tmp/hubcat-try --port 8795
uv run python tests/test_server.py
uv run python wheels.py                # dist/: hubcat-server's wheel, and the ones it bundles (what a release is made of)
docker build -f Dockerfile -t hubcat-server dist                       # the image, from those
HUBCAT_REQUIREMENTS=$PWD/dist/requirements-local.txt HUBCAT_VERSION=<the version> sh install/install.sh   # the installer, from those
```
