"""Keyboard pass: Tab through the page in order, check focus is visible, press every story control.

usage: python3 tools/kbd.py [WxH,...] [reduce]
For each focus stop: id or text, the scene, target height, outline, whether the element (and its card) is visible.
On each story control: Enter, then Space (hold-btn: Space held 1.5 s), then reads its live region and aria-pressed.
Shared site controls (nav, arrow, section rail, More band) are listed apart and not counted.
Exits 1 on a trap, an invisible focus, a v2 control without a live message, or a console error.
"""
import sys, os, asyncio
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import browser, open_page, size_list

sizes = size_list(sys.argv[1]) if len(sys.argv) > 1 and 'x' in sys.argv[1] else [(1440, 900), (390, 844)]
reduce = 'reduce' in sys.argv
OUT = {'jump-btn': 'jump-out', 'rocks-btn': 'rocks-out', 'flip-btn': 'flip-out', 'letgo-btn': 'letgo-out', 'hold-btn': 'hold-out'}

INFO_JS = '''() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
  if (!e.dataset.kbdUid) e.dataset.kbdUid = String(window.__kbdN = (window.__kbdN || 0) + 1);
  const card = e.closest('.card'); let op = 1; for (let n = e; n; n = n.parentElement) op *= +getComputedStyle(n).opacity;
  const box = e.querySelector && e.querySelector('.sa-box'); const bo = box ? getComputedStyle(box) : null;
  const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || (bo && bo.outlineStyle !== 'none') || cs.boxShadow.includes('0px 0px 0px');
  return { id: e.id || (e.dataset.task !== undefined ? 'task' + e.dataset.task : e.tagName + ':' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28)),
    scene: document.body.dataset.scene, h: Math.round(r.height), w: Math.round(r.width), ring, inView: r.top >= 0 && r.bottom <= innerHeight, opacity: +op.toFixed(2),
    step: card ? card.closest('.step').classList.contains('on') : null, uid: e.dataset.kbdUid,
    site: !!e.closest('.sn, .sa, .srail, .mo') }; }'''


async def main():
    bad = 0
    async with async_playwright() as p:
        b = await browser(p)
        for (w, h) in sizes:
            pg, errs = await open_page(b, w, h, 'light', reduce, touch=False)
            print('\n%dx%d %s' % (w, h, 'reduced motion' if reduce else 'full motion'))
            seen, last = [], None
            site_bad, site_seen, site_notes = 0, 0, set()
            for i in range(80):
                await pg.keyboard.press('Tab'); await pg.wait_for_timeout(450)
                inf = await pg.evaluate(INFO_JS)
                if not inf: continue
                key = inf['id']
                if inf['uid'] == last:
                    print('  TRAP? focus stayed on', key); bad += 1; break
                last = inf['uid']
                if inf['uid'] in [s['uid'] for s in seen]:
                    break  # wrapped around
                seen.append(inf)
                flag = []
                if not inf['ring']: flag.append('no focus ring')
                if inf['h'] < 44 and inf.get('site'): flag.append('target under 44px')
                if inf['opacity'] < .9: flag.append('focused element at opacity %.2f' % inf['opacity'])
                if not inf['inView']: flag.append('not in view')
                if inf['h'] < 44 and (key.startswith('task') or key in OUT): flag.append('target under 44px')
                live = ''
                if key.startswith('task'):
                    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1200); await pg.keyboard.press('Space'); await pg.wait_for_timeout(400)
                    live = await pg.evaluate("document.getElementById('tabs-out').textContent")
                elif key == 'hold-btn':
                    if reduce:
                        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1500)
                    else:
                        await pg.keyboard.down('Space'); await pg.wait_for_timeout(1500)
                    during = await pg.evaluate("[document.getElementById('hold-btn').getAttribute('aria-pressed'), document.body.dataset.hold || '']")
                    if not reduce: await pg.keyboard.up('Space')
                    else: await pg.keyboard.press('Enter')
                    await pg.wait_for_timeout(500)
                    live = 'during=%s; ' % during + await pg.evaluate("document.getElementById('hold-out').textContent")
                elif key in OUT:
                    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(700)
                    a = await pg.evaluate("[document.getElementById('%s').textContent, document.activeElement.getAttribute('aria-pressed')]" % OUT[key])
                    await pg.keyboard.press('Space'); await pg.wait_for_timeout(700)
                    b2 = await pg.evaluate("[document.getElementById('%s').textContent, document.activeElement.getAttribute('aria-pressed')]" % OUT[key])
                    live = 'Enter=%r Space=%r' % (a, b2)
                if (key.startswith('task') or key in OUT) and not live.strip(' ;during=[]\'",'):
                    flag.append('no live message')
                if inf['site']:
                    site_bad += bool(flag); site_seen += 1
                    if flag: site_notes.add(key.split(' ')[0][:22] + ': ' + '; '.join(flag))
                    continue
                bad += bool(flag)
                print('  %-34s %-7s %3dx%-3d %s %s' % (key[:34], inf['scene'], inf['w'], inf['h'], ('; '.join(flag) or 'ok'), live[:110]))
            print('  shared site controls (nav, arrow, rail, More band; not counted): %d stops, %d with problems' % (site_seen, site_bad))
            for s in sorted(site_notes)[:6]: print('     ', s)
            if errs:
                print('  console:', errs[:5]); bad += 1
            await pg.close()
        await b.close()
    print('\nkbd (v2 page controls): %d problems' % bad)
    sys.exit(1 if bad else 0)

asyncio.run(main())
