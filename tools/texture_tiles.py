"""Print the SVG tiles behind each story's background texture, as CSS data URIs.

Usage:  python3 tools/texture_tiles.py            prints one `--stx-tile:url(...)` line per story
        python3 tools/texture_tiles.py impact     prints the raw SVG for one story, to look at

The tiles are masks: only their alpha matters. The colours come from theme tokens in
src/shared/story-texture.tpl.html, so one tile works in light and dark mode, on paper and on a field.
Paste a printed line into that template under the story's `body[data-story=...] .stx` rule.
See docs/STORY-GUIDE.md, "A texture of its own".
"""
import math
import random
import sys
from urllib.parse import quote


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{body}</svg>'


def impact():
    """Bits: a 96px tile of 6px card cells. A 4x4 Bayer threshold against a soft wave punches
    2px holes where the wave is high and leaves a 1px pin mark where it is low, so the field reads
    as half-printed dither, like the bands in the story."""
    bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
    n, cell = 16, 6
    on, off = [], []
    for j in range(n):
        for i in range(n):
            level = 0.42 + 0.3 * math.sin(2 * math.pi * i / n) * math.cos(2 * math.pi * j / n) + 0.12 * math.sin(2 * math.pi * (i + j) / n)
            x, y = i * cell + 2, j * cell + 2
            if (bayer[j % 4][i % 4] + 0.5) / 16 < level:
                on.append(f"M{x} {y}h2v2h-2z")
            else:
                off.append(f"M{x} {y}h1v1h-1z")
    return svg(96, 96, f'<path d="{"".join(on)}"/><path fill-opacity=".5" d="{"".join(off)}"/>')


def money():
    """Accruing coins: a sparse, staggered grid of tiny dots whose size grows a little along the diagonal, like
    interest piling up. Calm on purpose: the story already has plenty of horizontal rules, so no lines here.
    The tile is 96px square with 24px spacing and a half-drop on odd rows, so it never reads as stripes."""
    w = h = 96
    step = 24
    dots = []
    for row in range(4):
        for col in range(4):
            x = col * step + (step / 2 if row % 2 else 0) + step / 4
            y = row * step + step / 2
            t = ((col + row) % 4) / 3            # 0..1 along the diagonal, repeating cleanly per tile
            r = 0.7 + 0.8 * t                    # 0.7px to 1.5px
            dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}"/>')
    return svg(w, h, "".join(dots))


def movie():
    """Everything seasoning: sesame seeds, poppy seeds and the odd googly eye, scattered on a 176px
    tile. A fixed seed keeps it the same every build. Nothing crosses the tile edge, so it repeats cleanly."""
    rnd = random.Random(7)
    w = h = 176
    parts, placed = [], []

    def free(x, y, r):
        return all(math.hypot(x - a, y - b) > r + c + 7 for a, b, c in placed)

    def spot(r):
        for _ in range(400):
            x, y = rnd.uniform(r + 3, w - r - 3), rnd.uniform(r + 3, h - r - 3)
            if free(x, y, r):
                placed.append((x, y, r))
                return x, y
        raise SystemExit("tile too crowded")

    for _ in range(3):  # googly eyes: a ring with a pupil that has fallen to one side
        r = rnd.uniform(2.6, 3.2)
        x, y = spot(r)
        a = rnd.uniform(0, 2 * math.pi)
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="none" stroke="#000" stroke-width=".9"/>')
        parts.append(f'<circle cx="{x + math.cos(a) * r * .45:.1f}" cy="{y + math.sin(a) * r * .45:.1f}" r="{r * .42:.1f}"/>')
    for _ in range(18):  # sesame seeds
        x, y = spot(2)
        parts.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="1.9" ry=".9" transform="rotate({rnd.uniform(0, 180):.0f} {x:.1f} {y:.1f})" fill-opacity=".8"/>')
    for _ in range(14):  # poppy seeds
        x, y = spot(1)
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r=".85"/>')
    return svg(w, h, "".join(parts))


TILES = {"impact": impact, "money": money, "movie": movie}


def uri(s):
    return 'url("data:image/svg+xml,' + quote(s, safe=" =:/,.-") .replace("%22", "'") + '")'


if __name__ == "__main__":
    if len(sys.argv) > 1:
        print(TILES[sys.argv[1]]())
    else:
        for k, f in TILES.items():
            print(f"{k}: --stx-tile:{uri(f())};")
