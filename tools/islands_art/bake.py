"""The picture beside the homepage bio: Aaron's ink drawing of the islands, turned into dots.

    python3 tools/islands_art/bake.py src/home/index.tpl.html [--json out.json]

Reads source.png (Aaron's drawing, 1536x1024: the island chain in a sea of swirling currents, rows of bubbles and a
few clouds) and coasts.json (the real island outlines and high points), and rewrites what sits between <!--ISLES-->
and <!--/ISLES--> in the template: one canvas and a block of JSON. The script after the intro in the template lays the
dots out along that JSON at the size of its box. Nothing is traced or fetched when the page loads, and the output is
the same every time (needs numpy, scipy, Pillow and scikit-image).

How the drawing becomes dots:
  1. Islands. The drawing's islands have a heavy outline. A flood from a seed inside each one finds its shape; the real
     coast of that island (coasts.json) is then scaled and moved onto it, so the islands are where Aaron drew them and
     still look like themselves.
  2. Bubbles. Bubbles are small round patches of paper ringed with ink: each becomes a circle (x, y, r).
  3. Currents. The direction of the ink at every point comes from the structure tensor (the local grain of the lines),
     and its coherence says where there are lines at all. Evenly spaced streamlines are grown through that field
     (after Jobard and Lefer, 1997), so they follow Aaron's lines, roll into his spirals and stop at bubbles, clouds and
     coasts. They come in four levels of spacing (LEVELS, in drawing pixels): small screens use the first levels only,
     so the spacing on the page stays about the same everywhere.
  4. Clouds. Each hand-placed CLOUDS oval becomes a cumulus of overlapping puffs (circles, back to front), drawn as
     the arcs of each puff that the puffs in front leave showing, open at the bottom where it sits on a current.
All lines are simplified and written as deltas in steps of Q pixels, as zigzag varints, five bits a character.
"""
import json
import math
import os
import re
import sys
from collections import deque

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'source.png')
COASTS = os.path.join(HERE, 'coasts.json')

LEVELS = [40, 28, 20, 14]          # streamline spacing per level, drawing px
Q = 0.5                            # coordinates in steps of half a drawing pixel
# the drawing's islands, a point inside each, west to east (Niihau, Kauai, Oahu, Molokai, Lanai, Kahoolawe, Maui,
# Hawaii), in the order of coasts.json
SEEDS = {'Niihau': (412, 420), 'Kauai': (475, 397), 'Oahu': (630, 457), 'Molokai': (767, 497), 'Lanai': (787, 535),
         'Kahoolawe': (817, 560), 'Maui': (852, 537), 'Hawaii': (950, 630)}
# where the clouds are: ovals (cx, cy, rx, ry) in drawing px, placed by eye; each becomes a cumulus of puffs
CLOUDS = [(205, 95, 135, 50), (65, 168, 52, 40), (510, 148, 112, 45), (712, 80, 62, 38), (898, 155, 135, 54),
          (985, 295, 168, 54), (108, 622, 118, 66), (1462, 500, 86, 54)]
HONU = (742, 694)                  # a tiny honu rides near the eddy southwest of Maui (it heads along the flow there)
YOU = (905, 452)                   # you: on a current upwind of the islands, north of Maui and the Big Island

DIG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'


def enc(vals):
    """zigzag varints, 5 bits a character, the 6th bit says more follows"""
    out = []
    for v in vals:
        v = 2 * v if v >= 0 else -2 * v - 1
        while True:
            c = v & 31
            v >>= 5
            out.append(DIG[c | (32 if v else 0)])
            if not v:
                break
    return ''.join(out)


def enc_line(P):
    q = np.round(np.asarray(P) / Q).astype(int)
    vals, px, py = [], 0, 0
    for x, y in q:
        if x == px and y == py and vals:
            continue
        vals += [int(x - px), int(y - py)]
        px, py = x, y
    return enc(vals)


def rdp(P, eps):
    if len(P) < 3:
        return P
    a, b = P[0], P[-1]
    ab = b - a
    n = math.hypot(*ab)
    if n < 1e-9:
        d = np.hypot(*(P - a).T)
    else:
        d = np.abs(ab[0] * (P[:, 1] - a[1]) - ab[1] * (P[:, 0] - a[0])) / n
    i = int(np.argmax(d))
    if d[i] > eps:
        return np.vstack([rdp(P[:i + 1], eps)[:-1], rdp(P[i:], eps)])
    return np.vstack([a, b])


