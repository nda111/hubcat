"""Which origin does Chrome key the Local Network Access permission to, when the request
comes from a same-site cross-origin hub iframe? Run: uv run python check_lna.py
The static server (8766) is forced to the public address space, the server (8767) is loopback."""
import sys, os, subprocess, time; sys.path.insert(0, '.')
import check_chrome as c
from playwright.sync_api import sync_playwright
c.SERVER_PORT = 8767; c.SERVER = "http://127.0.0.1:8767"
HUB = c.HUB; APP = f"http://app.csw.localhost:{c.STATIC_PORT}"
c.start_static(); c.start_server()
OVR = f"--ip-address-space-overrides=127.0.0.1:{c.STATIC_PORT}=public,[::1]:{c.STATIC_PORT}=public"
def launch(p):
    probe = p.chromium.launch(executable_path=str(c.CHROME)); pg = probe.new_page(); pg.goto("chrome://version")
    cmd = pg.locator("#command_line").text_content(); probe.close()
    flag = next(a for a in cmd.split() if a.startswith("--disable-features="))
    kept = [f for f in flag.split("=",1)[1].split(",") if f != "ThirdPartyStoragePartitioning"]
    return p.chromium.launch(executable_path=str(c.CHROME), ignore_default_args=[flag], args=["--disable-features="+",".join(kept), OVR])
def scenario(p, grant_origins):
    br = launch(p); ctx = br.new_context()
    ctx.grant_permissions(["local-network-access"], origin=HUB)   # to connect on the hub page
    pg = ctx.new_page(); pg.goto(HUB + "/hub/index.html"); pg.fill("#server", c.SERVER); pg.click("#connect")
    pg.wait_for_url(c.SERVER + "/login*"); pg.click("#go"); pg.wait_for_url(HUB + "/hub/connected.html*")
    pg.wait_for_function("() => document.querySelector('h1').textContent !== 'Connecting…'")
    ok_hub = pg.locator("h1").text_content()
    ctx.clear_permissions()
    for o in grant_origins: ctx.grant_permissions(["local-network-access"], origin=o)
    hp = ctx.new_page(); hp.goto(HUB + "/hub/index.html"); hp.click("#ping"); time.sleep(1)
    hub_top = hp.locator("#log").text_content().split("\n")[0][:40]
    app = c.open_app(ctx, APP + "/app/")
    ping = c.hub_call(app, "ping")
    print(f"granted to {[o.split('//')[1] for o in grant_origins] or 'nobody'}: connect={ok_hub} | hub top-level ping: {hub_top} | app->hub iframe ping: {ping.get('status', ping.get('error'))}")
    br.close()
try:
    with sync_playwright() as p:
        scenario(p, [])
        scenario(p, [HUB])
        scenario(p, [APP])
        scenario(p, [HUB, APP])
finally:
    for n in list(c.procs): c.stop(n)
