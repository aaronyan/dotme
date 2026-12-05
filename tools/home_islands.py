"""The picture beside the homepage bio: Hawaii in an A/B test, drawn in bits.

    python3 tools/home_islands.py src/home/index.tpl.html [more templates...]

Rewrites what sits between <!--ISLES--> and <!--/ISLES--> in each template it is given: one canvas and a small
block of JSON with the outlines of the eight main Hawaiian islands and their highest points. The script in the
template (after the intro) reads that JSON and draws everything, so the map can fit itself to any screen.

The idea: the sea is traffic. Every sea mark is one visitor in an experiment, riding the trade wind in from the
northeast. Streams alternate between control (small squares) and the variant (small dots, with a few more marks, since
it converts a little better). The islands are stippled, every dot the same size, with a gap at each contour line, so
the volcanoes show as rings. One dot is yellow: you, in the variant, on your way in.

The sea is a still frame from a real simulation of the trade wind blowing past the islands: smooth parallel streams on
the windward side, jets through the channels, and eddies rolling up in the lee of the Big Island and Maui. It was
baked offline by tools/islands_bake/ (pack.py there has the recipe) into data/islands-flow.json, which this script
copies in: every stream as a few encoded lines in map units, a second, sparser set for small maps, and where the honu
rides. The page only lays those lines out at its own size; nothing is simulated or fetched when it loads.

The outlines below are Natural Earth's 1:10m land polygons (public domain), cut down to about 250 points.
Units: 1 = 0.001 degree of latitude. x runs east from 160.3 W (already shrunk by cos(20.6 deg) so shapes are true),
y runs south from 22.3 N. The same every time; nothing is fetched when the page loads.
"""
import json
import math
import os
import re
import sys

LON0, LAT0 = -160.3, 22.3
K = math.cos(math.radians(20.6))
MAP_W, MAP_H = 5195, 3450

# name, then x,y,x,y,... around the coast
ISLANDS = [
    ("Niihau", [
        174, 300, 207, 293, 225, 299, 233, 317, 206, 362, 213, 389, 201, 407, 120, 451, 95, 516, 83, 520, 60, 507,
        51, 449, 61, 425, 98, 388, 165, 344
    ]),
    ("Kauai", [
        935, 149, 943, 154, 941, 192, 919, 242, 905, 250, 904, 342, 881, 347, 891, 363, 886, 370, 875, 369, 808,
        431, 664, 398, 651, 408, 593, 349, 506, 322, 495, 295, 480, 281, 481, 234, 528, 185, 531, 159, 546, 143,
        591, 131, 694, 67, 741, 92, 749, 91, 749, 76, 766, 70, 816, 79, 843, 65, 882, 77, 925, 116
    ]),
    ("Oahu", [
        2427, 948, 2483, 994, 2430, 1041, 2419, 1018, 2330, 1046, 2311, 1023, 2265, 1002, 2251, 968, 2232, 983,
        2242, 994, 2203, 997, 2209, 989, 2187, 984, 2183, 952, 2217, 928, 2190, 911, 2182, 928, 2161, 909, 2163,
        941, 2134, 917, 2176, 966, 2171, 982, 2065, 1006, 2045, 995, 2027, 934, 1988, 896, 1978, 855, 1961, 841,
        1940, 817, 1938, 767, 1892, 725, 1932, 715, 2040, 714, 2047, 696, 2091, 664, 2106, 629, 2139, 599, 2181,
        591, 2215, 622, 2232, 655, 2228, 672, 2274, 742, 2290, 744, 2306, 766, 2306, 789, 2294, 795, 2301, 839,
        2321, 847, 2337, 871, 2362, 887, 2377, 867, 2363, 857, 2365, 846, 2410, 841, 2399, 862, 2398, 895, 2425, 916
    ]),
    ("Molokai", [
        3324, 1129, 3364, 1143, 3347, 1176, 3282, 1224, 3211, 1247, 3138, 1236, 3021, 1201, 2833, 1213, 2815, 1205,
        2804, 1172, 2822, 1144, 2854, 1120, 2858, 1100, 2846, 1078, 2856, 1078, 2905, 1083, 2912, 1095, 3099, 1117,
        3112, 1089, 3121, 1087, 3138, 1122, 3185, 1135, 3276, 1122
    ]),
    ("Lanai", [
        3231, 1423, 3273, 1487, 3247, 1536, 3170, 1565, 3124, 1568, 3101, 1517, 3096, 1454, 3041, 1429, 3030, 1410,
        3037, 1389, 3098, 1373, 3189, 1386
    ]),
    ("Kahoolawe", [
        3499, 1702, 3523, 1729, 3510, 1759, 3525, 1768, 3515, 1787, 3464, 1783, 3420, 1792, 3389, 1795, 3369, 1775,
        3381, 1760, 3455, 1709
    ]),
    ("Maui", [
        4023, 1500, 4044, 1543, 4039, 1582, 4022, 1614, 3999, 1621, 3980, 1649, 3954, 1649, 3904, 1675, 3834, 1674,
        3742, 1719, 3695, 1708, 3643, 1713, 3602, 1664, 3611, 1639, 3590, 1519, 3570, 1503, 3556, 1504, 3525, 1526,
        3458, 1492, 3445, 1493, 3384, 1418, 3374, 1384, 3383, 1336, 3401, 1297, 3413, 1295, 3430, 1273, 3465, 1267,
        3517, 1297, 3574, 1396, 3591, 1394, 3601, 1382, 3671, 1376, 3716, 1349, 3761, 1350, 3813, 1368, 3871, 1437,
        3890, 1433, 3913, 1464
    ]),
    ("Hawaii", [
        5055, 2733, 5105, 2755, 5135, 2793, 5132, 2820, 5078, 2887, 5037, 2903, 4978, 2961, 4938, 2972, 4936, 2984,
        4903, 2992, 4874, 3014, 4771, 3044, 4732, 3035, 4689, 3041, 4620, 3096, 4587, 3106, 4490, 3162, 4450, 3202,
        4444, 3254, 4398, 3303, 4382, 3344, 4329, 3394, 4321, 3389, 4322, 3367, 4302, 3351, 4196, 3287, 4139, 3271,
        4127, 3234, 4115, 3230, 4100, 3161, 4130, 2940, 4066, 2786, 4068, 2764, 4052, 2720, 4026, 2668, 3991, 2632,
        3969, 2569, 3989, 2517, 4028, 2486, 4055, 2446, 4094, 2431, 4144, 2349, 4165, 2325, 4179, 2324, 4190, 2280,
        4135, 2195, 4121, 2151, 4119, 2083, 4149, 2037, 4183, 2037, 4270, 2056, 4295, 2104, 4354, 2132, 4412, 2177,
        4468, 2174, 4567, 2210, 4804, 2353, 4880, 2440, 4881, 2573, 4907, 2572, 4944, 2554, 4971, 2573, 4983, 2594,
        4980, 2637, 4992, 2664
    ]),
]