def load():
    im = np.asarray(Image.open(SRC).convert('L')).astype(float)
    return im


# 1. islands ------------------------------------------------------------------------------------------------------
def drawn_islands(im):
    dark = im < 90
    thick0 = ndi.binary_opening(dark, structure=np.ones((3, 3)))
    out = {}
    for name, (x, y) in SEEDS.items():
        m = None
        for it in (0, 1, 2, 3, 4):
            thick = ndi.binary_dilation(thick0, iterations=it) if it else thick0
            lab, _ = ndi.label(~thick)
            mm = lab == lab[y, x]
            if mm.sum() < 20000:
                m = ndi.binary_fill_holes(ndi.binary_dilation(mm, iterations=it + 3))
                break
        if m is None:      # a thin island whose outline does not survive the opening: use the raw ink near the seed
            w = np.zeros_like(dark)
            w[y - 24:y + 25, x - 24:x + 25] = dark[y - 24:y + 25, x - 24:x + 25]
            lab, _ = ndi.label(~ndi.binary_closing(w, iterations=1))
            m = ndi.binary_fill_holes(ndi.binary_dilation(lab == lab[y, x], iterations=1))
        lab, n = ndi.label(m)
        if n > 1:
            sz = ndi.sum(m, lab, range(1, n + 1))
            m = lab == 1 + int(np.argmax(sz))
        out[name] = m
    return out


def poly_area_centroid(p):
    x, y = p[:, 0], p[:, 1]
    cr = x * np.roll(y, -1) - np.roll(x, -1) * y
    a = cr.sum() / 2
    return abs(a), (np.sum((x + np.roll(x, -1)) * cr) / (6 * a), np.sum((y + np.roll(y, -1)) * cr) / (6 * a))


def place_coasts(drawn):
    """each real coast, scaled and moved onto the island Aaron drew (no turning: north stays up)"""
    C = json.load(open(COASTS))
    isles, peaks = [], []
    for k, I in enumerate(C['islands']):
        p = np.array(I['coast'], float).reshape(-1, 2)
        a, (cx, cy) = poly_area_centroid(p)
        m = drawn[I['name']]
        ys, xs = np.nonzero(m)
        # the drawn mask includes the heavy outline: the coast sits along its middle, about 3px in
        inner = ndi.binary_erosion(m, iterations=3).sum()
        s = math.sqrt(max(inner, m.sum() * .55) / a)
        dx, dy = xs.mean(), ys.mean()
        q = (p - (cx, cy)) * s + (dx, dy)
        isles.append(q)
        for nm, px, py, h in C['peaks']:
            if inside(px, py, p):
                peaks.append([(px - cx) * s + dx, (py - cy) * s + dy, h, s])
    return isles, peaks


