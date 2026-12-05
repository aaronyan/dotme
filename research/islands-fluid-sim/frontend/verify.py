"""Round 1 checks for the fluid picture (front end). Playwright, Chromium, file:// paths.

python3 frontend/verify.py [--quick] [--only name,name] [--sim stub]
Writes frontend/shots/*.png and frontend/shots/results.json, and prints a summary.
"""
import json, math, os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

LAB = '/home/claude/fluid-lab'
SITE = 'file://' + LAB + '/site/index.html'
ORIG = 'file:///home/claude/pkg/aaron-site/site/index.html'
SHOTS = LAB + '/frontend/shots'
os.makedirs(SHOTS, exist_ok=True)
args = sys.argv[1:]
ONLY = None
if '--only' in args: ONLY = set(args[args.index('--only') + 1].split(','))
EXTRA = ''
if '--sim' in args: EXTRA = '&sim=' + args[args.index('--sim') + 1]
R = {}
VIEW = {1440: 900, 1100: 800, 1024: 768, 390: 844}
DSF = {1440: 2, 1100: 1, 1024: 1, 390: 2}

LONGTASK = """
window.__lt = []; window.__loadAt = 0;
addEventListener('load', () => { window.__loadAt = performance.now(); });
try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
"""


def want(name):
    return ONLY is None or name in ONLY


def url(q=''):
    q = (q + EXTRA).lstrip('&')
    return SITE + ('?' + q if q else '')


def page(b, w, scheme='light', motion='no-preference', q='', errs=None):
    ctx = b.new_context(viewport={'width': w, 'height': VIEW.get(w, 900)}, device_scale_factor=DSF.get(w, 1),
                        color_scheme=scheme, reduced_motion=motion)
    ctx.add_init_script(LONGTASK)
    pg = ctx.new_page()
    if errs is not None:
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type == 'error' else None)
    pg.goto(url(q))
    pg.wait_for_function('window.__isles && __isles.perf().ready', timeout=60000)
    return pg


def shot_el(pg, name):
    pg.locator('.isles').screenshot(path=f'{SHOTS}/{name}.png')
    return f'{SHOTS}/{name}.png'


def seg_dist(px, py, poly):
    """exact signed distance from a point to a polygon (negative inside, even-odd)"""
    best, ins = 1e9, False
    n = len(poly) // 2
    for i in range(n):
        j = (i - 1) % n
        x1, y1, x2, y2 = poly[2 * j], poly[2 * j + 1], poly[2 * i], poly[2 * i + 1]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: ins = not ins
        ex, ey = x2 - x1, y2 - y1
        t = ((px - x1) * ex + (py - y1) * ey) / ((ex * ex + ey * ey) or 1)
        t = max(0, min(1, t))
        d = math.hypot(px - x1 - t * ex, py - y1 - t * ey)
        if d < best: best = d
    return -best if ins else best


def coast_check(T, polys):
    boxes = []
    for p in polys:
        xs, ys = p[0::2], p[1::2]
        boxes.append((min(xs), min(ys), max(xs), max(ys)))
    worst, bad, inside = 1e9, 0, 0
    pts = list(zip(T['x'], T['y'])) + [(u['x'], u['y']) for u in T['you']]
    for x, y in pts:
        for p, bx in zip(polys, boxes):
            if x < bx[0] - 3 or x > bx[2] + 3 or y < bx[1] - 3 or y > bx[3] + 3: continue
            d = seg_dist(x, y, p)
            worst = min(worst, d)
            if d < 0: inside += 1
            if d < 1.5: bad += 1
    return worst, bad, inside


