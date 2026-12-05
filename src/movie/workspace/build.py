"""Build the v2 story page ("Your attention is everything", formerly "Everything on a bagel").

Inlines src/data.js, src/engine.js, src/scenes-a.js and src/scenes-b.js into src/page.html at the
/*DATA*/ /*ENGINE*/ /*SCENES_A*/ /*SCENES_B*/ markers (data first) and writes index.tpl.html (link
placeholders {HOME} {MOVIE} {W_lessons-from-laundry-taxes-and-bagels} kept for the site build).
Also writes test.html: the shared theme, nav, arrow, More stories band, Elsewhere band and footer injected the way
the package's build.py does it, with every placeholder replaced by '#'.

Fails on: em or en dashes; light-dark(; "illustrative" or "paperwork" in the steps; a $ followed by
a digit in the steps; a quote step over 14 words; a missing control id; an unknown {PLACEHOLDER};
DATA.day slots not summing to 144; a credits <footer> (the page ends with the shared bands now).
"""
import os, re, json, subprocess, sys

D = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(D, 'src')
SITE = os.path.join(D, '..', '..', 'shared') + os.sep  # the package's shared templates (src/shared)
ERR = []

def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

def fail(msg):
    ERR.append(msg)

page = read(os.path.join(SRC, 'page.html'))
for marker, name in [('/*DATA*/', 'data.js'), ('/*ENGINE*/', 'engine.js'), ('/*SCENES_A*/', 'scenes-a.js'), ('/*SCENES_B*/', 'scenes-b.js')]:
    assert page.count(marker) == 1, 'marker missing or doubled: ' + marker
assert page.index('/*DATA*/') < page.index('/*ENGINE*/'), '/*DATA*/ must come before /*ENGINE*/'
for marker, name in [('/*DATA*/', 'data.js'), ('/*ENGINE*/', 'engine.js'), ('/*SCENES_A*/', 'scenes-a.js'), ('/*SCENES_B*/', 'scenes-b.js')]:
    page = page.replace(marker, read(os.path.join(SRC, name)).rstrip() + '\n', 1)

# DATA, evaluated in node, feeds the checks and the text twins generated at build time
js = read(os.path.join(SRC, 'data.js')) + '\nprocess.stdout.write(JSON.stringify(DATA));'
DATA = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)

def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def fmt_min(m):
    return ('%.1f' % m).rstrip('0').rstrip('.')

day = DATA['day']; rows = {r['key']: r for r in day['rows']}
trs = []
for k in day['order']:
    r = rows[k]
    note = ' (taxes are logged here)' if k == day.get('adminKey') else ''
    trs.append('<tr><th scope="row">%s%s</th><td>%s</td><td>%d</td></tr>' % (esc(r['label']), note, fmt_min(r['minutes']), r['slots']))
trs.append('<tr><th scope="row">Total</th><td>%s</td><td>%d</td></tr>' % (fmt_min(sum(r['minutes'] for r in day['rows'])), sum(r['slots'] for r in day['rows'])))
table = ('      <div class="sr"><table aria-describedby="day-desc"><caption>An average day in 2025, American Time Use Survey, people 15 and older, '
         'grouped by activity. Minutes are the survey\'s averages; slots are ten minutes each, rounded so the day has 144.</caption>'
         '<thead><tr><th scope="col">Activity</th><th scope="col">Minutes a day</th><th scope="col">Slots</th></tr></thead><tbody>'
         + ''.join(trs) + '</tbody></table></div>')
assert page.count('<!--DAYTABLE-->') == 1, 'DAYTABLE marker'
page = page.replace('<!--DAYTABLE-->', table, 1)
lis = ''.join('<li>%s: %s. %s.</li>' % (esc(o['cat']), esc(o['who']), 'Won' if o['won'] else 'Nominated') for o in DATA['oscars'])
assert page.count('<!--OSCARLIST-->') == 1, 'OSCARLIST marker'
page = page.replace('<!--OSCARLIST-->', '      <div class="sr"><ul aria-describedby="oscar-desc">' + lis + '</ul></div>', 1)

