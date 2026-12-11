"""Drive Chrome through assumptions A-D on localhost. Throwaway code.

Run: uv run python check_chrome.py [--headed]

Starts its own static server (8766) and proto server (8767), and stops them
by PID at the end. Pages are told apart by host name:
  hub.csw.localhost  hub
  app.csw.localhost, bib.csw.localhost  app stand-ins, same site as the hub
  app.other.localhost  control: a different site, so storage should be split
"""

import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
CHROME = Path.home() / ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
STATIC_PORT, SERVER_PORT = 8766, 8767
HUB = f"http://hub.csw.localhost:{STATIC_PORT}"
SERVER = f"http://127.0.0.1:{SERVER_PORT}"
DATA = HERE / "data" / "check_state.json"

procs: dict[str, subprocess.Popen] = {}
results: list[tuple[str, bool, str]] = []


def wait_http(url: str, timeout: float = 10) -> None:
    end = time.time() + timeout
    while time.time() < end:
        try:
            urllib.request.urlopen(url, timeout=1)
            return
        except Exception:
            time.sleep(0.2)
    raise RuntimeError(f"{url} did not come up")


def start_static() -> None:
    procs["static"] = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(STATIC_PORT), "--bind", "127.0.0.1"],
        cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    wait_http(f"http://127.0.0.1:{STATIC_PORT}/hub/index.html")


def start_server() -> None:
    env = {**os.environ, "HUB_ORIGINS": HUB, "PROTO_DATA": str(DATA)}
    procs["server"] = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "server:app", "--host", "127.0.0.1", "--port", str(SERVER_PORT)],
        cwd=HERE, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    wait_http(SERVER + "/")


def stop(name: str) -> None:
    p = procs.pop(name, None)
    if p:
        p.terminate()
        p.wait(5)


def record(name: str, ok: bool, detail) -> None:
    results.append((name, ok, detail if isinstance(detail, str) else json.dumps(detail)))
    print(("PASS " if ok else "FAIL ") + name + ": " + results[-1][2], flush=True)


def hub_call(page, op: str, **extra):
    return page.evaluate("([op, extra]) => window.protoHub(op, extra)", [op, extra])


def open_app(ctx, url: str):
    page = ctx.new_page()
    page.goto(url)
    page.wait_for_function("() => document.getElementById('result').textContent.startsWith('status')")
    return page


def wait_log(page, text: str, timeout: float = 10000) -> bool:
    try:
        page.wait_for_function(
            "(t) => document.getElementById('log').textContent.includes(t)", arg=text, timeout=timeout
        )
        return True
    except Exception:
        return False


def bus_text(page) -> str:
    return page.locator("#bus").text_content()


def wait_bus_open(page, min_opens: int, timeout: float = 20000) -> bool:
    try:
        page.wait_for_function(
            "(n) => { const m = document.getElementById('bus').textContent.match(/^open .*opens=(\\d+)/);"
            " return m && +m[1] >= n; }",
            arg=min_opens, timeout=timeout,
        )
        return True
    except Exception:
        return False


def echo_ok(page, tag: str) -> bool:
    r = hub_call(page, "busSend", text=tag)
    return r.get("ok") is True and wait_log(page, tag, 5000)


def launch_real_partitioning(p, headed: bool):
    """Playwright disables ThirdPartyStoragePartitioning by default (playwright#32230).
    Read its --disable-features flag and relaunch without that one feature, so the
    browser partitions storage like a normal Chrome."""
    probe = p.chromium.launch(executable_path=str(CHROME))
    page = probe.new_page()
    page.goto("chrome://version")
    cmdline = page.locator("#command_line").text_content()
    probe.close()
    flag = next(a for a in cmdline.split() if a.startswith("--disable-features="))
    kept = [f for f in flag.split("=", 1)[1].split(",") if f != "ThirdPartyStoragePartitioning"]
    return p.chromium.launch(
        executable_path=str(CHROME), headless=not headed,
        ignore_default_args=[flag], args=["--disable-features=" + ",".join(kept)],
    )


