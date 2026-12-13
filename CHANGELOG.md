# Changelog

What changed in each release of hubcat: the site at hubcat.ghyeok.com and hubcat server (the `hubcat-server` package, its
Docker image and its installers), which have one version together. Each release says which corecat and which version of
each app its server bundles. Its files (the installers, and the wheels: hubcat-server's and the ones it bundles) are on
[GitHub Releases](https://github.com/nda111/hubcat/releases), with `requirements.txt` listing the wheels' addresses; the image
is `ghcr.io/nda111/hubcat-server`.

## 1.0.0 (2026-12-13)

The first release: one server of yours for the CSW Studio apps, and the hub that connects them to it.

**hubcat server**
- One account for every app, their data on a computer of yours, and the apps asking one another through it.
- The apps come with it: **tabcat 2.0.1**, on **corecat 1.0.1**. Nothing to add by hand; a new app, or a new version of one,
  comes in the next hubcat release after the app's own.
- Three ways to install it: an installer for Linux, macOS and Windows (one line in a terminal; it starts the server now and
  whenever you sign in), Docker (`ghcr.io/nda111/hubcat-server`, amd64 and arm64), or Python (`pip install -r` the release's
  `requirements.txt`: its own wheels).
- The admin page: accounts, invitations, backups, and HTTPS on your tailnet with Tailscale. When a newer hubcat is out, it
  updates the server and starts it again from there (installed by the installer on Linux or macOS, or with pip); with
  Docker, pull the new image; on Windows, run the installer again.
- Its own site, if you turn it on: the hub and the apps' pages at your own addresses.
- Moving in from tabcat 1.x's server: `hubcat-server migrate --from tabcat ~/.tabcat`.

**The hub (hubcat.ghyeok.com)**
- The apps' front page, with how to run your own server.
- Connecting a server once for every app in the browser: the server's address, signing in there, and allowing it.
- The hidden page every app's page holds, so the token stays with the hub and no app sees it.
