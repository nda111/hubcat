# Hub prototype (throwaway)

Checks the browser assumptions A–D in `../.claude/tasks/01_hub_prototype.md`. Not product code.

| Path | What |
|---|---|
| `hub/index.html` | Hub page: server address, Connect (PKCE), Disconnect, Ping |
| `hub/connected.html` | Return page: trades the code for a token |
| `hub/hub.html` | Hidden iframe: checks the embedding origin, calls the server, keeps the bus WebSocket |
| `app/index.html` | App stand-in: embeds `hub.html`, buttons for Token?, Ping, Broadcast, Bus |
| `server.py` | Private-server stand-in: `/login`, `/token`, `/ping`, `/bus` |
| `check_chrome.py` | Automated A–D run in Chrome for Testing on localhost |

## Local run

```sh
uv run uvicorn server:app --host 127.0.0.1 --port 8765
uv run python -m http.server 8766 --bind 127.0.0.1
```

Open `http://hub.csw.localhost:8766/hub/index.html`, connect to `http://127.0.0.1:8765`, then open
`http://app.csw.localhost:8766/app/`. Chrome resolves every `*.localhost` name to this machine.
Chrome treats `csw.localhost` as the site, so `app.csw.localhost` and `hub.csw.localhost` are
same-site but cross-origin, and `app.other.localhost` is a different site.

Automated: `uv run python check_chrome.py` (starts and stops its own servers on 8766/8767).
`uv run python check_lna.py` checks which origin the Local Network Access permission belongs to.

## Tailnet run (port 10000)

`server.py` also serves `/hub/` and `/app/`, so one port carries everything:

```sh
HUB_ORIGINS=https://<machine>.<tailnet>.ts.net:10000,https://hubcat.ghyeok.com \
  uv run uvicorn server:app --host 127.0.0.1 --port 8765
tailscale serve --bg --https=10000 http://127.0.0.1:8765
```

- Hub: `https://<machine>.<tailnet>.ts.net:10000/hub/`, app: `https://<machine>.<tailnet>.ts.net:10000/app/`, server address: the same origin.
- Hub, app and server share one origin here, so this setup checks B, C (without the LNA prompt) and D, not A.
- The running server's PID is in `data/server.pid`, its log in `data/server.log`.
  Stop: `kill $(cat data/server.pid)`, then `tailscale serve --https=10000 off`.

## Deployed run

- Static files (`hub/`, `app/`) go to both `hubcat.ghyeok.com` and the app stand-in subdomain.
  On `*.ghyeok.com` the app page uses `https://hubcat.ghyeok.com/hub/hub.html`; `?hub=<origin>` overrides it.
- The server runs with `HUB_ORIGINS=https://hubcat.ghyeok.com` behind `tailscale serve` (https).
