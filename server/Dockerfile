# hubcat server, as an image. Built from hubcat's folder, with corecat's beside it as a second context, once the site's build is
# in the server's package (its own site's hub: `npm run build:server-web` at hubcat's root; without it, no hub pages):
#   docker build --build-context corecat=../corecat -f server/Dockerfile -t hubcat-server .
#   docker run -d -p 127.0.0.1:8070:8070 -v hubcat-data:/data hubcat-server
# Published as ghcr.io/nda111/hubcat-server for amd64 and arm64 (.github/workflows/release.yml). Everything it keeps (the
# database, config.toml) is in /data, a volume of its own: a new image keeps it. It runs as an ordinary user (hubcat, uid 10001),
# never root, and says whether it answers (docker ps: healthy).
FROM python:3.12-slim

ARG VERSION=dev
LABEL org.opencontainers.image.title="hubcat server" \
      org.opencontainers.image.description="Your own hubcat server: the CSW Studio apps' accounts and data, on a computer of yours" \
      org.opencontainers.image.source="https://github.com/nda111/hubcat" \
      org.opencontainers.image.documentation="https://github.com/nda111/hubcat/blob/main/server/DOCKER.md" \
      org.opencontainers.image.licenses="AGPL-3.0-only" \
      org.opencontainers.image.version="$VERSION"

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1 PIP_ROOT_USER_ACTION=ignore
WORKDIR /build
# (corecat's server, then hubcat's, which reads its version from the repository's package.json)
COPY --from=corecat server ./corecat-server
COPY package.json ./package.json
COPY server ./server
RUN pip install ./corecat-server ./server \
 && useradd --uid 10001 --user-group --create-home --home-dir /home/hubcat hubcat \
 && mkdir /data && chown hubcat:hubcat /data \
 && rm -rf /build

USER hubcat
WORKDIR /home/hubcat
# (no mDNS name or Tailscale from inside a container: the computer it runs on has those)
ENV CORECAT_DATA=/data CORECAT_HOST=0.0.0.0 CORECAT_PORT=8070 CORECAT_NO_MDNS=1
# (from inside the container, the browser and a proxy on the same computer come through Docker's network (172.16/12), not as
# 127.0.0.1: let them set the server up, and believe the proxy's X-Forwarded-For. Safe while the port is published on this
# computer only (-p 127.0.0.1:8070:8070), as DOCKER.md says)
ENV CORECAT_SETUP_FROM=127.0.0.1/32,::1/128,172.16.0.0/12 CORECAT_TRUSTED_PROXIES=127.0.0.1/32,::1/128,172.16.0.0/12
EXPOSE 8070
VOLUME /data
# (healthy: it answers on its port, from inside the container; curl isn't in the image, Python is)
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["python", "-c", "import os, urllib.request; urllib.request.urlopen(f\"http://127.0.0.1:{os.environ.get('CORECAT_PORT', '8070')}/api/core/server\", timeout=4)"]
CMD ["hubcat-server"]
