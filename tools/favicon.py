"""Make the site's icons: the yellow "you" square with an ink edge.

    python3 tools/favicon.py

Writes these into src/home/, which build.py copies to the root of site/ (so they are served at /favicon.svg and so on):

    favicon.svg            light mode: yellow square, dark ink edge
    favicon-dark.svg       dark mode: yellow square, light ink edge
    favicon.ico            16, 32 and 48px, light mode. Browsers ask for /favicon.ico on any page with no icon link,
                           so the 2015 archive pages get it too, with no change to them.
    apple-touch-icon.png   180px, for home screens

Every page links them once, from src/shared/theme-head.tpl.html, by root path. The files are small and cached, so no
page carries its own copy. The theme script there swaps the SVG to favicon-dark.svg when the page is in dark mode.
The colours are the --you and --ink tokens from data/themes.json. The .svg files are plain text, so this script only
needs Pillow for the .ico and .png; the files it writes are checked in, so a build never needs it.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/home"


def tokens():
    """--you, and --ink in light and dark mode, from data/themes.json."""
    base = json.loads((ROOT / "data/themes.json").read_text())["base"]
    return base["you"]["light"], base["ink"]["light"], base["ink"]["dark"]


def svg(you, edge):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
            f'<rect x="2" y="2" width="28" height="28" fill="{you}" stroke="{edge}" stroke-width="4"/></svg>\n')


def square(you, edge, n):
    from PIL import Image, ImageDraw
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d, b = ImageDraw.Draw(im), max(2, n // 8)
    d.rectangle([0, 0, n - 1, n - 1], fill=edge)
    d.rectangle([b, b, n - 1 - b, n - 1 - b], fill=you)
    return im


def main():
    you, ink, ink_dark = tokens()
    (OUT / "favicon.svg").write_text(svg(you, ink))
    (OUT / "favicon-dark.svg").write_text(svg(you, ink_dark))
    big = square(you, ink, 48)
    big.save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    square(you, ink, 180).save(OUT / "apple-touch-icon.png", optimize=True)
    for f in ("favicon.svg", "favicon-dark.svg", "favicon.ico", "apple-touch-icon.png"):
        print(f"wrote src/home/{f} ({(OUT / f).stat().st_size} bytes)")


if __name__ == "__main__":
    main()
