"""Bake the homepage sea: a still frame of the trade wind over the islands, as compact streams for the page.

The recipe that made data/islands-flow.json (run from this folder; node 22 and python 3; the big files land in out/,
which git ignores; the solver is deterministic, so the same commands give the same picture):

    python3 map.py                       # island outlines and peaks from ../home_islands.py -> map.json
    node flow.js --cell 12 --re 1200 --wdeg 1.5 --tdir 1100 --tspd 1800 --gust 1 --tgust 400 --steps 42000 --tag C
    node streaks.js --tag C --run 10000 --snaps 9 --gap 350 --wdeg 1.0 --gust 0 --age 11000 --out D
    python3 pack.py out/D-s8.json ../../data/islands-flow.json --honu 2703 3299 90
    cd ../.. && python3 tools/home_islands.py src/home/index.tpl.html

flow.js runs sim.js (a D2Q9 lattice Boltzmann solver, from research/islands-fluid-sim) on every bit of sea any
layout can show, in map units, 12 to a cell, with the wind from the east northeast (22 degrees below west), until the
Big Island and Maui shed eddies (about 15 minutes here). A small gust seeds the shear layers so they roll up into
more than one eddy. streaks.js then lets smoke-wire streams in from the upwind edges, one every 135 map units, and
carries them through the live flow, so they bend round the coasts, run fast through the channels and wind up into
spirals in the lee; it saves snapshots, and snapshot 8 is the one on the page. honu.py finds where the honu rides.

This script tidies one snapshot for the page: each line is smoothed (the lattice rings a little), then kept only where
it is at least 0.68 of the stream spacing from every line kept before it (longest lines first, alternating control
and variant so neither wins the eddies), so bunched streams read as one line and spirals as even turns. That is done
twice: once with every stream, and once with every other stream at twice the spacing, for small maps. Then each line
is simplified, cut to the part any layout can show, and written as zigzag varints, 5 bits a character.

    python3 pack.py snapshot.json out.json [--tol 7] [--q 4] [--sep .68] [--minlen 6] [--honu x y deg]
"""
import json, math, sys
from declutter import declutter
A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
U = (-2480, 7680, -2100, 6290)            # every map point any layout can show, grown a little


def rdp(P, tol):
    if len(P) < 3: return P
    keep = [False] * len(P); keep[0] = keep[-1] = True; st = [(0, len(P) - 1)]
    while st:
        a, b = st.pop(); ax, ay = P[a]; bx, by = P[b]; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy)
        best, bi = -1, -1
        for i in range(a + 1, b):
            px, py = P[i]
            d = abs(dy * (px - ax) - dx * (py - ay)) / L if L > 1e-9 else math.hypot(px - ax, py - ay)
            if d > best: best, bi = d, i
        if best > tol: keep[bi] = True; st += [(a, bi), (bi, b)]
    return [p for p, k in zip(P, keep) if k]


def enc(P, q):
    out = []; px = py = 0
    for x, y in P:
        X, Y = round(x / q), round(y / q)
        for v in (X - px, Y - py):
            v = v * 2 if v >= 0 else -v * 2 - 1
            while v >= 32: out.append(A[(v & 31) | 32]); v >>= 5
            out.append(A[v])
        px, py = X, Y
    return ''.join(out)


def encode(streams, tol, q):
    S = []; npts = 0
    for st in streams:
        lines = []
        for L in st['lines']:
            cur = []
            for p in [(L[i], L[i + 1]) for i in range(0, len(L), 2)] + [None]:
                if p is not None and U[0] <= p[0] <= U[1] and U[2] <= p[1] <= U[3]: cur.append(p); continue
                if len(cur) >= 2:
                    c = rdp(cur, tol); npts += len(c); lines.append(enc(c, q))
                cur = []
        if lines: S.append([st['j']] + lines)
    return S, npts


def opt(args, name, n=1, conv=float, default=None):
    if '--' + name not in args: return default
    i = args.index('--' + name); v = [conv(a) for a in args[i + 1:i + 1 + n]]
    return v if n > 1 else v[0]


if __name__ == '__main__':
    args = sys.argv[1:]
    snap = json.load(open(args[0])); a = snap['across']
    tol, q, sep, minlen = opt(args, 'tol', default=7), opt(args, 'q', conv=int, default=4), opt(args, 'sep', default=.68), opt(args, 'minlen', default=6)
    full = declutter(snap['streams'], sep * a, minlen * sep * a, box=U)
    half = declutter([st for st in snap['streams'] if st['j'] % 2 == 0], sep * 2 * a, minlen * sep * a, box=U, kind=lambda j: (j >> 1) & 1)
    s, n1 = encode(full, tol, q); p, n2 = encode(half, tol, q)
    data = {"wind": snap['wind'], "across": a, "q": q, "s": s, "p": p}
    honu = opt(args, 'honu', 3)
    if honu: data['honu'] = [round(v) for v in honu]
    blob = json.dumps(data, separators=(',', ':'))
    assert '<' not in blob
    open(args[1], 'w').write(blob + '\n')
    print(f"{len(s)} + {len(p)} streams, {n1 + n2} points, {len(blob)} bytes")
