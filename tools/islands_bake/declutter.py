"""Evenly spaced streaks: keep each stream's line only where it is at least `sep` map units from every line kept
before it (even streams first, so a phone that draws only those still gets whole lines). A line that folds back on
itself (a spiral) is held to the same rule against its own earlier turns."""
import math
def densify(L, h):
    out = [(L[0], L[1])]
    for i in range(2, len(L), 2):
        x0, y0 = out[-1] if False else (L[i - 2], L[i - 1]); x1, y1 = L[i], L[i + 1]
        d = math.hypot(x1 - x0, y1 - y0); m = max(1, int(d // h))
        for k in range(1, m + 1): out.append((x0 + (x1 - x0) * k / m, y0 + (y1 - y0) * k / m))
    return out
def smooth(P, sg):
    if sg <= 0 or len(P) < 5: return P
    r = int(sg * 2.5); w = [math.exp(-k * k / (2 * sg * sg)) for k in range(-r, r + 1)]; out = []
    for i in range(len(P)):
        if i < r or i >= len(P) - r: out.append(P[i]); continue
        sx = sy = sw = 0.0
        for k in range(-r, r + 1): sx += P[i + k][0] * w[k + r]; sy += P[i + k][1] * w[k + r]; sw += w[k + r]
        out.append((sx / sw, sy / sw))
    return out
SMOOTH = 3
def declutter(streams, sep, minlen, h=20, box=None, kind=lambda j: j & 1):
    grid = {}; C = sep
    def near(x, y, lid, arc):
        gi, gj = int(x // C), int(y // C)
        for j in (gj - 1, gj, gj + 1):
            for i in (gi - 1, gi, gi + 1):
                for (px, py, pl, pa) in grid.get((i, j), ()):
                    if pl == lid and abs(pa - arc) < 3 * sep: continue
                    if (px - x) ** 2 + (py - y) ** 2 < sep * sep: return True
        return False
    def put(p, lid, arc): grid.setdefault((int(p[0] // C), int(p[1] // C)), []).append((p[0], p[1], lid, arc))
    def pull(p, lid, arc): grid[(int(p[0] // C), int(p[1] // C))].remove((p[0], p[1], lid, arc))
    out = {s['j']: [] for s in streams}; lid = 0
    def inlen(L):
        t = 0
        for i in range(2, len(L), 2):
            if box is None or (box[0] <= L[i] <= box[1] and box[2] <= L[i + 1] <= box[3]): t += math.hypot(L[i] - L[i - 2], L[i + 1] - L[i - 1])
        return t
    work = sorted(((inlen(L), st['j'], L) for st in streams for L in st['lines']), key=lambda w: (-w[0], w[1]))
    queues = [[w for w in work if kind(w[1]) == k][::-1] for k in (0, 1)]; got = [0.0, 0.0]
    def balanced():
        while queues[0] or queues[1]:
            k = 0 if (got[0] <= got[1] and queues[0]) or not queues[1] else 1
            yield k, queues[k].pop()
    for k, (_, j, L) in balanced():
        before = sum(len(x) for x in out[j])
        keep = out[j]
        if True:
            lid += 1; P = smooth(densify(L, h), SMOOTH); seg = []; arc = 0.0; prev = None
            def flush():
                if seg and (len(seg) - 1) * h >= minlen: keep.append([c for p, a in seg for c in p])
                else:
                    for p, a in seg: pull(p, lid, a)
            for p in P:
                if prev is not None: arc += math.hypot(p[0] - prev[0], p[1] - prev[1])
                prev = p
                inbox = box is None or (box[0] <= p[0] <= box[1] and box[2] <= p[1] <= box[3])
                if inbox and not near(p[0], p[1], lid, arc): seg.append((p, arc)); put(p, lid, arc)
                else: flush(); seg = []
            flush()
        got[k] += (sum(len(x) for x in out[j]) - before) / 2 - 0.0
    return [{'j': s['j'], 'lines': out[s['j']]} for s in streams]
