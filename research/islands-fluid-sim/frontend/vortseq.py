import sys, time
from playwright.sync_api import sync_playwright
from PIL import Image
q = sys.argv[1] if len(sys.argv) > 1 else 'debug=vort'
w = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
n, dt = 8, float(sys.argv[3]) if len(sys.argv) > 3 else 3
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=1)
    pg.goto('file:///home/claude/fluid-lab/site/index.html?' + q)
    pg.wait_for_function('window.__isles && __isles.perf().ready'); time.sleep(.5)
    ims = []
    for i in range(n):
        pg.locator('.isles').screenshot(path='tmp/v.png'); ims.append(Image.open('tmp/v.png').convert('RGB')); time.sleep(dt)
    b.close()
W, H = ims[0].size
out = Image.new('RGB', (W * 4, H * 2), 'white')
for i, im in enumerate(ims): out.paste(im, ((i % 4) * W, (i // 4) * H))
out.save('tmp/vortseq.png')
