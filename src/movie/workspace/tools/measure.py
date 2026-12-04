"""Measure every card and quote step at rest against MOTION section 4 and the reserved zone.

usage: python3 tools/measure.py [WxH,...] [light|dark]
Per card and size: card height (and its cap), space under it (target 86px from #probe .p-under), gutter to the stage
(window.EEAAO.ST), stage height (and minimum), words (body, heading), solo scroll before the next card, text under 13px,
any text or control under the shared "next" arrow (56px, bottom centre, 18 to 74px up), card text inside the rail
clearance (26px phones, 50px desktop), and canvas ink or ST inside the rail strip. Exits 1 on any miss.
"""
import sys, os, asyncio
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import browser, open_page, size_list, SIZES, STEPS_JS, rest_y

sizes = size_list(sys.argv[1]) if len(sys.argv) > 1 and 'x' in sys.argv[1] else SIZES
theme = next((a for a in sys.argv[1:] if a in ('light', 'dark')), 'light')

CARD_JS = '''(i) => {
  const s = document.querySelectorAll('.step')[i], c = s.querySelector('.card, .q'), W = innerWidth, H = innerHeight;
  const pr = document.getElementById('probe'), px = k => { const e = pr && pr.querySelector(k); return e ? e.getBoundingClientRect().height : null; };
  const under = px('.p-under'), gut = px('.p-gut'), rail = px('.p-rail') || (W >= 900 ? 50 : 26);
  const r = c.getBoundingClientRect();
  const vis = e => { for (let n = e; n && n !== c.parentNode; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || n.classList.contains('sr')) return false; } return true; };
  /* the shared arrow: 56px wide at bottom centre, 18 to 74px from the bottom (its real box when it is on the page) */
  const sa = document.querySelector('.sa'); let A = { x0: W / 2 - 28, x1: W / 2 + 28, y0: H - 74, y1: H - 18 };
  if (sa && getComputedStyle(sa).display !== 'none') { const q = sa.getBoundingClientRect(); if (q.width) A = { x0: q.left, x1: q.right, y0: q.top, y1: q.bottom }; }
  const inA = q => q.right > A.x0 && q.left < A.x1 && q.bottom > A.y0 && q.top < A.y1;
  const hits = [], small = [], railHits = [];
  const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
  let words = 0, hwords = 0;
  for (let n; (n = tw.nextNode());) { const t = n.textContent.trim(); if (!t || !vis(n.parentElement)) continue;
    const k = t.split(/\\s+/).length; if (n.parentElement.closest('h2,h3')) hwords += k; else if (!n.parentElement.closest('button,.by')) words += k;
    const fs = parseFloat(getComputedStyle(n.parentElement).fontSize); if (fs < 13) small.push(t.slice(0, 20) + ' ' + fs + 'px');
    const rg = document.createRange(); rg.selectNodeContents(n);
    for (const q of rg.getClientRects()) { if (!q.width) continue; if (inA(q)) hits.push('text "' + t.slice(0, 24) + '"'); if (q.right > W - rail + .5) railHits.push('"' + t.slice(0, 18) + '" to ' + Math.round(W - q.right) + 'px from edge'); } }
  for (const e of c.querySelectorAll('button, a, input')) { if (!vis(e)) continue; const q = e.getBoundingClientRect(); if (inA(q)) hits.push(e.tagName + '#' + (e.id || e.textContent.trim().slice(0, 16))); if (e.tagName === 'BUTTON' && q.height < 44) small.push('button ' + e.textContent.trim().slice(0, 16) + ' ' + Math.round(q.height) + 'px tall'); }
  /* canvas ink in the rail strip: pixels in the stage's rows, right of W - rail, that differ from the strip's commonest colour */
  const E = window.EEAAO, ST = E && E.ST; let ink = null;
  try { const cv = document.getElementById('cv'), g = cv.getContext('2d'), k = cv.width / W; const y0 = ST ? ST.y : 0, h = ST ? ST.h : H;
    const d = g.getImageData(Math.floor((W - rail) * k), Math.floor(y0 * k), Math.ceil(rail * k), Math.floor(h * k)).data, cnt = {};
    for (let j = 0; j < d.length; j += 4) { const key = (d[j] >> 3) + ',' + (d[j + 1] >> 3) + ',' + (d[j + 2] >> 3); cnt[key] = (cnt[key] || 0) + 1; }
    const bg = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number); let off = 0;
    for (let j = 0; j < d.length; j += 4) if (Math.abs((d[j] >> 3) - bg[0]) + Math.abs((d[j + 1] >> 3) - bg[1]) + Math.abs((d[j + 2] >> 3) - bg[2]) > 3) off++;
    ink = off; } catch (e) { ink = null; }
  return { scene: s.dataset.scene, sub: +(s.dataset.sub || 0), quote: s.classList.contains('quote'), on: s.classList.contains('on'), gone: c.classList.contains('gone'),
    top: r.top, bottom: r.bottom, ch: r.height, over: c.scrollHeight - c.clientHeight, under: H - r.bottom, wantUnder: under, wantGut: gut,
    gutter: ST ? r.top - (ST.y + ST.h) : null, stageH: ST ? ST.h : null, stRight: ST ? W - (ST.x + ST.w) : null, rail, ink, words, hwords, hits, railHits, small, bodyScene: document.body.dataset.scene };
}'''


