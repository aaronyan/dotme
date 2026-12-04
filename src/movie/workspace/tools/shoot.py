"""Screenshots of steps at rest or at a scrub point.

usage: python3 tools/shoot.py <spec>... <WxH,...> <light|dark> [reduce] [--who c] [--round r2] [--out DIR] [--query ?debug=stage]
  spec: scene | scene/sub | scene:p | scene/sub:p | every (every step)
  writes shots/<round>/<who>/<scene>[_sub][_p]_<W>x<H>_<theme>[_rm].png (or into --out)
"""
import sys, os, asyncio
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, browser, open_page, size_list, STEPS_JS, rest_y, pick

args = sys.argv[1:]
who, out, query, rnd = 'c', None, '', 'r2'
for flag in ('--who', '--out', '--query', '--round'):
    if flag in args:
        i = args.index(flag); v = args[i + 1]; del args[i:i + 2]
        if flag == '--who': who = v
        elif flag == '--out': out = v
        elif flag == '--round': rnd = v
        else: query = v
reduce = 'reduce' in args
args = [a for a in args if a != 'reduce']
specs, sizes, theme = args[:-2], size_list(args[-2]), args[-1]
out = out or os.path.join(ROOT, 'shots', rnd, who)
os.makedirs(out, exist_ok=True)


async def main():
    async with async_playwright() as p:
        b = await browser(p)
        for (w, h) in sizes:
            pg, errs = await open_page(b, w, h, theme, reduce, query=query)
            steps = await pg.evaluate(STEPS_JS)
            todo = []
            for s in specs:
                if s == 'every':
                    todo += [(st, None) for st in steps]
                else:
                    todo.append(pick(steps, s))
            for st, prog in todo:
                steps = await pg.evaluate(STEPS_JS)  # card tops can change after fonts or resize
                st = steps[st['i']]
                y = rest_y(st, h, prog)
                await pg.evaluate('y => window.scrollTo(0, y)', y)
                await pg.wait_for_timeout(500 if reduce else 2300)
                name = st['scene'] + ('_%d' % st['sub'] if st['sub'] else '') + ('_p%02d' % round(prog * 100) if prog is not None else '')
                fn = os.path.join(out, '%s_%dx%d_%s%s.png' % (name, w, h, theme, '_rm' if reduce else ''))
                await pg.screenshot(path=fn)
                scene = await pg.evaluate('document.body.dataset.scene')
                print('%dx%d %-12s body scene=%s -> %s' % (w, h, name, scene, os.path.relpath(fn, ROOT)))
            if errs:
                print('  console:', errs[:6])
            await pg.close()
        await b.close()

asyncio.run(main())
