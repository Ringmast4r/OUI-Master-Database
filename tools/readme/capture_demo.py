"""Films the lookup page for the README: docs/media/demo.webp, 1200 x 720, 10 pictures a second.

  py -3.13 -B capture_demo.py            the whole film
  py -3.13 -B capture_demo.py --stills   three pictures to look at first; they go to the folder it prints

The page is this repository's own index.html, reading this repository's own LISTS/master_oui.min.json. It runs in headless Chromium
through Playwright's request routing: no local server, and any request for an address outside the repository is refused.
Every key is pressed on the real page and one picture is taken after it, so the film shows nothing the page did not show.
"""
import io
import mimetypes
import sys
import tempfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import MEDIA, quiet

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = "https://lookup.invalid"
STEP = 0.1                                                  # seconds between two pictures
# what is typed, and how long the answer stays on the screen
SCRIPT = [("3C:D9:2B:12:34:56", 2.4), ("raspberry pi", 2.8), ("B8:27:EB", 2.2), ("00:00:0C", 2.6)]


def serve_repo(page):
    def serve(route):
        f = (ROOT / route.request.url[len(ORIGIN):].split("?")[0].lstrip("/").replace("%20", " ")).resolve()
        if ROOT not in f.parents or not f.is_file():
            return route.fulfill(status=404, body="")
        route.fulfill(status=200, body=f.read_bytes(), headers={"content-type": mimetypes.guess_type(f.name)[0] or "application/octet-stream"})
    page.route("**/*", lambda route: serve(route) if route.request.url.startswith(ORIGIN + "/") else route.abort())


def main():
    quiet()
    stills = "--stills" in sys.argv
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 720})
        page.set_default_timeout(120_000)
        serve_repo(page)
        page.goto(f"{ORIGIN}/index.html")
        page.wait_for_function("document.getElementById('stat-total').textContent.trim() !== '-'")
        frames = []
        shot = lambda: frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB"))
        hold = lambda seconds: [shot() for _ in range(round(seconds / STEP))]
        box = page.locator("#search")
        hold(1.2)
        for text, stay in SCRIPT:
            for key in text:
                box.press_sequentially(key)
                shot()
            hold(stay)
            box.fill("")
            hold(0.3)
        browser.close()
    if stills:
        out = Path(tempfile.gettempdir()) / "oui-master-database-readme"
        out.mkdir(parents=True, exist_ok=True)
        for name, i in (("demo-start", 0), ("demo-mac", 12 + len(SCRIPT[0][0]) + 10), ("demo-name", len(frames) - round((SCRIPT[2][1] + SCRIPT[3][1] + 0.6) / STEP) - len(SCRIPT[2][0]) - len(SCRIPT[3][0]) - 8)):
            frames[i].save(out / f"{name}.png")
            print(out / f"{name}.png")
        return
    MEDIA.mkdir(parents=True, exist_ok=True)
    file = MEDIA / "demo.webp"
    frames[0].save(file, save_all=True, append_images=frames[1:], duration=round(STEP * 1000), loop=0, quality=82, method=4)
    print(f"{file.name}: {len(frames)} pictures, {len(frames) * STEP:.0f} seconds, {file.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
