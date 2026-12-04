"""Canvas off, text twins on: the page read top to bottom as plain text. Saves one long screenshot and the text.

usage: python3 tools/twins.py [WxH] [light|dark]  -> shots/r2/c/twins_<W>_<theme>.png and .txt
"""
import sys, os, asyncio
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, browser, open_page, size_list
w, h = size_list(sys.argv[1])[0] if len(sys.argv) > 1 else (390, 844)
theme = sys.argv[2] if len(sys.argv) > 2 else 'light'
CSS = '''.graphic{display:none!important}.steps{margin-top:0!important;padding-bottom:40px!important}.step{min-height:0!important;padding:4px 0}
.card,.q{position:static!important;margin:14px auto!important;max-height:none!important;opacity:1!important;overflow:visible!important}
.card.bare{color:var(--ink)!important}.card.bare a{color:var(--ink)!important}.q,.q .by{color:var(--ink)!important}.hero-in{padding-top:80px!important;color:var(--ink)!important}
.sr{position:static!important;width:auto!important;height:auto!important;margin:6px 0!important;clip:auto!important;clip-path:none!important;white-space:normal!important;overflow:visible!important;
 font:500 14px/1.45 var(--display);color:var(--accent);border-left:3px solid var(--accent);padding-left:8px!important}
.part{min-height:0!important;padding:30px 24px!important}'''
async def main():
    async with async_playwright() as p:
        b = await browser(p)
        pg, errs = await open_page(b, w, h, theme, reduce=True)
        await pg.add_style_tag(content=CSS); await pg.wait_for_timeout(500)
        fn = os.path.join(ROOT, 'shots', 'r2', 'c', 'twins_%d_%s.png' % (w, theme))
        await pg.screenshot(path=fn, full_page=True)
        txt = await pg.evaluate("document.querySelector('main').innerText")
        open(fn[:-4] + '.txt', 'w').write(txt)
        print(fn, len(txt.split()), 'words', errs[:3])
        await b.close()
asyncio.run(main())
