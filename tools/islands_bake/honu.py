"""python3 honu.py packed.json cx cy : where the honu rides. Looks on rings 120 to 320 map units round an eddy centre
for the spot farthest from every baked line (so it sits between two turns) and points it along the nearer line."""
import json, sys, math
A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'; D = {c: i for i, c in enumerate(A)}
def dec(s, q):
    out = []; x = y = 0; odd = False; i = 0
    while i < len(s):
        v = 0; sh = 0
        while True:
            c = D[s[i]]; i += 1; v += (c & 31) << sh; sh += 5
            if not c & 32: break
        v = -(v + 1) // 2 if v & 1 else v // 2
        if odd: y += v; out.append((x * q, y * q))
        else: x += v
        odd = not odd
    return out
def find(data, cx, cy):
    lines = [dec(s, data['q']) for st in data['s'] for s in st[1:]]
    segs = [(P[i], P[i - 1]) for P in lines for i in range(1, len(P))]
    best = None
    for r in range(120, 330, 15):
        for a in range(0, 360, 6):
            x, y = cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
            dmin, tang = 1e9, 0
            for (p, q) in segs:
                ex, ey = q[0] - p[0], q[1] - p[1]; L = ex * ex + ey * ey or 1
                t = max(0, min(1, ((x - p[0]) * ex + (y - p[1]) * ey) / L)); d = math.hypot(x - p[0] - t * ex, y - p[1] - t * ey)
                if d < dmin: dmin, tang = d, math.degrees(math.atan2(ey, ex))
            if best is None or dmin > best[0]: best = (dmin, x, y, tang, r)
    return best
if __name__ == '__main__':
    data = json.load(open(sys.argv[1])); b = find(data, float(sys.argv[2]), float(sys.argv[3]))
    print('clearance %.0f at %.0f %.0f heading %.0f (ring %d)' % b)
