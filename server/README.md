# hubcat server

Your own server for the CSW Studio apps (tabcat, pdfcat, bibcat): one account for all of them, their data on a computer of
yours, and the apps passing work to one another. The apps are opened at `*.ghyeok.com`, and reach this server through the
hub at [hubcat.ghyeok.com](https://hubcat.ghyeok.com); or, if you turn on its [own site](#your-own-site), at addresses of
yours too.

It's [corecat](https://github.com/nda111/corecat)'s server core with hubcat's name, logo and settings, and the apps' plugins.

## Run it

With Docker: see [DOCKER.md](DOCKER.md). From Python (3.11 or later):

```sh
hubcat-server            # http://127.0.0.1:8070
```

Open it on the same computer and make the first account (the admin). To reach it from your other devices with HTTPS, use
Tailscale (the admin page sets up `tailscale serve` on port 10000) or a reverse proxy of your own (`--public-url`).

Everything it keeps is in its data folder: `~/.local/share/hubcat-server` (Windows: `%LOCALAPPDATA%\hubcat-server`), or
`--data-dir`. `hubcat-server --help` lists the rest (resetting a password, making an admin again...).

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
hub.example.com, tabcat.example.com, pdfcat.example.com, bibcat.example.com, server.example.com {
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

corecat's folder sits beside hubcat's (`../../corecat`): the server takes corecat's from there.

```sh
uv sync
(cd .. && npm run build:server-web)    # the hub's pages for its own site, in the package (not in git)
uv run hubcat-server --data-dir /tmp/hubcat-try --port 8795
uv run python tests/test_server.py
```
