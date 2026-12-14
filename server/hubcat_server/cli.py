"""hubcat-server: corecat's server, as hubcat. What makes it hubcat's and not corecat's own, all said here:

  name            hubcat (its data folder ~/.local/share/hubcat-server, its database hubcat.db, its pages' titles, hubcat.local)
  port            8070 (not 8080: tabcat 1.x's server is there on many computers)
  tailscale_port  10000 (the HTTPS port on the tailnet, beside the other apps' servers)
  logo, icon, preview   hubcat's own (brand/: made by the repository's brand/make.py from cat-network.svg); preview: what a link
                  to the server shows in a chat app
  hub_web         the hub's pages for the server's own site, when it's turned on (--site-hub, --site-app: corecat's site.py):
                  hubcat.ghyeok.com's build, in the package (hubcat_server/web, made by `npm run build:server-web`)
  releases        nda111/hubcat, the package hubcat-server: the admin page's updates install a release's requirements.txt (its
                  wheels' exact addresses); on Windows (installed by the installer) it says to run the installer again

These come before corecat's own and after anything the person running it says (the command line, CORECAT_* in the
environment, config.toml in the data folder): corecat.config.load. Everything else is corecat's: `hubcat-server --help`.

Two commands: `hubcat-server` (main: runs the server, as the installers' services start it, or a repair) and `hubcat` (manage:
corecat's command for looking after the server on its own computer, with the services the installers make: SERVICES)."""
from importlib.resources import files

from . import __version__

NAME = 'hubcat'
PORT = 8070
TAILSCALE_PORT = 10000
REPO, PACKAGE = 'nda111/hubcat', 'hubcat-server'
# (the admin page's line on Windows, where an installed server can't replace itself: the installer again, as on the site)
REINSTALL = 'irm https://github.com/nda111/hubcat/releases/latest/download/install.ps1 | iex'


def defaults() -> dict:
    """hubcat's settings, for corecat.config.load(defaults=...) and corecat.cli.main(defaults=...)"""
    brand = files('hubcat_server') / 'brand'
    return {'port': PORT, 'tailscale_port': TAILSCALE_PORT, 'logo': str(brand / 'hubcat.svg'), 'icon': str(brand / 'icon32.png'),
            'preview': str(brand / 'preview.png'), 'hub_web': str(files('hubcat_server') / 'web')}


def product():
    """corecat told it's hubcat: where its releases are (the admin page's updates). Its name and defaults: given to main."""
    from corecat import updates
    updates.configure(repo=REPO, package=PACKAGE, version=__version__, requirements='requirements.txt', reinstall=REINSTALL)


def main(argv=None):
    """`hubcat-server`: runs the server (what the installers' services start), or one of corecat's repairs"""
    from corecat import cli
    product()
    cli.main(argv, name=NAME, defaults=defaults())


# The services the installers make (server/install): the systemd user unit, the launchd agent and its log, the scheduled task
SERVICES = {'systemd': 'hubcat-server', 'launchd': 'com.ghyeok.hubcat-server', 'windows': 'hubcat server'}


def services() -> dict:
    import sys
    from pathlib import Path
    # (macOS: the agent's log, where install.sh puts it; elsewhere journalctl, or none: the scheduled task keeps no log)
    return {**SERVICES, **({'log': str(Path.home() / 'Library/Logs/hubcat-server.log')} if sys.platform == 'darwin' else {})}


def manage(argv=None):
    """`hubcat`: looking after the server on its own computer (corecat's manage): in a terminal a menu, else one command
    (status, apps on/off, update, start/stop/restart/logs, the repairs)"""
    from corecat import manage as m
    product()
    m.main(argv, name=NAME, defaults=defaults(), services=services())


if __name__ == '__main__':
    main()
