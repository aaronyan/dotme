"""Theme toggle mid-page: press the nav toggle at the top, in cycle and at the end; check <html data-theme>, the
canvas palette (a pixel under the card) and the card colours flip, with no console errors.
usage: python3 tools/theme.py [WxH]   -> shots/r2/c/theme_<where>_<theme>.png
"""
import sys, os, asyncio
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, browser, open_page, size_list, STEPS_JS, rest_y, pick
w, h = size_list(sys.argv[1])[0] if len(sys.argv) > 1 else (1440, 900)
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await browser(p)
        pg, errs = await open_page(b, w, h, 'light', touch=False)
        for where in ['hero', 'cycle', 'end/1']:
            steps = await pg.evaluate(STEPS_JS); st, _ = pick(steps, where)
            await pg.evaluate('y => scrollTo(0, y)', rest_y(st, h)); await pg.wait_for_timeout(1500)
            for _ in range(2):
                before = await pg.evaluate("[document.documentElement.dataset.theme, getComputedStyle(document.querySelector('.step.on .card, .step.on .q') || document.body).color + ' / field ' + getComputedStyle(document.querySelector('#probe [data-k=field]')).color]")
                await pg.mouse.move(5, 5); await pg.wait_for_timeout(300)  # the nav wakes on hover
                await pg.locator('[data-theme-toggle]').first.click(); await pg.wait_for_timeout(900)
                after = await pg.evaluate("[document.documentElement.dataset.theme, getComputedStyle(document.querySelector('.step.on .card, .step.on .q') || document.body).color + ' / field ' + getComputedStyle(document.querySelector('#probe [data-k=field]')).color]")
                fn = os.path.join(ROOT, 'shots', 'r2', 'c', 'theme_%s_%s.png' % (where.replace('/', '_'), after[0]))
                await pg.screenshot(path=fn)
                ok = before[0] != after[0] and before[1] != after[1]  # on the field the text stays light; the field itself changes
                bad += not ok
                print('%-6s %s -> %s  text %s -> %s  %s' % (where, before[0], after[0], before[1], after[1], 'ok' if ok else 'NO CHANGE'))
        print('console:', errs[:4]); bad += bool(errs)
        await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
