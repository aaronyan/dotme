"""Theme tokens: data/themes.json -> src/shared/themes.css, plus a contrast and Color Studio check.

Usage:
  python3 tools/themes.py           regenerate src/shared/themes.css and print the contrast report
  python3 tools/themes.py --check   change nothing; exit 1 if themes.css is stale, a hex is not from
                                    Color Studio (and has no 'mix' recipe), or a contrast floor fails

Contrast floors (WCAG 2.x): text pairs 4.5:1, chart marks and focus rings 3:1. Every pair is checked
in both modes, for the base tokens and again inside every story scope (a story inherits what it does
not override). A pair is skipped where the scope has neither token.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data/themes.json"
STUDIO = ROOT / "data/automattic-color-studio-colors.json"
CSS = ROOT / "src/shared/themes.css"
FLOOR = {"text": 4.5, "marks": 3.0}


def lum(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    x, y = sorted([lum(a), lum(b)], reverse=True)
    return (x + 0.05) / (y + 0.05)


def studio_names():
    names = {}
    for k, v in json.loads(STUDIO.read_text())["colors"].items():
        v = v.lower()
        if len(v) == 4:
            v = "#" + "".join(c * 2 for c in v[1:])
        names.setdefault(v, k)
    return names


def value(tok, mode):
    if "alias" in tok:
        return "var(--%s)" % tok["alias"]
    return tok[mode]


def decls(tokens, mode, only_diff=False):
    return ";".join("--%s:%s" % (k, value(t, mode)) for k, t in tokens.items()
                    if not (only_diff and ("alias" in t or t["light"] == t["dark"])))


def build_css(T):
    """Literal values per mode, no light-dark(): Safari does not reliably re-resolve light-dark()
    inside custom properties when color-scheme changes at runtime, so the header toggle would do nothing there.
    Light values are the default; dark values apply under <html data-theme=dark> (set before first paint by
    theme-head.tpl.html), or under a dark system setting if that script never ran."""
    out = [
        "/* Site theme: shared base tokens, per-story accent scopes, light and dark.",
        "   GENERATED from data/themes.json by tools/themes.py. Do not edit by hand: edit the JSON and rerun.",
        "   Inlined at the top of every page's <head> by build.py, so pages never fetch it.",
        "   Mode: light values by default, dark values under <html data-theme=dark> (set before first paint",
        "   by theme-head.tpl.html). No light-dark(): Safari does not re-resolve it when the toggle flips color-scheme.",
        "   Story: <html data-story=impact|money|movie> swaps the accent set. Roles and how to add a colour or a story: docs/themes.md */",
    ]
    def sw(mode, only_diff=False):
        r = []
        for key, s in T["stories"].items():
            for role in T["swatches"]:
                t = s["tokens"].get(role)
                if t is None or (only_diff and ("alias" in t or t["light"] == t["dark"])):
                    continue
                r.append("--%s-%s:%s" % (key, role, value(t, mode)))
        return ";".join(r)
    dark_root = ":root[data-theme=dark]"
    nojs = ":root:not([data-theme])"
    out.append(":root{color-scheme:light;\n" + decls(T["base"], "light") + ";\n" + sw("light") + "}")
    base_dark = decls(T["base"], "dark", True) + ";\n" + sw("dark", True)
    out.append(dark_root + "{color-scheme:dark;\n" + base_dark + "}")
    out.append("@media (prefers-color-scheme:dark){" + nojs + "{color-scheme:dark;" + base_dark + "}}")
    for key, s in T["stories"].items():
        sel = "[data-story=%s]" % key
        out.append("/* %s: %s */\n%s{%s}" % (s["title"], s["hue"], sel, decls(s["tokens"], "light")))
        d = decls(s["tokens"], "dark", True)
        if d:
            out.append("%s%s,%s %s{%s}" % (dark_root, sel, dark_root, sel, d))
            out.append("@media (prefers-color-scheme:dark){%s%s,%s %s{%s}}" % (nojs, sel, nojs, sel, d))
    return "\n".join(out) + "\n"


def resolve(scope, name, mode, seen=()):
    t = scope.get(name)
    if t is None or name in seen:
        return None
    if "alias" in t:
        return resolve(scope, t["alias"], mode, seen + (name,))
    return t[mode]


def check(T):
    names, problems, report = studio_names(), [], []
    scopes = {"base": T["base"]}
    for key, s in T["stories"].items():
        scopes[key] = {**T["base"], **s["tokens"]}
    for sname, scope in scopes.items():
        own = T["base"] if sname == "base" else T["stories"][sname]["tokens"]
        for k, t in own.items():
            if "alias" in t:
                continue
            for mode in T["modes"]:
                h = t[mode].lower()
                if h not in names and not t.get("mix", {}).get(mode):
                    problems.append("%s.%s %s %s is not a Color Studio value" % (sname, k, mode, h))
        for kind, pairs in T["contrast"].items():
            for fg, bg in pairs:
                if fg not in scope or bg not in scope:
                    continue
                if sname != "base" and fg not in own and bg not in own:
                    continue
                for mode in T["modes"]:
                    a, b = resolve(scope, fg, mode), resolve(scope, bg, mode)
                    r = ratio(a, b)
                    ok = r >= FLOOR[kind]
                    report.append("%-6s %-5s %-6s %-12s on %-8s %s on %s %5.2f %s" % (
                        sname, mode, kind, fg, bg, a, b, r, "ok" if ok else "FAIL"))
                    if not ok:
                        problems.append(report[-1])
    return problems, report


def main():
    T = json.loads(DATA.read_text())
    css = build_css(T)
    problems, report = check(T)
    if "--check" in sys.argv:
        if not CSS.exists() or CSS.read_text() != css:
            problems.append("src/shared/themes.css is stale: run python3 tools/themes.py")
    else:
        CSS.write_text(css)
        print("\n".join(report))
        print("wrote", CSS.relative_to(ROOT))
    for p in problems:
        print("PROBLEM", p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