def main(headed: bool) -> None:
    DATA.unlink(missing_ok=True)
    start_static()
    start_server()
    with sync_playwright() as p:
        browser = launch_real_partitioning(p, headed)
        print("Browser:", browser.version, flush=True)
        ctx = browser.new_context()

        # Connect on the hub's own page (first-party).
        hub = ctx.new_page()
        hub.goto(f"{HUB}/hub/index.html")
        hub.fill("#server", SERVER)
        hub.click("#connect")
        hub.wait_for_url(f"{SERVER}/login*")
        login_url = hub.url
        hub.click("#go")
        hub.wait_for_url(f"{HUB}/hub/connected.html*")
        hub.wait_for_selector("#ok", timeout=5000)
        hub.goto(f"{HUB}/hub/index.html")
        first = hub.evaluate("storageStatus()")
        record("connect: PKCE login stores token on hub", bool(first["localStorage"]), first)

        # A: same-site app page embeds the hub and sees the same storage.
        app = open_app(ctx, f"http://app.csw.localhost:{STATIC_PORT}/app/")
        st = hub_call(app, "status")
        record(
            "A: hub iframe in app.csw.localhost sees same localStorage + IndexedDB",
            st["localStorage"] == first["localStorage"] and st["indexedDB"] == first["indexedDB"],
            {"hub page": [first["localStorage"], first["indexedDB"]], "iframe": [st["localStorage"], st["indexedDB"]]},
        )
        control = open_app(ctx, f"http://app.other.localhost:{STATIC_PORT}/app/?hub={HUB}")
        cst = hub_call(control, "status")
        record(
            "A control: hub iframe in app.other.localhost (other site) is partitioned",
            cst["localStorage"] is None and cst["indexedDB"] is None,
            {"iframe": [cst["localStorage"], cst["indexedDB"]]},
        )

        # B: BroadcastChannel between hub iframes in two app tabs (different origins, same site).
        bib = open_app(ctx, f"http://bib.csw.localhost:{STATIC_PORT}/app/")
        hub_call(app, "broadcast", text="B-from-app")
        got_bib = wait_log(bib, "B-from-app")
        got_hubpage = hub.evaluate("document.getElementById('log').textContent").find("B-from-app") >= 0
        got_control = wait_log(control, "B-from-app", 1500)
        record(
            "B: broadcast from app tab reaches hub iframe in bib tab",
            got_bib, {"bib iframe": got_bib, "hub page": got_hubpage},
        )
        record("B control: other-site tab does not receive it", not got_control, {"other.localhost": got_control})

        # C: request from the hub to the server (CORS, Authorization).
        ping = hub_call(app, "ping")
        record("C: ping through hub iframe", ping.get("status") == 200, ping)
        record("C: login page reached with return/state/challenge", "challenge=" in login_url, login_url.split("?")[0])

        # D: bus WebSocket reconnects.
        record("D: bus opens", wait_bus_open(app, 1), bus_text(app))
        record("D: echo", echo_ok(app, "echo-1"), bus_text(app))

        cdp = ctx.new_cdp_session(app)
        cdp.send("Page.setWebLifecycleState", {"state": "frozen"})
        time.sleep(3)
        cdp.send("Page.setWebLifecycleState", {"state": "active"})
        record("D: freeze 3 s then resume, echo still works", echo_ok(app, "echo-2"), bus_text(app))

        stop("server")
        app.wait_for_function("() => document.getElementById('bus').textContent.startsWith('closed')", timeout=5000)
        start_server()
        record("D: server restart, bus reconnects by itself", wait_bus_open(app, 2), bus_text(app))
        record("D: echo after restart", echo_ok(app, "echo-3"), bus_text(app))

        # Phone-like: page frozen while the server goes away and comes back.
        opens_before = int(bus_text(app).split("opens=")[1].split()[0])
        cdp.send("Page.setWebLifecycleState", {"state": "frozen"})
        stop("server")
        time.sleep(2)
        start_server()
        time.sleep(1)
        cdp.send("Page.setWebLifecycleState", {"state": "active"})
        record("D: frozen during server restart, reconnects after resume",
               wait_bus_open(app, opens_before + 1), bus_text(app))
        record("D: echo after resume", echo_ok(app, "echo-4"), bus_text(app))

        browser.close()


if __name__ == "__main__":
    try:
        main("--headed" in sys.argv)
    finally:
        for name in list(procs):
            stop(name)
    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} passed")
    sys.exit(1 if failed else 0)
