"""Hub prototype: a stand-in private server. Throwaway code.

Run: uv run uvicorn server:app --host 127.0.0.1 --port 8765

Env:
  HUB_ORIGINS  comma-separated hub origins allowed for CORS, return URLs and
               WebSocket Origin (default: https://hubcat.ghyeok.com and the
               local test hub http://hub.csw.localhost:8766).
  PROTO_DATA   file that keeps issued tokens across restarts (default data/state.json).
"""

import base64
import hashlib
import html
import json
import os
import secrets
import time
from pathlib import Path
from urllib.parse import urlencode, urlsplit

from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

HUB_ORIGINS = [
    o.strip().rstrip("/")
    for o in os.environ.get(
        "HUB_ORIGINS", "https://hubcat.ghyeok.com,http://hub.csw.localhost:8766"
    ).split(",")
    if o.strip()
]
DATA = Path(os.environ.get("PROTO_DATA", Path(__file__).parent / "data" / "state.json"))
USER = "demo"
CODE_TTL = 120

sessions: set[str] = set()  # browser cookie sessions on the server itself
codes: dict[str, dict] = {}  # one-time code -> {challenge, return, exp}


def load_tokens() -> dict[str, str]:
    try:
        return json.loads(DATA.read_text())["tokens"]
    except (FileNotFoundError, KeyError, ValueError):
        return {}


def save_tokens() -> None:
    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(json.dumps({"tokens": tokens}))


tokens: dict[str, str] = load_tokens()  # token -> user

app = FastAPI()


@app.middleware("http")
async def private_network(request: Request, call_next):
    # Older Chrome (Private Network Access) asks for this in the preflight.
    response = await call_next(request)
    if request.headers.get("access-control-request-private-network") == "true":
        response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=HUB_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
    max_age=600,
)


def return_ok(url: str) -> bool:
    parts = urlsplit(url)
    return f"{parts.scheme}://{parts.netloc}" in HUB_ORIGINS


def page(body: str) -> HTMLResponse:
    return HTMLResponse(
        "<!doctype html><meta charset=utf-8>"
        "<meta name=viewport content='width=device-width,initial-scale=1'>"
        f"<title>Proto server</title><body style='font:16px system-ui;margin:2em'>{body}"
    )


@app.get("/")
def root():
    return page(f"<h1>Proto server</h1><p>Hub origins: {html.escape(', '.join(HUB_ORIGINS))}</p>")


@app.get("/login")
def login_form(request: Request, state: str = "", challenge: str = ""):
    ret = request.query_params.get("return", "")
    if not return_ok(ret):
        return page(f"<p>Return address not allowed: {html.escape(ret)}</p>")
    logged_in = request.cookies.get("sid") in sessions
    label = "Connect CSW Studio" if logged_in else f"Log in as {USER} and connect"
    note = f"<p>Logged in as {USER}.</p>" if logged_in else "<p>Not logged in.</p>"
    return page(
        f"<h1>Proto server</h1>{note}<p>Return to: {html.escape(ret)}</p>"
        "<form method=post action=/login>"
        f"<input type=hidden name=return value='{html.escape(ret)}'>"
        f"<input type=hidden name=state value='{html.escape(state)}'>"
        f"<input type=hidden name=challenge value='{html.escape(challenge)}'>"
        f"<button id=go style='font-size:1.2em'>{label}</button></form>"
    )


@app.post("/login")
async def login(request: Request):
    # A form field named "return" cannot be a Python parameter, so read the form.
    form = await request.form()
    return _issue(request, form.get("return", ""), form.get("state", ""), form.get("challenge", ""))


def _issue(request: Request, ret: str, state: str, challenge: str):
    if not return_ok(ret) or not challenge:
        return page("<p>Bad request.</p>")
    sid = request.cookies.get("sid")
    if sid not in sessions:
        sid = secrets.token_urlsafe(16)
        sessions.add(sid)
    code = secrets.token_urlsafe(16)
    codes[code] = {"challenge": challenge, "return": ret, "exp": time.time() + CODE_TTL}
    sep = "&" if "?" in ret else "?"
    resp = RedirectResponse(f"{ret}{sep}{urlencode({'code': code, 'state': state})}", 303)
    resp.set_cookie("sid", sid, httponly=True, samesite="lax")
    return resp


@app.post("/token")
async def token(request: Request):
    body = await request.json()
    entry = codes.pop(body.get("code", ""), None)
    if not entry or entry["exp"] < time.time():
        return JSONResponse({"error": "bad code"}, 400)
    digest = hashlib.sha256(body.get("verifier", "").encode()).digest()
    if base64.urlsafe_b64encode(digest).rstrip(b"=").decode() != entry["challenge"]:
        return JSONResponse({"error": "bad verifier"}, 400)
    tok = secrets.token_urlsafe(24)
    tokens[tok] = USER
    save_tokens()
    return {"token": tok, "user": USER}


def bearer(request: Request) -> str | None:
    auth = request.headers.get("authorization", "")
    return tokens.get(auth[7:]) if auth.startswith("Bearer ") else None


@app.get("/ping")
def ping(request: Request):
    user = bearer(request)
    if not user:
        return JSONResponse({"error": "no token"}, 401)
    return {"ok": True, "user": user, "time": time.time()}


@app.websocket("/bus")
async def bus(ws: WebSocket):
    if ws.headers.get("origin", "").rstrip("/") not in HUB_ORIGINS:
        await ws.close(code=4403)
        return
    await ws.accept()
    try:
        first = await ws.receive_json()
        if first.get("type") != "auth" or first.get("token") not in tokens:
            await ws.close(code=4401)
            return
        conn = secrets.token_hex(3)
        await ws.send_json({"type": "hello", "conn": conn, "user": tokens[first["token"]]})
        while True:
            msg = await ws.receive_json()
            await ws.send_json({"type": "echo", "conn": conn, "data": msg, "time": time.time()})
    except WebSocketDisconnect:
        pass


# Hub and app stand-in pages, so one tailnet port can serve everything.
# (Same origin as the server here, so this alone cannot show assumption A.)
for _name in ("hub", "app"):
    app.mount(f"/{_name}", StaticFiles(directory=Path(__file__).parent / _name, html=True), name=_name)
