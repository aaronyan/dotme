"""Simulate the site build on a copy: run assemble.py's story() and fill() steps on index.tpl.html without
touching assemble.py or the site. Writes tools/site-sim.html and checks nothing is left unfilled.

usage: python3 tools/site_sim.py
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = '/home/claude/'
sys.dont_write_bytecode = True
sys.path.insert(0, B + 'pkg/aaron-site/tools')
import writing  # the same module assemble.py uses

POSTS = writing.load_posts(B + 'writing/posts')
rd = lambda p: open(p, encoding='utf-8').read()
THEMES = rd(B + 'pkg/aaron-site/src/shared/themes.css')
THEAD = rd(B + 'site/theme-head.tpl.html')
nav = writing.nav(rd(B + 'site/story-nav.tpl.html'), POSTS)
more = rd(B + 'site/more.tpl.html')
arrows = rd(B + 'site/story-arrows.tpl.html')
TEN = rd(B + 'site/tenure.tpl.html')
VT = rd(B + 'site/page-vt.tpl.html')

# copied from assemble.py (theme, fill, story), unchanged in behaviour
def theme(t):
    m = '<meta charset="utf-8">'
    assert t.count(m) == 1
    return t.replace(m, m + '\n<style id="themes">\n' + THEMES + '</style>\n' + THEAD.rstrip() + '\n', 1)
def fill(t, U):
    assert t.count('</body>') == 1
    t = t.replace('</body>', TEN + '</body>', 1)
    assert t.count('</head>') == 1
    t = t.replace('</head>', VT + '</head>', 1)
    t = theme(t)
    for k, v in U.items(): t = t.replace('{' + k + '}', v)
    for k in ('HOME', 'IMPACT', 'MONEY', 'MOVIE', 'WRITING'): assert '{' + k + '}' not in t, 'unfilled ' + k
    assert '{W_' not in t, 'unfilled writing link'
    return t
def story(page, key, U):
    assert page.count('<body>') == 1 and '<footer' in page
    page = page.replace('<footer', more + '\n<footer', 1)
    page, n = re.subn(r'<html lang="en"', '<html lang="en" data-story="%s"' % key, page, count=1); assert n == 1
    return fill(page.replace('<body>', '<body data-story="%s">\n' % key + nav + arrows, 1), U)

REL = {'HOME': '../', 'IMPACT': '../impact-machine/', 'MONEY': '../compounding/', 'MOVIE': '../everything-on-a-bagel/', 'WRITING': '../writing/'}
REL.update(writing.urls(POSTS, 1))
page = rd(os.path.join(ROOT, 'index.tpl.html'))
out = story(page, 'movie', REL)
writing.check_dashes(out, 'site-sim')
left = sorted(set(re.findall(r'\{(HOME|IMPACT|MONEY|MOVIE|WRITING|W_[a-z0-9-]+)\}', out)))
assert not left, left
# the More band must land after the story (before the site footer), not inside a quote step
i_more, i_steps_end = out.find(more[:60]), out.find('<!-- /steps -->')
assert i_more > i_steps_end > 0, 'More band landed inside the steps'
href = re.search(r'href="([^"]*)">Lessons from Laundry', out).group(1)
open(os.path.join(ROOT, 'tools', 'site-sim.html'), 'w', encoding='utf-8').write(out)
print('site sim ok: story() and fill() ran, no placeholders left, dash check passed, More band after the steps')
print('essay link ->', href)
