import time, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/fluid-lab/site/index.html')
    pg.wait_for_function('window.__isles && __isles.perf().ready', timeout=60000)
    r = pg.evaluate("(() => { const r = document.querySelector('.isles').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()")
    pg.evaluate(f"window.scrollTo(0, {r[1] - 300})"); time.sleep(.5)
    r = pg.evaluate("(() => { const r = document.querySelector('.isles').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()")
    out = {'canvas_pointer_events': pg.evaluate("getComputedStyle(document.querySelector('.isles-cv')).pointerEvents"),
           'canvas_touch_action': pg.evaluate("getComputedStyle(document.querySelector('.isles-cv')).touchAction")}
    x, y = r[0] + r[2] * .55, r[1] + r[3] * .5
    pg.touchscreen.tap(x, y)
    ks = []
    for t in (.1, .4, .7, 1.0, 1.3):
        time.sleep(t - (ks[-1][0] if ks else 0)); ks.append((t, round(pg.evaluate('__isles.perf().pointer.k'), 3)))
    out['tap_k_over_time'] = ks
    pg.locator('.isles').screenshot(path='/home/claude/fluid-lab/frontend/shots/touch-after-tap-390.png')
    # a sideways drag, then a vertical drag: the first stirs, the second scrolls the page
    cdp = ctx.new_cdp_session(pg)
    def drag(x0, y0, x1, y1, n=12):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
        vs = []
        for i in range(1, n + 1):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / n, 'y': y0 + (y1 - y0) * i / n}]})
            time.sleep(.033); p_ = pg.evaluate('__isles.perf().pointer'); vs.append([round(p_['x']), round(p_['k'], 2), round(p_['vx'], 3)])
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        return vs
    sy0 = pg.evaluate('scrollY')
    out['sideways_drag_pointer'] = drag(r[0] + 60, r[1] + r[3] * .5, r[0] + 300, r[1] + r[3] * .5)
    out['scroll_after_sideways'] = pg.evaluate('scrollY') - sy0
    pg.locator('.isles').screenshot(path='/home/claude/fluid-lab/frontend/shots/touch-after-drag-390.png')
    time.sleep(1.5)
    sy0 = pg.evaluate('scrollY')
    drag(r[0] + 180, r[1] + r[3] * .8, r[0] + 180, r[1] + r[3] * .1)
    time.sleep(.8)
    out['scroll_after_vertical_drag_px'] = pg.evaluate('scrollY') - sy0
    out['scrollX'] = pg.evaluate('scrollX')
    out['errors'] = errs
    print(json.dumps(out))
    json.dump(out, open('/home/claude/fluid-lab/frontend/shots/results-touch.json', 'w'), indent=1)
    b.close()
