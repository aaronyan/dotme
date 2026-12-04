"""Frame gaps per scene under CPU throttling (REVIEW-3 C10), so B's numbers can be reproduced.

usage: python3 tools/perf.py [scene,...] [WxH] [--rate 4] [--scrub 10] [--rest 10] [--url PATH]
  defaults: find,cycle,kind at 390x844, 4x throttle, 10 s wheel scrub then 10 s rest, test.html
  --url: a file path relative to eeaao2 or absolute (e.g. /home/claude/out-v2/aaron-site/everything-on-a-bagel/index.html)
For each scene: median, p95 and worst gap between animation frames while scrubbing and while resting, plus how much
of the time went to script, style and layout (CDP Performance metrics). Exits 0 always; it reports, it does not judge.
"""
import sys, os, asyncio, statistics
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import browser, size_list, STEPS_JS, pick

args = sys.argv[1:]
def opt(name, d):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return d
rate = float(opt('--rate', 4)); scrub = float(opt('--scrub', 10)); rest = float(opt('--rest', 10)); url = opt('--url', None)
scenes = args[0].split(',') if args and 'x' not in args[0] else ['find', 'cycle', 'kind']
w, h = size_list(next((a for a in args if 'x' in a), '390x844'))[0]
if url:
    common.URL = 'file://' + (url if url.startswith('/') else os.path.join(common.ROOT, url))

REC = '''() => { window.__gaps = []; let last = 0; const f = t => { if (last) window.__gaps.push(t - last); last = t; window.__raf = requestAnimationFrame(f); }; window.__raf = requestAnimationFrame(f); }'''

def stats(g):
    if not g: return 'no frames'
    g = sorted(g); p95 = g[min(len(g) - 1, int(len(g) * .95))]
    return 'median %5.1f  p95 %5.1f  worst %6.1f ms  (%d frames)' % (statistics.median(g), p95, g[-1], len(g))

async def metrics(cdp):
    m = (await cdp.send('Performance.getMetrics'))['metrics']; return {x['name']: x['value'] for x in m}

async def main():
    async with async_playwright() as p:
        b = await browser(p)
        pg, errs = await common.open_page(b, w, h, 'light', touch=False)
        cdp = await pg.context.new_cdp_session(pg)
        await cdp.send('Performance.enable')
        print('%dx%d, CPU %gx, scrub %gs then rest %gs, %s' % (w, h, rate, scrub, rest, common.URL.split('/')[-1]))
        for sc in scenes:
            steps = await pg.evaluate(STEPS_JS); st, _ = pick(steps, sc)
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
            await pg.evaluate('y => window.scrollTo(0, y)', st['top'] - h * .2); await pg.wait_for_timeout(1500)
            await pg.mouse.move(w / 2, h / 2)
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate})
            span = max(st['h'], h)  # wheel through the whole step
            m0 = await metrics(cdp); await pg.evaluate(REC)
            n = max(1, int(scrub * 20)); dy = span / n
            for _ in range(n):
                await pg.mouse.wheel(0, dy); await pg.wait_for_timeout(50)
            g1 = await pg.evaluate('() => { const g = window.__gaps; window.__gaps = []; return g; }')
            m1 = await metrics(cdp)
            await pg.wait_for_timeout(int(rest * 1000))
            g2 = await pg.evaluate('() => { cancelAnimationFrame(window.__raf); return window.__gaps; }')
            m2 = await metrics(cdp)
            scene_now = await pg.evaluate('document.body.dataset.scene')
            def split(a, z):
                d = {k: z.get(k, 0) - a.get(k, 0) for k in ('ScriptDuration', 'RecalcStyleDuration', 'LayoutDuration', 'TaskDuration')}
                return 'script %.2fs, style %.2fs, layout %.2fs of %.2fs busy' % (d['ScriptDuration'], d['RecalcStyleDuration'], d['LayoutDuration'], d['TaskDuration'])
            print('\n%s (ended in scene %s)' % (sc, scene_now))
            print('  scrub: ' + stats(g1) + '   ' + split(m0, m1))
            print('  rest:  ' + stats(g2) + '   ' + split(m1, m2))
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        if errs: print('console:', errs[:4])
        await b.close()

asyncio.run(main())
