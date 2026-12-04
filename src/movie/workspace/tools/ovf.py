"""Horizontal overflow check: no element past the right edge, and a sideways scroll goes nowhere.

usage: python3 tools/ovf.py      (360x640, 390x844, 1440x900; light and dark; touch on phones)
Exits 1 on any overflow.
"""
import sys, os, asyncio
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import browser, open_page

OVF_JS = '''() => { const W = document.documentElement.clientWidth, o = [];
  document.querySelectorAll('body *').forEach(e => { if (e.closest('.sr,#probe')) return; const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > W + .5) o.push(e.tagName + '.' + (e.className || '') + '#' + e.id + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); });
  return { sw: document.documentElement.scrollWidth, W, o: o.slice(0, 10) }; }'''


async def main():
    bad = 0
    async with async_playwright() as p:
        b = await browser(p)
        for (w, h) in [(360, 640), (390, 844), (1440, 900)]:
            for cs in ['light', 'dark']:
                pg, errs = await open_page(b, w, h, cs)
                total = await pg.evaluate('document.documentElement.scrollHeight')
                worst = None
                for y in range(0, total, h):
                    await pg.evaluate('y => window.scrollTo(0, y)', y); await pg.wait_for_timeout(60)
                    r = await pg.evaluate(OVF_JS)
                    if r['o'] or r['sw'] > r['W']: worst = (y, r); break
                await pg.evaluate('window.scrollTo(300, 2000)'); await pg.wait_for_timeout(100)
                sx = await pg.evaluate('scrollX')
                ok = worst is None and sx == 0
                bad += not ok
                print('%dx%d %-5s %s scrollX=%d' % (w, h, cs, 'ok' if ok else 'OVERFLOW', sx))
                if worst: print('   at y=%d scrollWidth %d vs %d' % (worst[0], worst[1]['sw'], worst[1]['W'])); [print('    ', x) for x in worst[1]['o']]
                await pg.close()
        await b.close()
    sys.exit(1 if bad else 0)

asyncio.run(main())