# the high points: name, latitude, longitude, height in metres. They size the land dots.
PEAKS = [
    ("Mauna Kea", 19.82, -155.47, 4207),
    ("Mauna Loa", 19.475, -155.608, 4169),
    ("Hualalai", 19.69, -155.87, 2521),
    ("Kohala", 20.086, -155.717, 1670),
    ("Kilauea", 19.42, -155.29, 1247),
    ("Haleakala", 20.71, -156.25, 3055),
    ("Puu Kukui", 20.89, -156.586, 1764),
    ("Kamakou", 21.106, -156.868, 1512),
    ("Lanaihale", 20.812, -156.873, 1026),
    ("Lua Makika", 20.56, -156.57, 450),
    ("Kaala", 21.507, -158.143, 1220),
    ("Konahuanui", 21.35, -157.79, 960),
    ("Kawaikini", 22.058, -159.497, 1598),
    ("Paniau", 21.94, -160.08, 381),
]


FLOW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'islands-flow.json')


def build():
    peaks = [[round((lon - LON0) * K * 1000), round((LAT0 - lat) * 1000), h] for _, lat, lon, h in PEAKS]
    flow = json.load(open(FLOW))
    data = {"w": MAP_W, "h": MAP_H, "isles": [ring for _, ring in ISLANDS], "peaks": peaks, "flow": flow}
    blob = json.dumps(data, separators=(",", ":"))
    assert "<" not in blob
    return ('<canvas class="isles-cv" aria-hidden="true"></canvas>'
            f'<script type="application/json" class="isles-data">{blob}</script>')


def main(paths):
    html = build()
    for p in paths:
        t = open(p).read()
        new, n = re.subn(r"<!--ISLES-->.*?<!--/ISLES-->", lambda m: "<!--ISLES-->" + html + "<!--/ISLES-->", t, flags=re.S)
        assert n == 1, f"{p}: needs one <!--ISLES--><!--/ISLES--> pair"
        open(p, "w").write(new)
    print(f"{len(ISLANDS)} islands, {sum(len(r) // 2 for _, r in ISLANDS)} outline points, {len(PEAKS)} peaks, a baked sea, {len(html)} bytes")


if __name__ == "__main__":
    main(sys.argv[1:])
