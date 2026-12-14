# Changelog

What changed in each release of hubcat: the site at hubcat.ghyeok.com and hubcat server (the `hubcat-server` package, its
Docker image and its installers), which have one version together. Each release says which corecat and which version of
each app its server bundles. Its files (the installers, and the wheels: hubcat-server's and the ones it bundles) are on
[GitHub Releases](https://github.com/nda111/hubcat/releases), with `requirements.txt` listing the wheels' addresses; the image
is `ghcr.io/nda111/hubcat-server`.

## 1.4.2 (2026-12-14)

**hubcat server** (now with **tabcat 2.0.5**, **pdfcat 2.0.6**, **bibcat 2.0.5**, on **corecat 1.5.2**)
- tabcat 2.0.5 (was 2.0.3): [what changed](https://github.com/nda111/tabcat/releases/tag/v2.0.5).
- pdfcat 2.0.6 (was 2.0.4): [what changed](https://github.com/nda111/pdfcat/releases/tag/v2.0.6).
- bibcat 2.0.5 (was 2.0.3): [what changed](https://github.com/nda111/bibcat/releases/tag/v2.0.5).
- Nothing else changed: this release only brings the newer apps.

## 1.4.1 (2026-12-14)

**hubcat server** (now on **corecat 1.5.2**; still **tabcat 2.0.3**, **pdfcat 2.0.4** and **bibcat 2.0.3**)
- `hubcat`'s menu: Esc or q in a part of it goes straight back, and after something is shown any key goes back (the arrows no
  longer print `^[[A` there). Ctrl+C leaves it quietly, anywhere.
- No database change.

## 1.4.0 (2026-12-14)

**hubcat server** (now on **corecat 1.5.1**; still **tabcat 2.0.3**, **pdfcat 2.0.4** and **bibcat 2.0.3**)
- A new command for the server's own computer, `hubcat`: in a terminal a menu under what's there now (whether the server
  runs, its versions, how it's installed, each app), else one thing at a time (`hubcat status`, `hubcat apps off bibcat`,
  `hubcat update --check`, `hubcat restart`, `hubcat logs`). `hubcat-server` still runs the server.
- An app can be turned off for a while, and on again, from `hubcat` or the admin page's switch beside it. The running server
  sees it within a second; the app's data stays as it is.
- The installers say how to reach `hubcat` once they're done. In Docker: `docker exec -it hubcat hubcat`.
- No database change.

**The hub (hubcat.ghyeok.com)**
- The home page has CSW Studio's slogan under its logo.
- How to look after your server, in "Run your own server".

## 1.3.3 (2026-12-14)

**hubcat server** (now with **tabcat 2.0.3**, **pdfcat 2.0.4**, **bibcat 2.0.3**, on **corecat 1.4.0**)
- bibcat 2.0.3 (was 2.0.2): [what changed](https://github.com/nda111/bibcat/releases/tag/v2.0.3).
- Nothing else changed: this release only brings the newer apps.

## 1.3.2 (2026-12-14)

**hubcat server** (now with **tabcat 2.0.3**, **pdfcat 2.0.4** and **bibcat 2.0.2**, on **corecat 1.4.0**)
- The admin page shows hubcat's version (with corecat's beside it). After "Update and restart" it loads again as soon as the
  server is back. Updating from 1.3.1 still waits its 90 seconds this once, since the page doing the waiting is 1.3.1's.
- tabcat 2.0.3: the open tabs panel folds and opens smoothly, and the account and mailbox buttons are the shared ones.
- pdfcat 2.0.4 and bibcat 2.0.2: their fixes. bibcat's shared mark has a "Shared" column of its own.
- The apps' extensions keep reaching your server's own site after they're updated or reloaded.
- No database change.

**The hub (hubcat.ghyeok.com)**
- On a phone, the connection table no longer cuts off its values. The labels take less room when the values need it, and what
  still doesn't fit scrolls sideways, with the same give at its ends as the page.
- Install commands that don't fit scroll the same way.

## 1.3.1 (2026-12-14)

**hubcat server** (now with **bibcat 2.0.1** and **pdfcat 2.0.3**; still **tabcat 2.0.2**, on **corecat 1.3.3**)
- bibcat 2.0.1: a reference's PDFs reach the server whenever they can (retried until they're there), the others in a shared
  collection can open its PDFs, and a PDF that's nowhere opens in pdfcat from where the paper is published.
- pdfcat 2.0.3: adding a paper bibcat already has says it's already there, not "0 added".
- No database change.

## 1.3.0 (2026-12-13)

**Before you update:** the server's database moves to a new version the first time 1.3.0 starts. A copy of it is kept
first (`hubcat.db.v4.bak`, beside it in the data folder). After that, hubcat 1.2.0 or older can't open the database;
to go back, put that copy in its place.

**hubcat server** (now with **tabcat 2.0.2**, **pdfcat 2.0.2** and **bibcat 2.0.0**, on **corecat 1.3.3**)
- bibcat comes with it: your reference library on your own server, its attached PDFs kept there, collections shared
  with other accounts, and references sent from one account to another. pdfcat's "to bibcat" adds a PDF's reference
  straight to your bibcat.
- Sharing and the mailbox are for any app now, not only tabcat's workspaces.
- With your own site turned on, bibcat's pages are there too, beside tabcat's and pdfcat's.
- tabcat 2.0.2 and pdfcat 2.0.2: their fixes, and the shared account window.

**The hub (hubcat.ghyeok.com)**
- When an app asks another (pdfcat sending to bibcat) and no page of it is open, the hub says so at once, so the other
  app's tab opens without a wait.
- The loading circle fades in and out. No focus rings: what has the keyboard's focus shows by its background.

## 1.2.0 (2026-12-13)

**hubcat server** (now with **pdfcat 2.0.1** and **tabcat 2.0.1**, on **corecat 1.2.2**)
- pdfcat comes with it: your bookshelf of PDFs on your own server, each account's apart, its saved pipelines and
  signatures synced, and what you lock with your vault password kept locked (the server can't read it).
- With your own site turned on, pdfcat's pages are there too, and its extension can open its viewer over a PDF's tab
  from them.
- corecat 1.2.2's fixes. No database change.

**The hub (hubcat.ghyeok.com)**
- The loading circle shown while a page first opens is in the middle of the screen, not near the top.

## 1.1.0 (2026-12-13)

**hubcat server** (now on **corecat 1.2.0**; still **tabcat 2.0.1**)
- An account's vault: things the apps lock in your browser with a vault password of your own, before they reach the
  server, so the server can't read them. One vault password serves every app of the account.
- The account page has a **Vault password** section. You can change it there (nothing locked has to be locked again), or,
  if you forgot it, start the vault anew (what was locked with the old one stays locked for good). Both show in the
  security activity.
- The database moves to a new version when 1.1.0 first starts. An older server won't open it after that; the copy kept
  beside it before the change (`hubcat.db.v3.bak`) still opens with 1.0.0.

**The hub (hubcat.ghyeok.com)**
- Apps can read, make and reset the account's vault through the hub.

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
