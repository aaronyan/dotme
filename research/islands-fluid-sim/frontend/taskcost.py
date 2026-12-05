import time, json, sys
from playwright.sync_api import sync_playwright
INIT = """
window.__tc = [];
(() => { const mc = new MessageChannel(); let t0 = 0; mc.port1.onmessage = () => { if (t0) window.__tc.push(performance.now() - t0); t0 = 0; };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(ts => { const f = window.__isles && __isles.perf().frames; t0 = performance.now(); cb(ts); if (window.__isles && __isles.perf().frames !== f) mc.port2.postMessage(0); else t0 = 0; });
})();
"""
w = int(sys.argv[1]); thr = float(sys.argv[2]); q = sys.argv[3] if len(sys.argv) > 3 else ''
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': w, 'height': 900}, device_scale_factor=2); ctx.add_init_script(INIT)
    pg = ctx.new_page()
    if thr > 1: ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': thr})
    pg.goto('file:///home/claude/fluid-lab/site/index.html' + q)
    pg.wait_for_function('window.__isles && __isles.perf().ready', timeout=60000); time.sleep(2)
    pg.evaluate('window.__tc = []; __isles.resetPerf()'); time.sleep(5)
    tc = sorted(pg.evaluate('window.__tc')); d = pg.evaluate('__isles.perf()')
    print(w, thr, q, 'frame task median %.1f p95 %.1f (n %d) | picture.js frame median %.1f p95 %.1f' % (tc[len(tc)//2], tc[int(len(tc)*.95)], len(tc), d['median'], d['p95']))
    b.close()
