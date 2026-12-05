import sys, json, time
from playwright.sync_api import sync_playwright
q = sys.argv[1] if len(sys.argv) > 1 else ''
w = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
url = 'file:///home/claude/fluid-lab/site/index.html' + q
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=2 if w >= 1440 else 1)
    errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e)))
    pg.on('console', lambda m: errs.append(m.type + ' ' + m.text) if m.type in ('error', 'warning') else None)
    pg.goto(url)
    pg.wait_for_function('window.__isles && __isles.perf().ready', timeout=20000)
    print(json.dumps(pg.evaluate('__isles.perf()')))
    time.sleep(3)
    print(json.dumps(pg.evaluate('__isles.perf()')))
    pg.locator('.isles').screenshot(path='/home/claude/fluid-lab/frontend/tmp/smoke%s.png' % (q.replace('?','_').replace('&','_').replace('=','')+str(w)))
    print(errs)
    b.close()