async def main():
    bad = 0
    async with async_playwright() as p:
        b = await browser(p)
        for (w, h) in sizes:
            pg, errs = await open_page(b, w, h, theme, reduce=True)
            steps = await pg.evaluate(STEPS_JS)
            wide = w >= 900
            capH = h * (.30 if wide else .34)
            budget = 55 if wide else 40
            stage_min = 440 if h >= 900 else 380 if h >= 844 else 250  # round 3 proposal (NOTES-C)
            print('\n%dx%d %s  (under target from CSS, card cap %dpx, words %d, stage min %d)' % (w, h, theme, capH, budget, stage_min))
            print('  %-9s %-3s %5s %6s %6s %6s %6s %5s %6s  %s' % ('scene', 'sub', 'card', 'under', 'want', 'gutter', 'stage', 'words', 'solo', 'notes'))
            cards = [s for s in steps if s['hasCard']]
            for k, st in enumerate(cards):
                await pg.evaluate('y => window.scrollTo(0, y)', rest_y(st, h))
                await pg.wait_for_timeout(350)
                m = await pg.evaluate(CARD_JS, st['i'])
                st2 = (await pg.evaluate(STEPS_JS))[st['i']]
                nxt = None
                if k + 1 < len(cards):
                    n2 = (await pg.evaluate(STEPS_JS))[cards[k + 1]['i']]
                    y_unstick = st2['top'] + st2['h'] - st2['T'] - st2['ch']
                    y_enter = n2['top'] + n2['M'] - h
                    nxt = (y_enter - y_unstick) / h * 100
                notes = []
                if not m['quote'] and m['ch'] > capH + 1: notes.append('card over cap')
                if m['over'] > 1: notes.append('content overflows card by %dpx' % m['over'])
                if m['wantUnder'] is not None and abs(m['under'] - m['wantUnder']) > 2: notes.append('under off')
                if m['gutter'] is not None and m['wantGut'] is not None and abs(m['gutter'] - m['wantGut']) > 2: notes.append('gutter off')
                if m['stageH'] is not None and m['stageH'] < stage_min - 1: notes.append('stage under min')
                if m['words'] > budget: notes.append('over word budget')
                if nxt is not None and nxt < 35 - .5: notes.append('solo under 35svh')
                if m['hits']: notes.append('UNDER ARROW: ' + '; '.join(m['hits'][:3]))
                if m['railHits']: notes.append('RAIL: ' + '; '.join(m['railHits'][:2]))
                if m['ink']: notes.append('canvas ink in rail strip: %d px' % m['ink'])
                if m['stRight'] is not None and m['stRight'] < m['rail'] - .5: notes.append('ST reaches %dpx from edge' % m['stRight'])
                if m['small']: notes.append('small: ' + '; '.join(m['small'][:3]))
                if not m['on']: notes.append('step not on (body scene %s)' % m['bodyScene'])
                if m['gone']: notes.append('marked gone at rest')
                bad += bool(notes)
                f = lambda v, d=0: '-' if v is None else ('%.' + str(d) + 'f') % v
                print('  %-9s %-3s %5s %6s %6s %6s %6s %5s %6s  %s' % (m['scene'], m['sub'], f(m['ch']), f(m['under'], 1), f(m['wantUnder'], 1), f(m['gutter'], 1),
                      f(m['stageH']), '%d+%d' % (m['words'], m['hwords']), f(nxt, 0) + ('svh' if nxt is not None else ''), ', '.join(notes) or 'ok'))
            # part openers (REVIEW-3 C6): each fills the screen and has an id; when the card after it reaches the 84% line
            # (where the shared arrow lands it), no part of the opener is left on screen
            parts = await pg.evaluate("""() => [...document.querySelectorAll('.part')].map(e => { const n = e.nextElementSibling, c = n && n.querySelector('.card, .q');
              return { id: e.id, h: e.getBoundingClientRect().height, top: e.getBoundingClientRect().top + scrollY, cTop: c ? c.getBoundingClientRect().top + scrollY : null }; })""")
            for pt in parts:
                pn = []
                if not pt['id']: pn.append('no id')
                if pt['h'] < h - 1: pn.append('shorter than the screen (%d)' % pt['h'])
                if pt['cTop'] is not None:
                    await pg.evaluate('y => window.scrollTo(0, y)', pt['cTop'] - h * .84 + 10); await pg.wait_for_timeout(120)
                    left = await pg.evaluate("id => document.getElementById(id).getBoundingClientRect().bottom", pt['id']) if pt['id'] else None
                    if left is not None and left > 0.5: pn.append('%dpx of the opener still on screen when the next card lands' % left)
                bad += bool(pn)
                print('  part %-8s %s' % (pt['id'] or '?', ', '.join(pn) or 'ok (fills the screen; gone when the next card lands)'))
            errs = [e for e in errs if 'willReadFrequently' not in e]  # our own pixel read
            if errs:
                print('  console:', errs[:4]); bad += 1
            await pg.close()
        await b.close()
    print('\nMISSES: %d' % bad if bad else '\nall measured cards pass')
    sys.exit(1 if bad else 0)

asyncio.run(main())
