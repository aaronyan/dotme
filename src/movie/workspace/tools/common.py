"""Shared helpers for the eeaao2 test tools (Builder C). Playwright + system Chrome, test.html."""
import os
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(ROOT, os.environ.get('EEAAO_URL', 'test.html'))
SIZES = [(1440, 900), (390, 844), (360, 640)]


def size_list(s):
    return [tuple(map(int, x.split('x'))) for x in s.split(',')]


async def browser(p):
    return await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])


async def open_page(b, w, h, scheme='light', reduce=False, touch=None, query=''):
    touch = (w < 600) if touch is None else touch
    pg = await b.new_page(viewport={'width': w, 'height': h}, color_scheme=scheme,
                          reduced_motion='reduce' if reduce else 'no-preference',
                          has_touch=touch, is_mobile=touch)
    errs = []
    pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    await pg.goto(URL + query)
    await pg.wait_for_timeout(1200)
    return pg, errs


# JS: list the steps with their scene, sub, tall/quote flags and absolute geometry
STEPS_JS = '''() => [...document.querySelectorAll('.step')].map((s, i) => {
  const c = s.querySelector('.card, .q'); const r = s.getBoundingClientRect();
  return { i, scene: s.dataset.scene, sub: +(s.dataset.sub || 0), tall: s.classList.contains('tall'), quote: s.classList.contains('quote'),
    top: r.top + scrollY, h: r.height, hasCard: !!c,
    T: c ? parseFloat(c.style.top) : null, ch: c ? c.offsetHeight : 0,
    M: c ? parseFloat(getComputedStyle(c).marginTop) : 0 };
})'''


def rest_y(st, H, p=None):
    """Scroll position where a step's card is stuck (at rest). p in 0..1 picks a point through a tall step."""
    if st['scene'] == 'hero' or not st['hasCard']:
        return st['top']
    T = st['T'] if st['T'] == st['T'] and st['T'] is not None else H * .6
    y0 = st['top'] + st['M'] - T            # card arrives at its stuck place
    y1 = st['top'] + st['h'] - T - st['ch']  # card about to come unstuck
    if p is None:
        return y0 + (y1 - y0) * (.15 if st['tall'] else .35)
    return y0 + (y1 - y0) * p


def pick(steps, spec):
    """spec: scene, scene/sub, scene:p or scene/sub:p"""
    p = None
    if ':' in spec:
        spec, p = spec.split(':'); p = float(p)
    sub = 0
    if '/' in spec:
        spec, sub = spec.split('/'); sub = int(sub)
    for st in steps:
        if st['scene'] == spec and st['sub'] == sub:
            return st, p
    raise SystemExit('no step ' + spec + '/' + str(sub))
