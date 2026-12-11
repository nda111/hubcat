# hubcat server

Your own server for the CSW Studio apps (tabcat, pdfcat, bibcat): one account for all of them, their data on a computer of
yours, and the apps passing work to one another. The apps are always opened at `*.ghyeok.com`; they reach this server
through the hub at [hubcat.ghyeok.com](https://hubcat.ghyeok.com).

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

## Working on it

corecat's folder sits beside hubcat's (`../../corecat`): the server takes corecat's from there.

```sh
uv sync
uv run hubcat-server --data-dir /tmp/hubcat-try --port 8795
uv run python tests/test_server.py
```