def main():
    t_start = time.time()
    R['loadavg_start'] = open('/proc/loadavg').read().split()[:3]
    with sync_playwright() as P:
        b = P.chromium.launch()

        # 1. screenshots light and dark, viewport (above the fold) and the element
        if want('shots'):
            out = []
            for w in (1440, 1100, 1024, 390):
                for scheme in ('light', 'dark'):
                    pg = page(b, w, scheme)
                    time.sleep(1.2)
                    pg.screenshot(path=f'{SHOTS}/fold-{w}-{scheme}.png')
                    out.append(shot_el(pg, f'isles-{w}-{scheme}'))
                    pg.context.close()
            R['shots'] = out

        # theme toggle repaints (land pixel colour follows the token)
        if want('theme'):
            pg = page(b, 1440, 'light')
            pg.evaluate("window.scrollTo(0, 3000)")
            time.sleep(.4)   # off screen: the loop is paused, so only the themechange repaint can change pixels
            def land_px():
                return pg.evaluate("""() => { const c = document.querySelector('.isles-cv'), x = c.getContext('2d');
                  const p = __isles.polys()[7]; let sx = 0, sy = 0; for (let i = 0; i < p.length; i += 2) { sx += p[i]; sy += p[i + 1]; }
                  const d = x.getImageData(0, 0, c.width, c.height).data, k = c.width / c.getBoundingClientRect().width;
                  let r = 0, g = 0, bb = 0, n = 0;
                  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 60) { r += d[i]; g += d[i + 1]; bb += d[i + 2]; n++; }
                  return [Math.round(r / n), Math.round(g / n), Math.round(bb / n), n]; }""")
            a = land_px()
            pg.click('[data-theme-toggle]', force=True) if pg.locator('[data-theme-toggle]').is_visible() else None
            pg.evaluate("document.dispatchEvent(new Event('themechange'))")
            time.sleep(.3)
            bb = land_px()
            R['theme'] = {'before_rgb_n': a, 'after_rgb_n': bb, 'repainted': a != bb,
                          'theme_attr': pg.evaluate("document.documentElement.getAttribute('data-theme')")}
            pg.context.close()

        # 2. frame sequences: 8 element shots over 12 s
        if want('seq'):
            seq = {}
            for w in (1440, 390):
                pg = page(b, w)
                names = []
                for i in range(8):
                    names.append(shot_el(pg, f'seq-{w}-{i}'))
                    time.sleep(12 / 7 if i < 7 else 0)
                seq[w] = names
                pg.context.close()
            R['seq'] = seq

        # 3. cursor sweep across the lee of Maui, then a resting cursor
        if want('cursor'):
            pg = page(b, 1440)
            time.sleep(1)
            g = pg.evaluate("""() => { const r = document.querySelector('.isles').getBoundingClientRect(), p = __isles.polys()[6];
              let sx = 0, sy = 0, a = 1e9, c = -1e9, bb = 1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { sx += p[i]; sy += p[i + 1];
              a = Math.min(a, p[i]); c = Math.max(c, p[i]); bb = Math.min(bb, p[i + 1]); d = Math.max(d, p[i + 1]); }
              return { left: r.left + scrollX, top: r.top + scrollY, w: r.width, h: r.height, cx: sx / (p.length / 2), cy: sy / (p.length / 2), rad: Math.sqrt((c - a) * (d - bb)) / 2 }; }""")
            wx, wy = -math.cos(math.radians(17)), math.sin(math.radians(17))
            nx, ny = wy, -wx
            lx, ly = g['cx'] + wx * g['rad'] * 2.2, g['cy'] + wy * g['rad'] * 2.2
            ax, ay = lx - nx * 60, ly - ny * 60
            bx, by = lx + nx * 60, ly + ny * 60
            names = []
            pg.mouse.move(g['left'] + ax, g['top'] + ay)
            t0 = time.time()
            for i in range(46):
                f = i / 45
                pg.mouse.move(g['left'] + ax + (bx - ax) * f, g['top'] + ay + (by - ay) * f)
                if i == 23: names.append(shot_el(pg, 'cursor-during-1'))
                time.sleep(max(0, t0 + (i + 1) * 1.5 / 46 - time.time()))
            names.append(shot_el(pg, 'cursor-during-2'))
            pg.mouse.move(g['left'] - 40, g['top'] + g['h'] + 200)   # leave the picture
            t1 = time.time()
            for s in (1, 3, 10):
                time.sleep(max(0, t1 + s - time.time()))
                names.append(shot_el(pg, f'cursor-after-{s}s'))
            # resting cursor in the streams upwind of Maui
            rx, ry = g['cx'] - wx * g['rad'] * 2.5, g['cy'] - wy * g['rad'] * 2.5 - 10
            def discs():
                T = pg.evaluate('__isles.tracers()')
                def cnt(cx, cy): return sum(1 for x, y in zip(T['x'], T['y']) if (x - cx) ** 2 + (y - cy) ** 2 < 12 * 12)
                return {'upwind_2R': cnt(rx - wx * 44, ry - wy * 44), 'downwind_2R': cnt(rx + wx * 44, ry + wy * 44), 'at_rock': cnt(rx, ry)}
            before = discs()
            pg.mouse.move(g['left'] + rx, g['top'] + ry, steps=5)
            time.sleep(3)
            names.append(shot_el(pg, 'cursor-rest-3s')); at3 = discs()
            time.sleep(2)
            names.append(shot_el(pg, 'cursor-rest-5s')); at5 = discs()
            R['cursor'] = {'shots': names, 'sweep_px': [ax, ay, bx, by], 'rest_px': [rx, ry],
                           'marks_in_12px_discs': {'before': before, 'rest_3s': at3, 'rest_5s': at5}}
            pg.context.close()

        # 4. frame time: median and p95 over 300 frames, with and without 4x CPU throttling
        if want('perf'):
            res = {}
            if '--quiet' in args:   # wait (up to 15 min) for the box to go quiet: 1 minute load under 0.8
                t_q = time.time()
                while float(open('/proc/loadavg').read().split()[0]) > .8 and time.time() - t_q < 900: time.sleep(10)
            res['loadavg_before'] = open('/proc/loadavg').read().split()[:3]
            for w in (1440, 390):
                for thr in (1, 4):
                    pg = page(b, w)
                    cdp = pg.context.new_cdp_session(pg)
                    if thr > 1: cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
                    time.sleep(1.5)
                    pg.evaluate('__isles.resetPerf()')
                    pg.wait_for_function('__isles.perf().n >= 300', timeout=60000, polling=500)
                    d = pg.evaluate('__isles.perf()')
                    s = pg.evaluate('__isles.split()')
                    res[f'{w}@{thr}x'] = {'median': round(d['median'], 2), 'p95': round(d['p95'], 2), 'tracers_plus_draw_median': round(d['ownMedian'], 2), 'tracers_plus_draw_p95': round(d['ownP95'], 2), 'frames': d['n'],
                                          'split_ms': {k: round(v, 2) for k, v in s.items()}, 'tracers': d['tracers'],
                                          'stepsPerFrame': round(d['stepsPerFrame'], 2), 'cut': d['cut'], 'half': d['half']}
                    pg.context.close()
            res['loadavg_after'] = open('/proc/loadavg').read().split()[:3]
            R['perf'] = res

        # warm-up cost and long tasks
        if want('warm'):
            res = {}
            for w in (1440, 390):
                for thr in (1, 4):
                    ctx = b.new_context(viewport={'width': w, 'height': VIEW[w]}, device_scale_factor=DSF[w])
                    ctx.add_init_script(LONGTASK)
                    pg = ctx.new_page()
                    if thr > 1:
                        cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
                    pg.goto(url())
                    pg.wait_for_function('window.__isles && __isles.perf().ready', timeout=60000)
                    time.sleep(1)
                    d = pg.evaluate('__isles.perf()')
                    lt = pg.evaluate('[window.__lt, window.__loadAt]')
                    after = [x for x in lt[0] if x[0] >= lt[1]]
                    res[f'{w}@{thr}x'] = {'warm_cpu_ms': round(d['warmMs']), 'warm_wall_ms': round(d['warmWall']), 'warm_steps': round(d['warmSteps']), 'slowest_slice_ms': round(d['warmSlowest'], 1), 'final_slice_budget_ms': d['warmBudget'],
                                          'longtasks_all': [[round(a), round(c)] for a, c in lt[0]], 'load_at': round(lt[1]),
                                          'longtasks_after_load_over_50': [[round(a), round(c)] for a, c in after if c > 50]}
                    ctx.close()
            R['warm'] = res

        # 5. idle: off screen and hidden tab
        if want('idle'):
            pg = page(b, 1440)
            time.sleep(1)
            rafs = lambda: pg.evaluate('__isles.perf().rafs')
            a = rafs(); time.sleep(2); on = rafs() - a
            pg.evaluate('window.scrollTo(0, 3000)'); time.sleep(.5)
            a = rafs(); time.sleep(2); off = rafs() - a
            pg.evaluate('window.scrollTo(0, 0)'); time.sleep(.5)
            a = rafs(); time.sleep(2); back = rafs() - a
            # hidden tab: the page reports hidden and fires visibilitychange (headless tabs never hide on their own)
            pg.evaluate("""() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
              Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
              document.dispatchEvent(new Event('visibilitychange')); }""")
            time.sleep(.3); a = rafs(); time.sleep(2); hidden = rafs() - a
            pg.evaluate("""() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }""")
            time.sleep(.3); a = rafs(); fa = pg.evaluate('__isles.perf().frames'); time.sleep(2); shown = rafs() - a
            fb = pg.evaluate('__isles.perf().frames')
            R['idle'] = {'raf_2s_on_screen': on, 'raf_2s_scrolled_off': off, 'raf_2s_scrolled_back': back,
                         'raf_2s_hidden': hidden, 'raf_2s_shown_again': shown, 'frames_2s_shown_again': fb - fa}
            pg.context.close()

        # 6. reduced motion
        if want('reduced'):
            res = {}
            for w in (1440, 390):
                pg = page(b, w, motion='reduce')
                time.sleep(.5)
                a = pg.evaluate('__isles.perf()')
                p1 = shot_el(pg, f'reduced-{w}')
                time.sleep(2)
                c = pg.evaluate('__isles.perf()')
                p2 = shot_el(pg, f'reduced-{w}-after2s')
                same = open(p1, 'rb').read() == open(p2, 'rb').read()
                res[w] = {'rafs_total': c['rafs'], 'frames_total': c['frames'], 'raf_2s': c['rafs'] - a['rafs'], 'identical_after_2s': same, 'tracers': c['tracers']}
                pg.context.close()
            R['reduced'] = res

        # 7 and 8. land rule, one yellow dot, the A/B ratio
        if want('land'):
            res = {}
            for w in (1440, 390):
                pg = page(b, w)
                polys = pg.evaluate('__isles.polys()')
                worst, bad, inside, yous, ratios, counts = 1e9, 0, 0, set(), [], []
                for i in range(20):
                    T = pg.evaluate('__isles.tracers()')
                    wd, bd, ins = coast_check(T, polys)
                    worst = min(worst, wd); bad += bd; inside += ins
                    yous.add(len(T['you']))
                    W, H = T['w'], T['h']
                    v = c = 0
                    for x, y, k in zip(T['x'], T['y'], T['kind']):
                        if 0 <= x <= W and 0 <= y <= H:
                            if k: v += 1
                            else: c += 1
                    ratios.append(v / max(c, 1)); counts.append(v + c)
                    time.sleep(.5)
                res[w] = {'min_coast_dist_px': round(worst, 3), 'within_1_5px': bad, 'inside_land': inside, 'you_counts_seen': sorted(yous),
                          'variant_over_control_mean_10s': round(sum(ratios) / len(ratios), 4), 'ratio_min': round(min(ratios), 3), 'ratio_max': round(max(ratios), 3),
                          'visible_tracers_mean': round(sum(counts) / len(counts))}
                pg.context.close()
            R['land'] = res

        # 9. no horizontal scroll 320 to 1460; .isles box identical to the current site
        if want('layout'):
            ctx = b.new_context(viewport={'width': 1440, 'height': 900})
            mine, orig = ctx.new_page(), ctx.new_page()
            mine.goto(url()); orig.goto(ORIG)
            over, diff = [], []
            box = "(() => { const r = document.querySelector('.isles').getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height].map(v => Math.round(v * 100) / 100); })()"
            for w in range(320, 1461, 20):
                for pg in (mine, orig): pg.set_viewport_size({'width': w, 'height': 900})
                time.sleep(.05)
                sw = mine.evaluate('[document.documentElement.scrollWidth, innerWidth]')
                if sw[0] > sw[1]: over.append([w] + sw)
                a, o = mine.evaluate(box), orig.evaluate(box)
                if a != o: diff.append([w, a, o])
            boxes = {}
            for w in (1440, 1100, 1024, 390):
                for pg in (mine, orig): pg.set_viewport_size({'width': w, 'height': VIEW[w]})
                time.sleep(.05)
                boxes[w] = {'mine': mine.evaluate(box), 'current_site': orig.evaluate(box)}
            R['layout'] = {'horizontal_overflow': over, 'box_differences': diff, 'boxes': boxes}
            ctx.close()

        # 10. errors, over a full run with a cursor, a theme flip and a resize
        if want('errors'):
            errs = []
            pg = page(b, 1440, errs=errs)
            pg.mouse.move(900, 300); pg.mouse.move(1100, 400, steps=20); time.sleep(1)
            pg.evaluate("document.dispatchEvent(new Event('themechange'))")
            pg.set_viewport_size({'width': 1024, 'height': 768}); time.sleep(.5)
            pg.wait_for_function('__isles.perf().ready', timeout=30000); time.sleep(1)
            pg.set_viewport_size({'width': 390, 'height': 844}); time.sleep(.5)
            pg.wait_for_function('__isles.perf().ready', timeout=30000); time.sleep(1)
            lt = pg.evaluate('[window.__lt, window.__loadAt]')
            R['errors'] = {'errors': errs, 'longtasks_after_load_over_50': [[round(a), round(c)] for a, c in lt[0] if a >= lt[1] and c > 50]}
            pg.context.close()
            # stub mode and the extras
            for q, name in (('sim=stub', 'stub'), ('debug=1', 'debug'), ('debug=vort', 'vort')):
                e2 = []
                pg = page(b, 1440, q=q, errs=e2)
                time.sleep(2)
                if name == 'debug': pg.screenshot(path=f'{SHOTS}/debug-hud-1440.png')
                shot_el(pg, f'variant-{name}-1440')
                R['errors'][name] = e2
                pg.context.close()

        # resize: rebuilds once, land stays on screen while the sea warms again; free stream speed; fastest mark
        if want('resize'):
            pg = page(b, 1440)
            time.sleep(1)
            fs = pg.evaluate("""() => { const s = __isles.sim(), o = new Float32Array(2), T = __isles.tracers(); s.sample(T.w - 6, 6, o);
              return Math.hypot(o[0], o[1]) * __isles.perf().stepsPerSec; }""")
            pg.evaluate('__isles.resetPerf()')
            pg.mouse.move(1000, 300)
            for i in range(30): pg.mouse.move(1000 + i * 8, 300 + i * 4); time.sleep(.02)
            time.sleep(1)
            fastest = pg.evaluate('__isles.perf().fastest')
            pg.set_viewport_size({'width': 1100, 'height': 800})
            time.sleep(.25)
            st = pg.evaluate('__isles.perf()')
            shot_el(pg, 'resize-1100-during-warm')
            pg.wait_for_function('__isles.perf().ready', timeout=30000); time.sleep(.5)
            shot_el(pg, 'resize-1100-after')
            fs390 = None
            pg.set_viewport_size({'width': 390, 'height': 844}); time.sleep(.3)
            pg.wait_for_function('__isles.perf().ready', timeout=30000); time.sleep(.3)
            fs390 = pg.evaluate("""() => { const s = __isles.sim(), o = new Float32Array(2), T = __isles.tracers(); s.sample(T.w - 4, 4, o);
              return Math.hypot(o[0], o[1]) * __isles.perf().stepsPerSec; }""")
            R['resize'] = {'ready_250ms_after_resize': st['ready'], 'tracers_then': st['tracers'], 'free_stream_px_s_1440': round(fs, 2),
                           'free_stream_px_s_390': round(fs390, 2), 'fastest_mark_over_free_stream_during_cursor': round(fastest, 2)}
            pg.context.close()

        # round 2: chain continuity, 10 samples a second apart
        if want('chains'):
            res = {}
            for w in (1440, 390):
                pg = page(b, w)
                time.sleep(1)
                tot = ok = 0; fr = []; hist = [0] * 8
                for i in range(10):
                    L = pg.evaluate('__isles.links()')
                    good = sum(1 for v in L if .4 <= v <= 1.7)
                    tot += len(L); ok += good; fr.append(good / max(1, len(L)))
                    for v in L: hist[min(7, int(v / .5))] += 1
                    time.sleep(1)
                d = pg.evaluate('__isles.perf()')
                res[w] = {'links_sampled': tot, 'share_0_4_to_1_7': round(ok / max(1, tot), 4), 'worst_sample': round(min(fr), 4),
                          'hist_by_half_spacing': hist, 'tracers': d['tracers'], 'cap': d['cap'], 'life_s': round(d['life'], 1)}
                pg.context.close()
            R['chains'] = res

        # round 2: contact sheets, 9 stills 7 s apart
        if want('sheets'):
            from PIL import Image
            out = {}
            for w, scheme in ((1440, 'light'), (1440, 'dark'), (390, 'light')):
                pg = page(b, w, scheme)
                time.sleep(1)
                ims = []
                t0 = time.time()
                for i in range(9):
                    time.sleep(max(0, t0 + i * 7 - time.time()))
                    pth = shot_el(pg, f'sheet-{w}-{scheme}-{i}')
                    ims.append(Image.open(pth).convert('RGB'))
                pg.context.close()
                iw, ih, gap = ims[0].width, ims[0].height, 8
                bg = (255, 255, 255) if scheme == 'light' else (16, 21, 23)
                sheet = Image.new('RGB', (iw * 3 + gap * 4, ih * 3 + gap * 4), bg)
                for i, im in enumerate(ims): sheet.paste(im, (gap + (i % 3) * (iw + gap), gap + (i // 3) * (ih + gap)))
                name = f'{SHOTS}/sheet-{w}' + ('' if scheme == 'light' else '-dark') + '.png'
                sheet.save(name); out[f'{w}-{scheme}'] = name
                for i in range(9): os.remove(f'{SHOTS}/sheet-{w}-{scheme}-{i}.png')
            R['sheets'] = out

        b.close()

    # 11. grep: no em or en dash, no light-dark(, no hex colour in the new code
    if want('grep'):
        res = {}
        html = open(LAB + '/site/index.html', encoding='utf-8').read()
        changed = '\n'.join(l for l in html.split('\n') if 'sim.js' in l or 'pointer:coarse' in l or 'fluid picture' in l or 'trade wind flowing' in l)
        files = {'picture.js': open(LAB + '/picture.js', encoding='utf-8').read(), 'sim-stub.js': open(LAB + '/sim-stub.js', encoding='utf-8').read(),
                 'frontend/verify.py': open(__file__, encoding='utf-8').read(), 'site/index.html (changed lines)': changed}
        if os.path.exists(LAB + '/sim.js'): files['sim.js'] = open(LAB + '/sim.js', encoding='utf-8').read()
        if os.path.exists(LAB + '/frontend/NOTES.md'): files['frontend/NOTES.md'] = open(LAB + '/frontend/NOTES.md', encoding='utf-8').read()
        for k, s in files.items():
            res[k] = {'dashes': len(re.findall('[' + chr(0x2013) + chr(0x2014) + ']', s)), 'light_dark': s.count('light' + '-dark('),
                      'hex': re.findall(r'#[0-9a-fA-F]{3,8}\b', s) if k != 'frontend/verify.py' else []}
        res['lines'] = {k: v.count('\n') + 1 for k, v in files.items() if k in ('picture.js', 'sim.js', 'sim-stub.js')}
        R['grep'] = res

    R['loadavg_end'] = open('/proc/loadavg').read().split()[:3]
    R['seconds'] = round(time.time() - t_start)
    path = SHOTS + '/results' + ('-' + '-'.join(sorted(ONLY)) if ONLY else '') + '.json'
    json.dump(R, open(path, 'w'), indent=1)
    print(json.dumps({k: v for k, v in R.items() if k not in ('shots', 'seq')}, indent=1))


if __name__ == '__main__':
    main()
