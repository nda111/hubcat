# hubcat server with Docker

The image `ghcr.io/nda111/hubcat-server` runs on `linux/amd64` and `linux/arm64` (a PC, a NAS, a Raspberry Pi, an ARM Mac or
server). It has the apps in it, as every hubcat release does (today: tabcat, pdfcat, bibcat and dbcat; [The apps in it](README.md#the-apps-in-it)).
Everything else about the server is in [README.md](README.md). Not using Docker: the installer or Python, in
[README.md](README.md#install-and-run-it).

## Run it

```sh
docker run -d --name hubcat --hostname hubcat --restart unless-stopped \
  -p 127.0.0.1:8070:8070 -v hubcat-data:/data ghcr.io/nda111/hubcat-server:latest
```

Then, **on the same computer**, open `http://localhost:8070` and make the first account (the admin). From your other devices,
put HTTPS in front first (Tailscale's `tailscale serve`, or a reverse proxy of your own), then connect it at
[hubcat.ghyeok.com](https://hubcat.ghyeok.com/#connection).

- `-p 127.0.0.1:8070:8070`: the server on this computer only. Keep it so, and let a proxy on the same computer take outside
  connections. (This computer's browser and such a proxy come into the container through Docker's network, so the image lets
  that network (`172.16.0.0/12`) set the server up and believes its `X-Forwarded-For`; published to everyone, others could too.)
- `-v hubcat-data:/data`: everything the server keeps (the database, `config.toml`) in a Docker volume named `hubcat-data`.
  A new container, or a newer image, keeps it.
- `--hostname hubcat`: the name the server gives itself when the hub looks for servers (without it, the container's id).
- `--restart unless-stopped`: started again after a crash or a reboot.

With Compose, [`compose.yaml`](compose.yaml) does the same: `docker compose up -d` in this folder.

## Keep the data in a folder of your own

```sh
docker run -d --name hubcat --hostname hubcat --restart unless-stopped \
  -p 127.0.0.1:8070:8070 -v /srv/hubcat:/data ghcr.io/nda111/hubcat-server:latest
```

The server runs as the user `hubcat`, **uid 10001**, not root, so on Linux the folder must be theirs, or the server can't write to
it and stops, saying so: `sudo mkdir -p /srv/hubcat && sudo chown -R 10001:10001 /srv/hubcat`.

## Settings

By environment (`-e CORECAT_PUBLIC_URL=https://hubcat.example.com`), or in `/data/config.toml`. `docker exec -it hubcat
hubcat-server --help` lists them, and what can be done from the command line (resetting a password, making an admin again).

To open the hub and the apps at your own domain (`-e CORECAT_SITE_HUB=https://hub.example.com -e
CORECAT_SITE_APPS=tabcat=https://tabcat.example.com`), see [Your own site](README.md#your-own-site): the image has the hub's
pages.


## Looking after it

`hubcat`, the server's own command ([README.md](README.md#looking-after-it-hubcat)), is in the image too: its apps and versions,
an app turned off for a while or on again, whether there's a newer release.

```sh
docker exec -it hubcat hubcat              # the menu
docker exec hubcat hubcat status
docker exec hubcat hubcat apps off bibcat
```

Starting, stopping and the log are the container's: `docker start|stop|restart hubcat`, `docker logs hubcat`.
## Updating

`docker pull ghcr.io/nda111/hubcat-server:latest`, then make the container again (`docker compose up -d`). The data stays.
A newer image brings the apps of its hubcat release too.

## Building it yourself

The image is made from a release's wheels (hubcat-server's and the ones it bundles), not from the source folders: in
`server/`, after `npm run build:server-web` at hubcat's root, `uv run python wheels.py`, then `docker build -f Dockerfile -t
hubcat-server dist` (or `docker compose up -d --build`).
