"""The logos and icons, the way every CSW Studio app's are made (corecat's ui/icons/make.py: a drawing in one colour, cut to its own
bounds, made square). Two drawings: CSW Studio's (CSW-Studio-v2.svg, the cat and the laurel) for the site, the studio's front page;
hubcat's own (cat-network.svg, cats joined up) for the product: the server's pages, its installers and image.

  brand/logo.svg                         CSW Studio's, cut to its bounds, black: the site (web/)
  web/public/icons/icon32.png           the tab's (black)
  web/public/icons/icon32-dark.png      the tab's in a dark browser (white)
  web/public/icons/app-192.png, app-512.png, app-maskable-512.png   an installed hub
  web/public/apps/<app>.png             each app's own icon (192), copied from its repository beside this one, for the app list
  brand/hubcat.svg                       hubcat's, cut to its bounds, black: the server's pages (hubcat-server --logo); also web/public/hubcat.svg
  brand/hubcat-dark.svg                  the same in white, for the README in a dark theme
  brand/hubcat/icon32.png, app-192.png, app-512.png, app-maskable-512.png   hubcat's icons: the server's tab (--icon), installers
  server/hubcat_server/brand/hubcat.svg, icon32.png   the same two, in the server package (its pages' logo and tab icon)
  web/public/corecat.svg                 corecat's (corecat/brand/corecat.svg), cut to its bounds: "Build your own"
  web/public/preview.png                 what a link to the site shows in a chat app (1200 x 630): CSW Studio's, "Cats Save / the World"
  brand/hubcat/preview.png               what a link to a hubcat server shows: hubcat's, "hubcat"; also in the server package (--preview)

Run from hubcat/: uv run python brand/make.py"""
import importlib.util
import pathlib
import re
import shutil
import tempfile

HUBCAT = pathlib.Path(__file__).resolve().parents[1]
CORECAT = HUBCAT.parent / 'corecat'
RAW = HUBCAT / 'CSW-Studio-v2.svg'
HUBCAT_RAW = HUBCAT / 'cat-network.svg'
CORECAT_RAW = CORECAT / 'brand/corecat.svg'
ICONS = HUBCAT / 'web/public/icons'
APPS = HUBCAT / 'web/public/apps'
CHROME = pathlib.Path.home() / '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'  # the Chrome for Testing the checks use
# (everything here is a screenshot, which that Chrome can fail to take on this computer: the headless shell takes them, if it's there)
SHELL = pathlib.Path.home() / '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'
APP_ICONS = {  # each app's installed-app icon, in its own repository (public files)
    'tabcat': HUBCAT.parent / 'tabcat/web/icons/app-192.png',
    'pdfcat': HUBCAT.parent / 'pdfcat/apps/web/public/icons/app-192.png',
    'bibcat': HUBCAT.parent / 'bibcat/apps/web/public/icons/app-192.png',
}

spec = importlib.util.spec_from_file_location('corecat_icons', CORECAT / 'ui/icons/make.py')
icons = importlib.util.module_from_spec(spec)
spec.loader.exec_module(icons)


def one_colour(svg: str) -> str:
    """#000000 as #000 (what make.py turns into the colour asked for); a colour given on the <svg> itself, on a <g> round it instead"""
    svg = svg.replace('#000000', '#000')
    head = re.search(r'<svg\b[^>]*>', svg)
    fill = re.search(r'\sfill="([^"]+)"', head.group(0)) if head else None
    if fill:
        svg = svg.replace(head.group(0), head.group(0).replace(fill.group(0), '') + f'<g fill="{fill.group(1)}">', 1).replace('</svg>', '</g></svg>')
    return svg


def cut(page, svg: str, to: pathlib.Path, title: str) -> pathlib.Path:
    """The drawing cut to its own bounds (made square), black, with its name"""
    inner, viewbox = icons.shapes(one_colour(svg), '#000')
    box = icons.bounds(page, inner, viewbox)
    drawing = re.sub(r'\s*<(title|desc)>.*?</\1>', '', inner, flags=re.S)
    to.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><title>{title}</title>{drawing}</svg>\n')
    return to


def main():
    # make.py turns #000 into the colour asked for; written #000000, that would become #000000-something (no colour at all).
    raw = one_colour(RAW.read_text())
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        shot = SHELL if SHELL.exists() else CHROME
        browser = p.chromium.launch(executable_path=str(shot) if shot.exists() else None)
        page = browser.new_page()
        logo = HUBCAT / 'brand/logo.svg'
        cut(page, raw, logo, 'CSW Studio')
        print(logo)
        for f in [cut(page, HUBCAT_RAW.read_text(), HUBCAT / 'brand/hubcat.svg', 'hubcat'),
                  cut(page, CORECAT_RAW.read_text(), HUBCAT / 'web/public/corecat.svg', 'corecat')]:
            print(f)
        shutil.copy(HUBCAT / 'brand/hubcat.svg', HUBCAT / 'web/public/hubcat.svg')
        # (the README's, on GitHub in a dark theme: the same, white)
        (HUBCAT / 'brand/hubcat-dark.svg').write_text((HUBCAT / 'brand/hubcat.svg').read_text().replace('#000', '#fff'))
        (HUBCAT / 'server/hubcat_server/brand').mkdir(parents=True, exist_ok=True)
        shutil.copy(HUBCAT / 'brand/hubcat.svg', HUBCAT / 'server/hubcat_server/brand/hubcat.svg')
        for f in icons.make(one_colour(HUBCAT_RAW.read_text()), '#000', app_dir=HUBCAT / 'brand/hubcat', page=page):
            print(f)
        shutil.copy(HUBCAT / 'brand/hubcat/icon32.png', HUBCAT / 'server/hubcat_server/brand/icon32.png')  # (the server's tab icon)
        for f in icons.make(raw, '#000', app_dir=ICONS, page=page):
            print(f)
        with tempfile.TemporaryDirectory() as tmp:
            icons.make(raw, '#fff', app_dir=pathlib.Path(tmp), page=page)
            shutil.copy(pathlib.Path(tmp) / 'icon32.png', ICONS / 'icon32-dark.png')
            print(ICONS / 'icon32-dark.png')
        for f in [icons.preview(page, raw, '#000', 'Cats Save\nthe World', HUBCAT / 'web/public/preview.png'),
                  icons.preview(page, one_colour(HUBCAT_RAW.read_text()), '#000', 'hubcat', HUBCAT / 'brand/hubcat/preview.png')]:
            print(f)
        shutil.copy(HUBCAT / 'brand/hubcat/preview.png', HUBCAT / 'server/hubcat_server/brand/preview.png')
        browser.close()
    shutil.copy(logo, HUBCAT / 'web/public/logo.svg')
    APPS.mkdir(parents=True, exist_ok=True)
    for name, src in APP_ICONS.items():
        shutil.copy(src, APPS / f'{name}.png')
        print(APPS / f'{name}.png')


if __name__ == '__main__':
    main()
