"""Write map.json (the island outlines and each island's highest peak) from tools/home_islands.py, for the node bake."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import home_islands as h
peaks = [[round((lon - h.LON0) * h.K * 1000), round((h.LAT0 - lat) * 1000), m] for _, lat, lon, m in h.PEAKS]
def inside(p, x, y):
    ins = False; n = len(p) // 2
    for i in range(n):
        j = (i - 1) % n; x1, y1, x2, y2 = p[2 * j], p[2 * j + 1], p[2 * i], p[2 * i + 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: ins = not ins
    return ins
isles = [{"name": n, "p": r, "peak": max([m for x, y, m in peaks if inside(r, x, y)] or [0])} for n, r in h.ISLANDS]
json.dump({"w": h.MAP_W, "h": h.MAP_H, "isles": isles, "peaks": peaks}, open(os.path.join(HERE, 'map.json'), 'w'))
print(', '.join(f"{i['name']} {i['peak']} m" for i in isles))
