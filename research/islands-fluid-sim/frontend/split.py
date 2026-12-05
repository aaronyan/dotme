import sys, json, time
from playwright.sync_api import sync_playwright
w = int(sys.argv[1]); thr = float(sys.argv[2]) if len(sys.argv)>2 else 1
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=2 if w >= 1440 else 1)
    pg.goto('file:///home/claude/fluid-lab/site/index.html'+(sys.argv[3] if len(sys.argv)>3 else ''))
    pg.wait_for_function('window.__isles && __isles.perf().ready', timeout=30000)
    if thr > 1:
        c = pg.context.new_cdp_session(pg); c.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    time.sleep(1); pg.evaluate('__isles.resetPerf()'); time.sleep(6)
    d = pg.evaluate('__isles.perf()'); s = pg.evaluate('__isles.split()')
    print(w, thr, 'median %.2f p95 %.2f n %d' % (d['median'], d['p95'], d['n']), {k: round(v, 2) for k, v in s.items()}, d['tracers'], d['cut'], d['half'])
    b.close()
