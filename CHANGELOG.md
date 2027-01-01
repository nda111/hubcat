# Changelog

What changed in each release of hubcat: the site at hubcat.ghyeok.com and hubcat server (the `hubcat-server` package, its
Docker image and its installers), which have one version together. Each release says which corecat and which version of
each app its server bundles. Its files (the installers, and the wheels: hubcat-server's and the ones it bundles) are on
[GitHub Releases](https://github.com/nda111/hubcat/releases), with `requirements.txt` listing the wheels' addresses; the image
is `ghcr.io/nda111/hubcat-server`.

## 1.8.0 (2027-01-01)

**hubcat server** (now on **corecat 1.13.0**, with **askcat 1.0.0**, **tabcat 2.3.0**, **pdfcat 2.4.0**, **bibcat 2.4.0** and
**dbcat 1.2.0**)
- **askcat joins**: LLMs on your own server, with the models you choose (on the server's own computer, or a provider's with your
  key). Chat in askcat, or ask about what you're looking at in every app: your tabs, a PDF, your references, your files.
- **A cat in every app**: askcat's cat sits at the bottom right of tabcat, pdfcat, bibcat, dbcat and askcat. A tap on it, or
  Ctrl+K (⌘K on a Mac), opens one window to ask in, a sheet from the bottom on a phone, with what you're looking at already
  attached; pick the model there.
- **It asks first, or just does it**: askcat can do what you can do in each app. A change is shown on one card per answer, drawn
  as a timeline (only what you leave on is done), and undone in one press. Small changes (highlights, notes, tags, marks) are done
  at once with one Undo; a setting in askcat turns that back to asking.
- **It moves the page for you**: "go to Figure 3", "zoom in", "open the folder holding this file", "search these papers", "split
  these links into a new workspace". The page follows, and Back returns.
- **"/" commands and skills**: type "/" in the window for /new, /history, /model, /effort, /rewind, /undo and the skills, saved
  asks such as /summarize, /odd-pages, /dedupe or /tidy-tabs. Every app has its own, and you can make, edit and share yours.
- **Models by where they run**: this server's first, then each company you've connected (ChatGPT with your plan, or Claude, xAI
  and others with your key, in every app), then the ones still to connect. How hard the model thinks is one press away.
- When the window is closed, a short answer shows in the cat's bubble. Earlier chats can be taken up again.
- On a phone, Back closes the cat's window (or its menu) before it leaves the page, and the window opens without the keyboard.
- **pdfcat**: every tool of the Tools menu in words, pipelines included; odd or even pages; a figure cropped into a new PDF; what
  is made opens as a new document, and the one you had stays as it was.
- **bibcat**: askcat finds, files, tags and organizes your references, and splits one collection into topics.
- **dbcat**: askcat looks through, reads and changes your files as you would.
- **tabcat**: askcat saves, groups, moves and tidies your tabs, and splits a workspace in two.

**The hub (hubcat.ghyeok.com)**
- askcat's mark and colour among the apps.
- At a server's own site, Connect has that server's address filled in.

## 1.7.0 (2026-12-18)

**hubcat server** (now on **corecat 1.8.0**, with **tabcat 2.2.1**, **pdfcat 2.3.0**, **bibcat 2.3.0** and **dbcat 1.1.1**)
- **The reference check** in bibcat and pdfcat finds where a preprint came out, and says when a paper is cited at the wrong venue. bibcat
  corrects every reference at once, in one step to undo. Through your server it asks OpenReview too, which gets the title alone.
- **Find PDF** in bibcat attaches a paper's free PDF, as it was published first (CVF, ACL Anthology, NeurIPS, PMLR), or else arXiv's. Your server
  fetches it from those sites where a page can't. One that's in your files already is linked, not kept twice.
- **Add to bibcat** in pdfcat asks where to put it, and takes the paper's PDF along. A list of references is added once, however many bibcat
  pages are open: it came in once for each.
- On a touch screen, a menu's button opens its menu as your finger lets go, in every app; scrolling that starts on one no longer opens it.
- A bibcat library with a publisher kept as a list no longer comes up as an empty page.
- Pages that are open while the server is updated should be loaded again.
- No database change: it stays at version 10, so going back to 1.6.0 is only installing it again.

## 1.6.0 (2026-12-17)

**hubcat server** (now on **corecat 1.7.0**, with **tabcat 2.2.0**, **pdfcat 2.2.0**, **bibcat 2.2.0** and **dbcat 1.1.0**)
- **What's new, in every app**: a lightbulb under "Install the app" lights when there's news you haven't seen, and goes out once you've
  looked. The news turns page by page, by a swipe, the arrows or the wheel; earlier releases are on the last page.
- **Related works in bibcat**: what a paper builds on and what followed it, as a list, by time, by topic, or as the strands of its field.
  pdfcat opens it for the paper you're reading, without adding it to your library.
- pdfcat reads a paper's title right, even with arXiv's stamp in the margin, and finds it by its arXiv number.
- Right-click menus are shorter in every app, longer ones in submenus, in the same order everywhere, with the same names.
- tabcat's sidebar is the same size as the other apps', and its tour is left out on phones.
- No database change: it stays at version 10, so going back to 1.5.0 is only installing it again.

**The hub (hubcat.ghyeok.com)**
- What's new here too, beside the language.

## 1.5.0 (2026-12-17)

**Please update.** This release closes security holes that 1.4.2 has too: an account of your server could stop it or fill its disk, sign-in
could be tried faster than meant, and other users of the same computer could read the server's files in some set-ups. The apps' sites had
some of their own, closed in the 2.1.0 that's out already. More in [corecat's changelog](https://github.com/nda111/corecat/blob/main/CHANGELOG.md).

**Before you update:** the server's database moves from version 5 to 10, and the files pdfcat and bibcat kept are put in the new
storage, as 1.5.0 first starts. An older hubcat can't open the new database, so going back isn't simple: copy the data folder first if
you may want to.

The files are put in the new storage in the background, about a minute and a
half for 1 GB on a fast computer, longer on a slow one: the server can be used meanwhile, a little slower. They take twice their room
on the disk for now, as the earlier copies stay: have that much free. Stopped midway, it goes on at the next start.

**Going back to 1.4.2:** stop the server, put your copy of the data folder in its place, and install 1.4.2 again. Without a copy of
your own: the database as it was is beside the new one (`hubcat.db.v5.bak`). Put it in `hubcat.db`'s place, delete `hubcat.db-wal`
and `hubcat.db-shm` if they're there, then install 1.4.2. Either way, what was added or changed since the update is lost.

**hubcat server** (now on **corecat 1.6.0**, with **tabcat 2.1.0**, **pdfcat 2.1.0**, **bibcat 2.1.0**, and new: **dbcat 1.0.0**)
- **dbcat comes with it**: your files on your own server, of any size, in folders, with versions, a trash, search, sharing with other
  accounts and links for anyone. If your server has its own site, give dbcat an address there too
  ([how](https://github.com/nda111/hubcat/blob/main/server/README.md#your-own-site)).
- **One drive for every app.** bibcat's papers and pdfcat's bookshelf are files in dbcat's My files, and the apps point at them there:
  the same file, whichever app opens it. What they kept before is moved there as the server first starts. A file you already have there
  is used as it is, the rest goes in `AppData`. The earlier copies stay on the server's disk too.
- Any app can open from dbcat, or save to it, in one window that's the same in all of them.
- Each account may keep 5 GB to begin with. Files moved in are never refused, but an account already over that can't add more until the
  admin raises it. The limit, the trash, versions and a second folder for backups are on the admin page.
- Long lists open fast and stay light: with 2,000 papers, bibcat opens in under a second, not four, with a sixth of the memory.
- The trash says how long each thing is kept, in dbcat and tabcat, and beside an attached PDF in bibcat.
- The server's data can be read by its own user only. The first account is made at `http://localhost:8070` on the server's computer, or
  at the address set as `public_url`.
- Links saved to tabcat while its page was closed now reach the server; those missed before are offered in a list.
- On a phone, Back closes what's open or picked before it leaves the app.
- Each app's own: [tabcat](https://github.com/nda111/tabcat/releases/tag/v2.1.0), [pdfcat](https://github.com/nda111/pdfcat/releases/tag/v2.1.0),
  [bibcat](https://github.com/nda111/bibcat/releases/tag/v2.1.0), [dbcat](https://github.com/nda111/dbcat/releases/tag/v1.0.0).

**The hub (hubcat.ghyeok.com)**
- dbcat in the list of apps.
- "Run your own server" has a fourth way: a prompt to hand to an AI agent that can run commands on the server's computer.
- Connection shows the server's apps as small cards with their logos.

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
