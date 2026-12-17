#!/bin/sh
# hubcat server's installer for Linux and macOS:
#   curl -LsSf https://github.com/nda111/hubcat/releases/latest/download/install.sh | sh
# or download it and run `sh install.sh`. It
#   1. installs uv (https://docs.astral.sh/uv/) if it isn't there: uv brings its own Python, nothing else is needed;
#   2. installs hubcat-server, with the apps it bundles, from this release's files;
#   3. starts it at sign-in: a systemd user service (Linux) or a launchd agent (macOS);
#   4. starts it, and opens http://localhost:8070 to make the first account.
# Run it again to update. `sh install.sh uninstall` stops it and removes it; the data stays (~/.local/share/hubcat-server).
#
# HUBCAT_SERVICE=none: install only, start nothing (run `hubcat-server` yourself).
# HUBCAT_VERSION: which release (the release fills it in). HUBCAT_REQUIREMENTS: another list of the wheels' addresses (a file or
# a URL; by default the release's requirements.txt, each wheel's exact address on it: never by name from PyPI).
set -eu

VERSION="${HUBCAT_VERSION:-@VERSION@}"
REQUIREMENTS="${HUBCAT_REQUIREMENTS:-https://github.com/nda111/hubcat/releases/download/v$VERSION/requirements.txt}"
SERVICE="${HUBCAT_SERVICE:-auto}"
PORT=8070
NAME=hubcat-server
LABEL=com.ghyeok.hubcat-server

say() { printf '%s\n' "hubcat: $*"; }
fail() { printf '%s\n' "hubcat: $*" >&2; exit 1; }

case "$(uname -s)" in
  Linux) OS=linux ;;
  Darwin) OS=macos ;;
  *) fail "this installer is for Linux and macOS. On Windows, use install.ps1." ;;
esac

UNIT="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user/$NAME.service"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

find_uv() {
  if command -v uv >/dev/null 2>&1; then command -v uv; return; fi
  for p in "${XDG_BIN_HOME:-}" "$HOME/.local/bin" "$HOME/.cargo/bin"; do
    if [ -n "$p" ] && [ -x "$p/uv" ]; then echo "$p/uv"; return; fi
  done
}

has_systemd() { command -v systemctl >/dev/null 2>&1 && systemctl --user show-environment >/dev/null 2>&1; }

stop_service() {
  if [ "$OS" = linux ] && [ -f "$UNIT" ] && has_systemd; then
    systemctl --user disable --now "$NAME" >/dev/null 2>&1 || true
  elif [ "$OS" = macos ] && [ -f "$PLIST" ]; then
    launchctl bootout "gui/$(id -u)/$LABEL" >/dev/null 2>&1 || true
  fi
}

if [ "${1:-}" = uninstall ]; then
  stop_service
  rm -f "$UNIT" "$PLIST"
  [ "$OS" = linux ] && has_systemd && systemctl --user daemon-reload || true
  UV="$(find_uv)"
  if [ -n "$UV" ]; then "$UV" tool uninstall "$NAME" >/dev/null 2>&1 || true; fi
  say "removed. Your data is still in ~/.local/share/$NAME: delete that folder to remove it too."
  exit 0
fi

case "$VERSION" in @*) fail "no version: download install.sh from a hubcat release (https://github.com/nda111/hubcat/releases)." ;; esac

# 1. uv
UV="$(find_uv)"
if [ -z "$UV" ]; then
  say "installing uv (it brings its own Python)..."
  command -v curl >/dev/null 2>&1 || fail "curl is needed to install uv."
  curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null
  UV="$(find_uv)"
  [ -n "$UV" ] || fail "uv didn't install. See https://docs.astral.sh/uv/getting-started/installation/ and run this again."
fi

# 2. hubcat-server and the apps, from the release's files
say "installing hubcat server $VERSION..."
LIST="$(mktemp)"
trap 'rm -f "$LIST"' EXIT
case "$REQUIREMENTS" in
  http://*|https://*) curl -fLsS "$REQUIREMENTS" -o "$LIST" || fail "couldn't get the release's list of files ($REQUIREMENTS)." ;;
  *) cp "$REQUIREMENTS" "$LIST" ;;
esac
"$UV" tool install --force --python 3.12 --with-requirements "$LIST" "$NAME"
BIN="$("$UV" tool dir --bin)/$NAME"
[ -x "$BIN" ] || fail "hubcat-server wasn't installed where uv said ($BIN)."

answers() { curl -fs -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/api/core/hello" 2>/dev/null; }

open_page() {
  url="http://localhost:$PORT"
  i=0
  while [ $i -lt 30 ] && ! answers; do sleep 1; i=$((i + 1)); done
  if ! answers; then say "it was started but doesn't answer at $url yet. See its log (above)."; return; fi
  say "running at $url: open it on this computer and make the first account (the admin)."
  say "to look after it (its apps, updates, start and stop): hubcat (or $(dirname "$BIN")/hubcat)"
  if [ -n "${CI:-}" ]; then return; fi
  if [ "$OS" = macos ]; then open "$url" >/dev/null 2>&1 || true
  elif [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ] && command -v xdg-open >/dev/null 2>&1; then xdg-open "$url" >/dev/null 2>&1 || true
  fi
}

# 3, 4. started at sign-in, and now
if [ "$SERVICE" = none ]; then
  say "installed: $BIN. Start it with: $BIN"
  exit 0
fi
stop_service

if [ "$OS" = linux ]; then
  if ! has_systemd; then
    say "installed: $BIN. No systemd for this user here, so it isn't started by itself: start it with $BIN"
    exit 0
  fi
  mkdir -p "$(dirname "$UNIT")"
  cat > "$UNIT" <<EOF
[Unit]
Description=hubcat server (the CSW Studio apps' accounts and data)
After=network-online.target

[Service]
ExecStart=$BIN
UMask=0077
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
EOF
  systemctl --user daemon-reload
  systemctl --user enable --now "$NAME" >/dev/null
  say "started, and set to start when you sign in (systemctl --user status $NAME; its log: journalctl --user -u $NAME)."
  say "to keep it running while you're signed out too: loginctl enable-linger $(id -un)"
else
  mkdir -p "$(dirname "$PLIST")" "$HOME/Library/Logs"
  cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>$BIN</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/$NAME.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/$NAME.log</string>
</dict>
</plist>
EOF
  launchctl bootstrap "gui/$(id -u)" "$PLIST"
  say "started, and set to start when you sign in (its log: ~/Library/Logs/$NAME.log)."
fi
open_page