def inside(x, y, p):
    ins = False
    j = len(p) - 1
    for i in range(len(p)):
        x1, y1 = p[j]
        x2, y2 = p[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ins = not ins
        j = i
    return ins


def raster(polys, H, W):
    from PIL import ImageDraw
    img = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(img)
    for p in polys:
        d.polygon([tuple(v) for v in p], fill=255)
    return np.asarray(img) > 0


# 2. bubbles ------------------------------------------------------------------------------------------------------
def bubbles(im, land):
    ink = im < 150
    B = []
    for dil in (0, 1, 2):
        k = ndi.binary_dilation(ink, iterations=dil) if dil else ink
        lab, _ = ndi.label(~k)
        for r in measure.regionprops(lab):
            A = r.area_filled
            if A < 6 or A > 4000:
                continue
            req = math.sqrt(A / math.pi) + dil
            if A / r.area_convex < .88 or r.eccentricity > .72:
                continue
            cy, cx = r.centroid
            if land[int(cy), int(cx)]:
                continue
            if any((cx - x) ** 2 + (cy - y) ** 2 < (max(req, q) * .8) ** 2 for x, y, q in B):
                continue
            B.append((cx, cy, req))
    return B


def disks(B, H, W, pad):
    m = np.zeros((H, W), bool)
    yy, xx = np.mgrid[0:H, 0:W]
    for x, y, r in B:
        x0, x1 = int(max(0, x - r - pad - 2)), int(min(W, x + r + pad + 3))
        y0, y1 = int(max(0, y - r - pad - 2)), int(min(H, y + r + pad + 3))
        m[y0:y1, x0:x1] |= (xx[y0:y1, x0:x1] - x) ** 2 + (yy[y0:y1, x0:x1] - y) ** 2 < (r + pad) ** 2
    return m


# 3. currents -----------------------------------------------------------------------------------------------------
def grain(im, sig_g=1.2, sig_t=6.0):
    g = ndi.gaussian_filter(im / 255, sig_g)
    gx, gy = ndi.sobel(g, 1), ndi.sobel(g, 0)
    J11 = ndi.gaussian_filter(gx * gx, sig_t)
    J22 = ndi.gaussian_filter(gy * gy, sig_t)
    J12 = ndi.gaussian_filter(gx * gy, sig_t)
    phi = .5 * np.arctan2(2 * J12, J11 - J22) + np.pi / 2       # the lines run across the gradient
    tr = J11 + J22
    coh = np.where(tr > 1e-9, np.sqrt((J11 - J22) ** 2 + 4 * J12 ** 2) / (tr + 1e-9), 0)
    # doubled-angle form, so the field can be interpolated without opposite directions cancelling
    return np.cos(2 * phi), np.sin(2 * phi), coh


class Grid:
    def __init__(self, cell=8.0):
        self.c, self.g = cell, {}

    def add(self, x, y, tag, i):
        self.g.setdefault((int(x // self.c), int(y // self.c)), []).append((x, y, tag, i))

    def near(self, x, y, r, tag=None, idx=0, skip=0):
        i, j = int(x // self.c), int(y // self.c)
        k = int(math.ceil(r / self.c))
        r2 = r * r
        for jj in range(j - k, j + k + 1):
            for ii in range(i - k, i + k + 1):
                for (a, b, t, q) in self.g.get((ii, jj), ()):
                    if t == tag and abs(q - idx) <= skip:
                        continue
                    if (a - x) ** 2 + (b - y) ** 2 < r2:
                        return True
        return False


class Field:
    def __init__(self, c2, s2, coh, ok):
        self.c2, self.s2, self.coh, self.ok = c2, s2, coh, ok
        self.H, self.W = coh.shape

    def at(self, x, y):
        if not (1 <= x < self.W - 2 and 1 <= y < self.H - 2):
            return None
        i, j = int(x), int(y)
        if not self.ok[j, i]:
            return None
        fx, fy = x - i, y - j
        c = s = co = 0
        for dj, di, w in ((0, 0, (1 - fx) * (1 - fy)), (0, 1, fx * (1 - fy)), (1, 0, (1 - fx) * fy), (1, 1, fx * fy)):
            c += w * self.c2[j + dj, i + di]
            s += w * self.s2[j + dj, i + di]
            co += w * self.coh[j + dj, i + di]
        th = .5 * math.atan2(s, c)
        return math.cos(th), math.sin(th), co


def integrate(F, G, x, y, d0, dtest, step, cmin, tag, maxn=4000, maxturn=.5):
    pts = []
    dx, dy = d0
    skip = int(math.ceil(2.2 * dtest / step))
    for n in range(maxn):
        v = F.at(x, y)
        if v is None or v[2] < cmin:
            break
        vx, vy, _ = v
        if vx * dx + vy * dy < 0:
            vx, vy = -vx, -vy
        w = F.at(x + vx * step / 2, y + vy * step / 2)
        if w is None:
            break
        wx, wy, _ = w
        if wx * vx + wy * vy < 0:
            wx, wy = -wx, -wy
        if n and wx * dx + wy * dy < math.cos(maxturn):
            break
        nx, ny = x + wx * step, y + wy * step
        if G.near(nx, ny, dtest):
            break
        if len(pts) > skip:          # against itself: a spiral's next turn
            q = np.array(pts[:-skip])
            if np.min((q[:, 0] - nx) ** 2 + (q[:, 1] - ny) ** 2) < dtest * dtest:
                break
        pts.append((nx, ny))
        x, y, dx, dy = nx, ny, wx, wy
    return pts


def streamlines(F, dseps, step=1.5, ratio=.55, cmin=.45, minlen=2.0):
    G = Grid()
    lines = []
    H, W = F.H, F.W
    for lv, ds in enumerate(dseps):
        dtest = ds * ratio
        Qu = deque(P for _, P in lines)
        seeds = [(x, y) for y in np.arange(ds / 2, H, ds) for x in np.arange(ds / 2, W, ds)]

        def grow(sx, sy):
            v = F.at(sx, sy)
            if not v or v[2] < cmin or G.near(sx, sy, ds):
                return None
            vx, vy, _ = v
            a = integrate(F, G, sx, sy, (vx, vy), dtest, step, cmin, len(lines))
            b = integrate(F, G, sx, sy, (-vx, -vy), dtest, step, cmin, len(lines))
            P = np.array(b[::-1] + [(sx, sy)] + a)
            if len(P) * step < minlen * ds:
                return None
            for i, (x, y) in enumerate(P):
                G.add(x, y, len(lines), i)
            lines.append((lv, P))
            return P
        si = 0
        while True:
            if Qu:
                L = Qu.popleft()
                for i in range(0, len(L), max(2, int(ds / step / 2))):
                    j, k = min(i + 1, len(L) - 1), max(i - 1, 0)
                    tx, ty = L[j] - L[k]
                    n = math.hypot(tx, ty) or 1
                    tx, ty = tx / n, ty / n
                    for sg in (1, -1):
                        P = grow(L[i][0] - ty * ds * sg, L[i][1] + tx * ds * sg)
                        if P is not None:
                            Qu.append(P)
            elif si < len(seeds):
                P = grow(*seeds[si])
                si += 1
                if P is not None:
                    Qu.append(P)
            else:
                break
    return lines


# 4. clouds -------------------------------------------------------------------------------------------------------
def puffs(cx, cy, rx, ry):
    """a cumulus that fills one oval: a row of puffs along a flat base, bigger toward the middle, and one or two on
    top, listed back to front (the tops behind, then the row from its smallest puff to its biggest). Deterministic:
    the jitter comes from the oval itself."""
    rng = np.random.default_rng(int(cx * 7 + cy * 13 + rx))
    base = cy + ry * .62
    n = max(3, int(round(2 * rx / ry)))
    row = []
    for i in range(n):
        u = -1 + 2 * (i + .5) / n
        x = cx + u * rx * .8 + rng.uniform(-.05, .05) * rx
        r = ry * (.4 + .26 * math.cos(u * math.pi / 2)) * rng.uniform(.92, 1.1)
        row.append((x, base - r * .78, r))
    k = 1 if n < 5 else 2
    top = []
    for j in range(k):
        u = ((j + .5) / k * 2 - 1) * .32 if k > 1 else rng.uniform(-.12, .12)
        r = ry * .6 * rng.uniform(.94, 1.06)
        top.append((cx + u * rx, cy - ry * .1, r))
    return top + sorted(row, key=lambda c: c[2])


def cloud_arcs(step=2.0):
    """the visible arcs of every puff: the parts that no puff in front of it covers, upper side only, so each cloud
    reads as an ink outline with its overlaps, sitting open on the current below it"""
    out, discs = [], []
    for (cx, cy, rx, ry) in CLOUDS:
        C = puffs(cx, cy, rx, ry)
        base = cy + ry * .62
        discs += C
        for i, (x, y, r) in enumerate(C):
            m = max(12, int(2 * math.pi * r / step))
            a = np.linspace(0, 2 * math.pi, m, endpoint=False)
            px, py = x + r * np.cos(a), y + r * np.sin(a)
            vis = (py < base - .5) & (py < y + r * .3)
            for (x2, y2, r2) in C[i + 1:]:
                vis &= (px - x2) ** 2 + (py - y2) ** 2 > (r2 + .6) ** 2
            # runs of visible points, the circle wrapped round so a run may cross angle 0
            if vis.all():
                out.append(np.c_[px, py][np.r_[np.arange(m), 0]])
                continue
            s0 = int(np.argmin(vis))
            idx = np.r_[np.arange(s0, m), np.arange(0, s0)]
            run = []
            for j in idx:
                if vis[j]:
                    run.append((px[j], py[j]))
                elif run:
                    if len(run) >= 3:
                        out.append(np.array(run))
                    run = []
            if len(run) >= 3:
                out.append(np.array(run))
    return out, discs


# ------------------------------------------------------------------------------------------------------------------
def cloud_groups():
    """how many arcs cloud_arcs() makes for each cloud, in order, so the page can move each cloud as one body"""
    global CLOUDS
    every, cg = list(CLOUDS), []
    try:
        for c in every:
            CLOUDS = [c]
            cg.append(len(cloud_arcs()[0]))
    finally:
        CLOUDS = every
    return cg


def bake():
    im = load()
    H, W = im.shape
    drawn = drawn_islands(im)
    land_drawn = np.zeros((H, W), bool)
    for m in drawn.values():
        land_drawn |= m
    isles, peaks = place_coasts(drawn)
    land_real = raster(isles, H, W)
    land = land_drawn | land_real
    B = bubbles(im, ndi.binary_dilation(land, iterations=4))
    arcs, discs = cloud_arcs()
    sky = disks(discs, H, W, 0)
    B = [b for b in B if not sky[int(b[1]), int(b[0])]]
    c2, s2, coh = grain(im)
    ok = ~ndi.binary_dilation(land, iterations=6) & ~disks(B, H, W, 3) & ~disks(discs, H, W, 5)
    cur = streamlines(Field(c2, s2, coh, ok), LEVELS)
    clouds = [(0, P) for P in arcs]
    # the honu heads along the flow where it swims
    hx, hy = HONU
    c, s = c2[hy, hx], s2[hy, hx]
    th = .5 * math.atan2(s, c)
    hang = math.degrees(th)
    if math.cos(th) > 0:          # face west, with the eddy's flow there
        hang += 180
    x0 = min(p[:, 0].min() for p in isles)
    x1 = max(p[:, 0].max() for p in isles)
    y0 = min(p[:, 1].min() for p in isles)
    y1 = max(p[:, 1].max() for p in isles)

    def pack(items, eps):
        lv = {}
        for l, P in items:
            P = rdp(np.asarray(P, float), eps)
            if len(P) >= 2:
                lv.setdefault(l, []).append(enc_line(P))
        return [lv.get(i, []) for i in range(len(LEVELS))]
    Bs = sorted(B, key=lambda b: (round(b[0]), round(b[1])))
    bv, px, py = [], 0, 0
    for x, y, r in Bs:
        qx, qy = int(round(x / Q)), int(round(y / Q))
        bv += [qx - px, qy - py, int(round(r / Q))]
        px, py = qx, qy
    data = {
        'w': W, 'h': H, 'q': Q, 'lv': LEVELS,
        'chain': [round(v) for v in (x0, y0, x1, y1)],
        'isles': [enc_line(rdp(p, .3)) for p in isles],
        'peaks': [[round(x), round(y), h, round(s, 4)] for x, y, h, s in peaks],
        'cur': pack(cur, .3),
        'cloud': pack(clouds, .3),
        'bub': enc(bv),
        'honu': [hx, hy, round(hang)],
        'you': list(YOU),
        'cg': cloud_groups(),
    }
    assert sum(data['cg']) == len(data['cloud'][0]), (data['cg'], len(data['cloud'][0]))
    stats = {'currents': {i: round(sum(np.hypot(*np.diff(P, axis=0).T).sum() for l, P in cur if l == i)) for i in range(len(LEVELS))},
             'clouds': round(sum(np.hypot(*np.diff(P, axis=0).T).sum() for l, P in clouds)), 'bubbles': len(B)}
    return data, stats


def write(templates, data):
    js = json.dumps(data, separators=(',', ':'))
    html = '<canvas class="isles-cv" aria-hidden="true"></canvas><script type="application/json" class="isles-data">' + js + '</script>'
    for p in templates:
        t = open(p).read()
        new, n = re.subn(r"<!--ISLES-->.*?<!--/ISLES-->", lambda m: "<!--ISLES-->" + html + "<!--/ISLES-->", t, flags=re.S)
        assert n == 1, f"{p}: needs one <!--ISLES--><!--/ISLES--> pair"
        if new != t:
            open(p, 'w').write(new)
    return len(js)


if __name__ == '__main__':
    args = sys.argv[1:]
    out_json = None
    if '--json' in args:
        i = args.index('--json')
        out_json = args[i + 1]
        del args[i:i + 2]
    data, stats = bake()
    print(stats)
    if out_json:
        json.dump(data, open(out_json, 'w'), separators=(',', ':'))
        print('wrote', out_json, os.path.getsize(out_json), 'bytes')
    if args:
        print('islands data block:', write(args, data), 'bytes')
