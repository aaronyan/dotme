"""Contact sheet: tile PNGs from a folder into sheets for quick review.

usage: python3 tools/sheet.py <folder> [pattern] [cols] [scale]   -> <folder>/sheet_N.png
"""
import sys, os, glob
from PIL import Image, ImageDraw
folder = sys.argv[1]; pat = sys.argv[2] if len(sys.argv) > 2 else '*.png'
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; scale = float(sys.argv[4]) if len(sys.argv) > 4 else .5
order = ['hero', 'all', 'all_1', 'tabs', 'jump', 'jump_1', 'rocks', 'rocks_1', 'find', 'find_1', 'cycle', 'cycle_1', 'bagel', 'kind', 'kind_1', 'oscars', 'letgo', 'letgo_1', 'here', 'here_1', 'end', 'end_1']
def key(f):
    b = os.path.basename(f); n = b.split('_')
    for k in range(len(n), 0, -1):
        s = '_'.join(n[:k])
        if s in order: return (order.index(s), b)
    return (99, b)
files = sorted([f for f in glob.glob(os.path.join(folder, pat)) if not os.path.basename(f).startswith('sheet_')], key=key)
per = cols * 2
for si in range(0, len(files), per):
    ims = [Image.open(f) for f in files[si:si + per]]
    w = int(max(i.width for i in ims) * scale); h = int(max(i.height for i in ims) * scale) + 18
    S = Image.new('RGB', (w * min(cols, len(ims)), h * ((len(ims) + cols - 1) // cols)), 'white'); d = ImageDraw.Draw(S)
    for k, (im, f) in enumerate(zip(ims, files[si:si + per])):
        x, y = (k % cols) * w, (k // cols) * h
        S.paste(im.resize((int(im.width * scale), int(im.height * scale))), (x, y + 18)); d.text((x + 4, y + 3), os.path.basename(f)[:-4], fill='black')
    tag = sys.argv[5] if len(sys.argv) > 5 else ''
    out = os.path.join(folder, 'sheet_%s%d.png' % (tag, si // per + 1)); S.save(out); print(out)
