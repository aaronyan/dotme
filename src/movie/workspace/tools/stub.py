"""Write tools/test-stub.html: test.html with scenes-a and/or scenes-b swapped for stub scenes (a ring of 144 dots
and the stage outline), so page layout can be measured while A or B are mid-change.

usage: python3 tools/stub.py [a] [b]     (default: stub both)
then:  EEAAO_URL=tools/test-stub.html python3 tools/measure.py ...
"""
import os, sys, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
which = [a for a in sys.argv[1:] if a in ('a', 'b')] or ['a', 'b']
t = open(os.path.join(ROOT, 'test.html'), encoding='utf-8').read()
FIELD = ['hero', 'all', 'bagel', 'letgo', 'here', 'end']
NAMES = {'a': ['hero', 'all', 'tabs', 'jump', 'rocks'], 'b': ['find', 'cycle', 'bagel', 'kind', 'oscars', 'letgo', 'here', 'end']}
def stub(names):
    return '\n'.join("registerScene('%s', { field: %s, layout(st) { const g = ringGeo(st); for (let i = 0; i < 144; i++) { const [x, y] = ringXY(g, i, 144); put(i, x, y, ringDotR(g.R, 144), 'p1'); } you(g.cx, g.cy, 7); },"
                     " draw(st, a) { ctx.globalAlpha = a; ctx.setLineDash([4, 4]); ctx.strokeStyle = C.muted; ctx.strokeRect(st.x + .5, st.y + .5, st.w - 1, st.h - 1); ctx.setLineDash([]); ctx.globalAlpha = 1; } });"
                     % (n, 'true' if n in FIELD else 'false') for n in names)
src = {k: open(os.path.join(ROOT, 'src', 'scenes-%s.js' % k), encoding='utf-8').read().rstrip() for k in 'ab'}
for k in which:
    assert src[k] in t, 'scenes-%s.js not found verbatim in test.html; rebuild first' % k
    t = t.replace(src[k], '/* stub scenes-%s */\n' % k + stub(NAMES[k]), 1)
open(os.path.join(ROOT, 'tools', 'test-stub.html'), 'w', encoding='utf-8').write(t)
print('wrote tools/test-stub.html (stubbed: %s)' % ', '.join(which))