# ---- checks ----
for bad, nm in [('—', 'em dash'), ('–', 'en dash')]:
    if bad in page:
        i = page.index(bad); fail('%s found near: %r' % (nm, page[max(0, i - 40):i + 20]))
if 'light-dark(' in page:
    fail('light-dark( found')
if not (page.count('<body>') == 1 and page.count('</body>') == 1 and '<html lang="en"' in page and page.count('<meta charset="utf-8">') == 1):
    fail('page shape: need <html lang="en", one <meta charset="utf-8">, one <body> and one </body>')
# no credits footer of its own: the site build puts More stories, the Elsewhere band and the footer line at the end of <body>
if '<footer' in page or 'Your attention is everything, by Aaron Yan' in page:
    fail('the credits footer is back; the shared Elsewhere band and site footer end the page now')

m = re.search(r'<!-- steps -->(.*?)<!-- /steps -->', page, re.S)
if not m:
    fail('steps markers <!-- steps --> ... <!-- /steps --> missing')
    steps = ''
else:
    steps = m.group(1)
for w in ['illustrative', 'paperwork']:
    if re.search(w, steps, re.I):
        fail('"%s" inside the steps' % w)
if re.search(r'\$\s?\d', steps):
    fail('a dollar figure inside the steps')
for w in ['illustrative', 'paperwork']:
    if re.search(w, page, re.I):
        print('warning: "%s" appears somewhere in the built page (outside the steps)' % w)
# round 4 (REVIEW-3): card 2, the meditation stat, the fanny pack and the old bagel title are gone for good
MINE = read(os.path.join(SRC, 'page.html')) + read(os.path.join(SRC, 'data.js'))
for w in ["Vipassana", "meditat", "fanny", "Flip the colors, flip the meaning", "Hi there"]:
    if re.search(re.escape(w), MINE, re.I):
        fail('"%s" is back in page.html or data.js' % w)
    elif re.search(re.escape(w), page, re.I):
        print('warning: "%s" is still in a scenes or engine file (A or B to remove before the round ends)' % w)
if re.search(r'data-scene="all" data-sub="1"', page):
    fail('the all sub 1 step (card 2) is back')
if re.search(r'class="step tall[^"]*" data-scene="jump"', page):
    fail('jump is tall again')

def words(html):
    t = re.sub(r'<[^>]+>', ' ', html)
    return [x for x in re.split(r'\s+', t.replace('&nbsp;', ' ')) if x]

quotes = re.findall(r'<section class="step quote"[^>]*>(.*?)</section>', steps, re.S)
if len(quotes) != 7:
    fail('expected 7 quote steps, found %d' % len(quotes))
for q in quotes:
    bq = re.search(r'<blockquote class="q"[^>]*>\s*<p>(.*?)</p>', q, re.S)
    if not bq:
        fail('quote step without <blockquote class="q"><p>: ' + q[:80]); continue
    n = len(words(bq.group(1)))
    if n > 14:
        fail('quote over 14 words (%d): %s' % (n, bq.group(1)))

for cid in ['tabs-tasks', 'tabs-out', 'jump-btn', 'jump-out', 'rocks-btn', 'rocks-out', 'flip-btn', 'flip-out', 'letgo-btn', 'letgo-out', 'hold-btn', 'hold-out']:
    if not re.search(r'id="%s"' % cid, steps):
        fail('control id missing: #' + cid)
for k in range(6):
    if not re.search(r'<button type="button" class="btn[^"]*" data-task="%d"' % k, steps):
        fail('task button missing: data-task="%d"' % k)

html_only = re.sub(r'<script>.*?</script>', '', page, flags=re.S)
html_only = re.sub(r'<style[^>]*>.*?</style>', '', html_only, flags=re.S)
ALLOWED = {'HOME', 'MOVIE', 'W_lessons-from-laundry-taxes-and-bagels'}
for ph in set(re.findall(r'\{([A-Za-z_][A-Za-z0-9_-]*)\}', html_only)):
    if ph not in ALLOWED:
        fail('placeholder not allowed: {%s}' % ph)

