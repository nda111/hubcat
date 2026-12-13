<!-- A release's notes (release.yml): @CHANGES@ is this version's section of CHANGELOG.md, @VERSION@ its version. -->
@CHANGES@

## Install

Pick one, on the computer that will be the server.

**Installer (Linux, macOS, Windows).** It installs the server (with [uv](https://docs.astral.sh/uv/), which brings its own Python), starts it now and whenever you sign in, and opens it.

```sh
# Linux, macOS: in a terminal
curl -LsSf https://github.com/nda111/hubcat/releases/latest/download/install.sh | sh
```
```powershell
# Windows: in PowerShell
irm https://github.com/nda111/hubcat/releases/latest/download/install.ps1 | iex
```

**Docker** (amd64, arm64):

```sh
docker run -d --name hubcat --hostname hubcat --restart unless-stopped \
  -p 127.0.0.1:8070:8070 -v hubcat-data:/data ghcr.io/nda111/hubcat-server
```

**Python** 3.11 or later:

```sh
pip install -r https://github.com/nda111/hubcat/releases/download/v@VERSION@/requirements.txt
hubcat-server
```

Then open **http://localhost:8070** on that computer and make the first account (the admin). To reach it from your other devices, put HTTPS in front: Tailscale, set up from the admin page, or a reverse proxy of your own. Last, connect it in any app (*Connect a server*) or at [hubcat.ghyeok.com](https://hubcat.ghyeok.com/#connection): one connection is enough for every app in that browser.

## Updating

- **Installer on Linux or macOS, or pip:** the admin page's *Update and restart* shows when a newer hubcat is out. Running the installer again works too.
- **Installer on Windows:** run the installer again. Windows won't replace a running server's files, so the admin page says so.
- **Docker:** `docker pull ghcr.io/nda111/hubcat-server`, then make the container again.

Your data stays, whichever way. It's in `~/.local/share/hubcat-server` (Windows: `%LOCALAPPDATA%\hubcat-server`), or `/data` in the container.

## Files

| File | What |
|---|---|
| `install.sh`, `install.ps1` | The installers (the lines above fetch the newest) |
| `hubcat_server-@VERSION@-py3-none-any.whl` | hubcat server |
| `corecat_server-*.whl`, and each app's `*_server-*.whl` | What it bundles: corecat's server and the apps' plugins |
| `requirements.txt` | Each wheel's exact address on this release (`pip install -r`) |

The packages aren't on PyPI for now: `pip install hubcat-server` by name won't get them. Install from this release as above.
