"""Makes the README's tiles and the strip at its foot: docs/media/tile-*.webp, docs/media/foot.webp.

  py -3.13 -B capture_tiles.py            run collect_facts.py first: the tiles show what it read out of the repository

Every tile in tiles.html is photographed at 2x on a transparent page, so the rounded corners stay rounded on GitHub's light theme.
The lookup tile holds the lookup page itself (index.html, with LISTS/master_oui.min.json) in a frame; this script types an address
into it. The little scene at the foot is one moment of the moving picture (hero.js) without its streams, drawn in software.
Nothing is fetched from outside the repository: a request for any other address is refused.
"""
import base64
import io
import mimetypes
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import HERE, MEDIA, ORIGIN, quiet, serve_from

ROOT = HERE.parents[1]
FONTS = ['700 35px "Cinzel Decorative"', '400 11px "DM Mono"', '500 13px "DM Mono"']
ASKED = "3C:D9:2B:12:34:56"


def serve_with_repo(page):
    """tiles.html and what it needs from this folder; under /repo/ the repository itself, for the lookup page in its frame."""
    def serve(route):
        rest = route.request.url[len(ORIGIN):].split("?")[0].lstrip("/").replace("%20", " ")
        base, rest = (ROOT, rest[5:]) if rest.startswith("repo/") else (HERE, rest)
        f = (base / rest).resolve()
        if base not in f.parents or not f.is_file():
            return route.fulfill(status=404, body="")
        kind = "text/javascript" if f.suffix == ".js" else mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        route.fulfill(status=200, body=f.read_bytes(), headers={"content-type": kind})
    page.route("**/*", lambda route: serve(route) if route.request.url.startswith(ORIGIN + "/") else route.abort())


def scene(browser, phase):
    """Hat and drum at one moment, cut out and cropped to what is there."""
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.set_default_timeout(300_000)
    serve_from(page)
    page.goto(f"{ORIGIN}/hero.html?w=1200&h=630")
    page.wait_for_function("document.body.dataset.ready === '1' || !!document.body.dataset.error")
    if err := page.evaluate("document.body.dataset.error || ''"):
        sys.exit("the page says: " + err)
    url = page.evaluate(f"renderFrame({phase}, 'mark')")
    page.close()
    cut = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
    cut = cut.crop(cut.getchannel("A").getbbox())
    out = io.BytesIO()
    cut.save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


def main():
    quiet()
    if not (HERE / "facts.json").exists():
        sys.exit("run collect_facts.py first: the tiles show what it read")
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 1240, "height": 900}, device_scale_factor=2)
        page.set_default_timeout(180_000)
        serve_with_repo(page)
        page.goto(f"{ORIGIN}/tiles.html")
        page.add_style_tag(content="body { background: transparent !important }")
        page.wait_for_function("document.body.dataset.ready === '1'")
        page.wait_for_function("document.getElementById('lookup').contentDocument.getElementById('stat-total').textContent.trim() !== '-'")   # the list is loaded
        lookup = page.frame_locator("#lookup")
        lookup.locator("#search").fill(ASKED)
        lookup.locator(".result-item").first.wait_for()
        page.evaluate("document.getElementById('lookup').contentDocument.activeElement.blur()")
        page.evaluate("b => { document.getElementById('cut').src = b; }", scene(browser, 0.0))
        page.wait_for_function("[...document.images].every(i => i.complete && i.naturalWidth)")
        page.evaluate("document.fonts.ready")
        if not page.evaluate("fonts => fonts.every(f => document.fonts.check(f))", FONTS):
            sys.exit("a font is missing")
        if cut := page.evaluate("tooBig()"):
            sys.exit("cut off: " + "; ".join(cut))
        MEDIA.mkdir(parents=True, exist_ok=True)
        for name in page.evaluate("[...document.querySelectorAll('.tile, .foot')].map(t => t.id)"):
            png = page.locator("#" + name).screenshot(omit_background=True)
            file = MEDIA / f"{name}.webp"
            Image.open(io.BytesIO(png)).save(file, quality=84, method=6)
            print(f"{file.name}: {file.stat().st_size // 1024} KB")
        browser.close()


if __name__ == "__main__":
    main()