# DATA contract: run data.js in node and check the day ring and the real stats
try:
    day = DATA['day']
    s = sum(r['slots'] for r in day['rows'])
    if s != 144 or day['slots'] != 144:
        fail('DATA.day slots sum to %d, not 144' % s)
    keys = [r['key'] for r in day['rows']]
    if sorted(keys) != sorted(day['order']) or len(set(keys)) != len(keys):
        fail('DATA.day.order does not match the row keys')
    if len(DATA['genres']) != 11 or len(DATA['oscars']) != 11 or sum(1 for o in DATA['oscars'] if o['won']) != 7:
        fail('DATA genres or oscars rows wrong')
    if len(DATA['tasks']) != 6 or len(DATA['frames']) != 4:
        fail('DATA tasks or frames wrong')
    if '$' in read(os.path.join(SRC, 'data.js')):
        fail('a $ in data.js')
except FileNotFoundError:
    print('warning: node not found, DATA not checked')

if ERR:
    print('BUILD FAILED')
    for e in ERR:
        print('  - ' + e)
    sys.exit(1)

with open(os.path.join(D, 'index.tpl.html'), 'w', encoding='utf-8') as f:
    f.write(page)

# test page: mimic assemble.py's story() so the theme, nav, arrow and More band behave as on the site
test = page
try:
    nav, more, ten = read(SITE + 'story-nav.tpl.html'), read(SITE + 'more.tpl.html'), read(SITE + 'tenure.tpl.html')
    # the story menu and the More band come from the site's one list of stories (data/stories.json, tools/stories.py)
    sys.path.insert(0, os.path.join(D, '..', '..', '..', 'tools')); sys.dont_write_bytecode = True
    import stories
    ST = stories.load(os.path.join(D, '..', '..', '..', 'data', 'stories.json'), {'IMPACT', 'MONEY', 'MOVIE'})
    nav, more = stories.nav(nav, ST).replace('<!--WRITING-MENU-->', ''), stories.more(more, ST, 'movie')
    arrows = read(SITE + 'story-arrows.tpl.html') if os.path.exists(SITE + 'story-arrows.tpl.html') else ''
    # as story() does: More stories before a credits <footer> if there is one, else at the end of <body>
    test = test.replace('<footer', more + '\n<footer', 1) if '<footer' in test else test.replace('</body>', more + '\n</body>', 1)
    test = test.replace('<body>', '<body data-story="movie">\n' + nav + arrows, 1)
    foot = read(SITE + 'site-footer.tpl.html') if os.path.exists(SITE + 'site-footer.tpl.html') else ''
    # the shared Elsewhere band, just above the footer line, as fill() adds it (the photo from src/home)
    if os.path.exists(SITE + 'elsewhere.tpl.html'):
        foot = read(SITE + 'elsewhere.tpl.html').replace('{PHOTO}', os.path.abspath(os.path.join(D, '..', '..', 'home', 'aaron.jpg'))) + foot
    test = test.replace('</body>', foot + ten + '</body>', 1)
    THEMES = read(SITE + 'themes.css')
    THEAD = read(SITE + 'theme-head.tpl.html')
    test = test.replace('<html lang="en"', '<html lang="en" data-story="movie"', 1)
    test = test.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<style id="themes">\n' + THEMES + '</style>\n' + THEAD.rstrip() + '\n', 1)
except FileNotFoundError:
    test = test.replace('<body>', '<body data-story="movie">', 1)
test = re.sub(r'\{(HOME|IMPACT|MONEY|MOVIE|WRITING|W_[a-z0-9-]+)\}', '#', test)
with open(os.path.join(D, 'test.html'), 'w', encoding='utf-8') as f:
    f.write(test)
print('built index.tpl.html and test.html (%d bytes)' % len(page))
