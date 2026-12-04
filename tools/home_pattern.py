"""The homepage's background pattern: an A/B test, drawn as a texture.

    python3 tools/home_pattern.py src/home/index.tpl.html [more templates...]

Rewrites the SVG between <!--BGPAT--> and <!--/BGPAT--> in each template it is given.

The idea: every mark is one visitor in an experiment. Visitors sit on a lightly jittered grid, and the rows alternate
between the two groups: control rows are small squares, variant rows are small dots. Traffic is heaviest in the top
right corner and thins out down and to the left through an 8x8 ordered dither, so it falls off in clean 1-bit steps
like the rest of the site, fills the empty space beside the bio, and is gone before the story cards. Look closely and
each dot row keeps a few more marks than the square row above it (the variant converts a little better), and exactly
one dot is yellow: you, enrolled in the variant.

Colors come from theme tokens set in CSS (.bgpat), so light and dark mode and the toggle need no redraw.
"""
import math
import random
import re
import sys

W, H = 760, 720          # the drawing, anchored to the top right of the intro
CELL = 13                # grid spacing
LAMBDA = 330             # how fast traffic falls off from the corner (px)
LIFT = 1.12              # the variant's edge over control
YOU_AT = (W - 150, 112)  # roughly where the reader's dot goes


def density(x, y):
    d = math.hypot(W - x, y * 1.15)  # falls off a little faster downward than leftward
    return 1.05 * math.exp(-((d / LAMBDA) ** 1.6))


def bayer(n):
    """An n x n ordered-dither threshold matrix (n a power of 2), values in (0, 1)."""
    m = [[0]]
    while len(m) < n:
        k = len(m)
        m = [[4 * m[y % k][x % k] + [[0, 2], [3, 1]][y // k][x // k] for x in range(2 * k)] for y in range(2 * k)]
    return [[(v + .5) / (n * n) for v in row] for row in m]


B8 = bayer(8)


def build(seed=815):
    rnd = random.Random(seed)
    sq, dot, you = [], [], None
    best = None
    for j in range(H // CELL + 1):
        for i in range(W // CELL + 1):
            x = i * CELL + CELL / 2 + rnd.uniform(-1.2, 1.2)
            y = j * CELL + CELL / 2 + rnd.uniform(-1.2, 1.2)
            variant = j % 2 == 1  # rows alternate: control, variant, control...
            p = density(x, y) * (LIFT if variant else 1 / LIFT)
            keep = p > B8[(j // 2) % 8][i % 8]  # ordered dither per group: a smooth 1-bit falloff, no random speckle
            if variant:
                dd = math.hypot(x - YOU_AT[0], y - YOU_AT[1])
                if best is None or dd < best[0]:
                    best = (dd, x, y)
            if not keep:
                continue
            if variant:
                dot.append((x, y))
            else:
                sq.append((x, y))
    you = best[1:]
    dot = [d for d in dot if math.hypot(d[0] - you[0], d[1] - you[1]) > 1]
    f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
    sq_d = "".join(f"M{f(x - 1.5)} {f(y - 1.5)}h3v3h-3z" for x, y in sq)
    dot_d = "".join(f"M{f(x - 1.8)} {f(y)}a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0" for x, y in dot)
    yx, yy = f(you[0]), f(you[1])
    svg = (f'<svg class="bgpat-svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" aria-hidden="true" focusable="false">'
           f'<path class="bp-a" d="{sq_d}"/><path class="bp-b" d="{dot_d}"/>'
           f'<circle class="bp-you" cx="{yx}" cy="{yy}" r="2.6"/></svg>')
    return svg, len(sq), len(dot)


def main(paths):
    svg, a, b = build()
    for p in paths:
        t = open(p).read()
        new, n = re.subn(r"<!--BGPAT-->.*?<!--/BGPAT-->", "<!--BGPAT-->" + svg + "<!--/BGPAT-->", t, flags=re.S)
        assert n == 1, f"{p}: needs one <!--BGPAT--><!--/BGPAT--> pair"
        open(p, "w").write(new)
    print(f"control {a} squares, variant {b} dots, {len(svg)} bytes")


if __name__ == "__main__":
    main(sys.argv[1:])
