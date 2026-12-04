"""Build the Everything on a bagel page.

Inlines src/engine.js, src/scenes-a.js and src/scenes-b.js into src/page.html at the
/*ENGINE*/ /*SCENES_A*/ /*SCENES_B*/ markers and writes index.tpl.html (link
placeholders {HOME} {IMPACT} {MONEY} {MOVIE} kept for the site build).
Also writes test.html: the shared nav and More stories band injected the way
/home/claude/assemble.py does it, with every placeholder replaced by '#'.
"""
import os, re

D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, 'src')
SITE = '/home/claude/site/'

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

page = read(os.path.join(SRC, 'page.html'))
for marker, name in [('/*ENGINE*/', 'engine.js'), ('/*SCENES_A*/', 'scenes-a.js'), ('/*SCENES_B*/', 'scenes-b.js')]:
    assert page.count(marker) == 1, marker
    page = page.replace(marker, read(os.path.join(SRC, name)).rstrip() + '\n', 1)

for bad in ['—', '–']:
    assert bad not in page, 'dash found: %r' % bad
assert page.count('<body>') == 1 and '<footer' in page

with open(os.path.join(D, 'index.tpl.html'), 'w', encoding='utf-8') as f:
    f.write(page)

# test page: mimic assemble.py's story() so the nav and More band behave as on the site
test = page
try:
    nav, more, ten = read(SITE + 'story-nav.tpl.html'), read(SITE + 'more.tpl.html'), read(SITE + 'tenure.tpl.html')
    test = test.replace('<footer', more + '\n<footer', 1)
    test = test.replace('<body>', '<body data-story="movie">\n' + nav, 1)
    test = test.replace('</body>', ten + '</body>', 1)
    # shared light/dark theme and toggle, as the site build adds them (THEME-PATCH.md)
    THEMES = read('/home/claude/pkg/aaron-site/src/shared/themes.css')
    THEAD = read(SITE + 'theme-head.tpl.html')
    test = test.replace('<html lang="en"', '<html lang="en" data-story="movie"', 1)
    test = test.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<style id="themes">\n' + THEMES + '</style>\n' + THEAD.rstrip() + '\n', 1)
except FileNotFoundError:
    test = test.replace('<body>', '<body data-story="movie">', 1)
test = re.sub(r'\{(HOME|IMPACT|MONEY|MOVIE|WRITING|W_[a-z0-9-]+)\}', '#', test)
with open(os.path.join(D, 'test.html'), 'w', encoding='utf-8') as f:
    f.write(test)
print('built index.tpl.html and test.html (%d bytes)' % len(page))
