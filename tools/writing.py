"""Writing: regular (non-scrollytelling) posts from Markdown files.

A post is one Markdown file with front matter (see src/writing/posts/*.md). This module
turns posts into HTML with a deliberately small Markdown converter (no dependencies), and
builds the pieces the site needs:

    load_posts(folder)              every post, newest first
    urls(posts, depth)              {WRITING} and {W_<slug>} for a page `depth` folders deep
    art_urls(posts)                 the same keys for the claude.ai artifact build (placeholders)
    home(page, posts, list_tpl)     fills <!--WRITING-LIST--> and <!--WRITING-MENU--> on the homepage
    nav(nav_tpl, posts)             fills <!--WRITING-MENU--> in the shared story nav
    article(tpl, post, posts, ...)  one article page, before links and theme are filled (a companion story card only for a live story)
    index(tpl, posts, ...)          the writing list page, before links and theme are filled
    check_dashes(html, name)        no em or en dashes outside Aaron's own post text

Markdown supported: # to #### headings, paragraphs, **bold**, *italic*, `code`, [links](url),
<sup>, a trailing backslash for a line break, - and 1. lists, > blockquotes (shown as pull
quotes), | tables | with :-: alignment, ``` fenced code (```python collapse folds it),
--- rules, and images as ![alt](url){width=W height=H}. A line starting with "^^ " right
under an image or a table is its caption.
"""
import os
import base64
import html
import math
import re
from datetime import datetime
from pathlib import Path

WORDS_PER_MINUTE = 230
MENU_LIMIT = 3
AARON = ("<!--aaron-->", "<!--/aaron-->")  # Aaron's own words: exempt from the dash check
# the subscribe form at the end of a post; the theme reads the same file (templates/follow.html, written by build.py)
FOLLOW = (Path(__file__).resolve().parent.parent / "src/shared/follow.tpl.html").read_text()


# ---------------------------------------------------------------- posts

IMG_DIR = None  # set by load_posts: <posts>/../images; srcs like images/x.jpg are inlined as data: URIs


def load_posts(folder):
    global IMG_DIR
    IMG_DIR = os.path.join(os.path.dirname(os.path.abspath(folder)), "images")
    posts = [parse_post(p) for p in sorted(Path(folder).glob("*.md"))]
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def parse_post(path):
    text = Path(path).read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n\n?", text, re.S)
    assert m, f"{path}: front matter missing"
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(":")
        v = v.strip()
        if v.startswith("[") and v.endswith("]"):
            v = [x.strip() for x in v[1:-1].split(",") if x.strip()]
        meta[k.strip()] = v
    for k in ("title", "date", "slug", "dek", "section"):
        assert meta.get(k), f"{path}: front matter needs {k}"
    assert re.fullmatch(r"[a-z0-9-]+", meta["slug"]), f"{path}: slug must be a-z, 0-9 and -"
    body = text[m.end():]
    meta["md"] = body
    meta["dt"] = datetime.fromisoformat(meta["date"])
    meta["key"] = "W_" + meta["slug"]
    prose = re.sub(r"```.*?```", "", body, flags=re.S)
    prose = re.sub(r"!\[[^\]]*\]\([^)]*\)(\{[^}]*\})?", "", prose)
    prose = re.sub(r"\]\([^)]*\)", "]", prose)
    meta["minutes"] = max(1, math.ceil(len(re.findall(r"\w+", prose)) / WORDS_PER_MINUTE))
    meta.setdefault("categories", [])
    meta.setdefault("tags", [])
    return meta


def urls(posts, depth):
    """Links to the writing pages from a page `depth` folders below the site root."""
    up = "../" * depth
    u = {"WRITING": up + "writing/"}
    for p in posts:
        u[p["key"]] = up + "writing/" + p["slug"] + "/"
    return u


def art_urls(posts):
    """Placeholders for the claude.ai artifact build, until each page is published."""
    u = {"WRITING": "https://claude.ai/artifact/PENDING-writing"}
    for p in posts:
        u[p["key"]] = "https://claude.ai/artifact/PENDING-" + p["slug"]
    return u


# ---------------------------------------------------------------- Markdown

def _esc(s):
    return html.escape(s, quote=False)


def _attr(s):
    return html.escape(s, quote=True)


def inline(s):
    """Inline Markdown to HTML. Text is escaped first; then code, images, links and emphasis."""
    codes = []

    def keep_code(m):
        codes.append("<code>" + _esc(m.group(1)) + "</code>")
        return f"\x00{len(codes) - 1}\x00"

    s = re.sub(r"`([^`]+)`", keep_code, s)
    s = _esc(s)
    s = re.sub(r"&lt;(/?)sup&gt;", r"<\1sup>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{_attr(html.unescape(m.group(2)))}">{m.group(1)}</a>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
    s = re.sub(r"\\\n", "<br>\n", s)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], s)


IMG = re.compile(r"!\[([^\]]*)\]\(([^)\s]+)\)(?:\{width=(\d+) height=(\d+)\})?$")


def _figure(img_line, caption):
    m = IMG.match(img_line)
    alt, src, w, h = m.group(1), m.group(2), m.group(3) or "1200", m.group(4) or "800"
    if src.startswith("images/") and IMG_DIR:
        # inline local images so a page is one self-contained file (the artifact viewer blocks other hosts)
        ext = os.path.splitext(src)[1].lower().lstrip(".")
        mime = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp", "gif": "image/gif"}[ext]
        with open(os.path.join(IMG_DIR, src[len("images/"):]), "rb") as f:
            src = "data:%s;base64,%s" % (mime, base64.b64encode(f.read()).decode())
    out = (f'<figure class="fig"><div class="ph" style="aspect-ratio:{w} / {h}">'
           f'<img src="{_attr(src)}" alt="{_attr(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async"></div>')
    if caption:
        out += f"<figcaption>{inline(caption)}</figcaption>"
    return out + "</figure>"


def _cells(row):
    row = row.strip()
    if row.startswith("|"):
        row = row[1:]
    if row.endswith("|") and not row.endswith("\\|"):
        row = row[:-1]
    return [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", row)]


def _table(lines):
    caption = None
    if lines[-1].startswith("^^ "):
        caption = lines.pop()[3:]
    head, rule, rows = _cells(lines[0]), _cells(lines[1]), [_cells(r) for r in lines[2:]]
    align = ["center" if r.startswith(":") and r.endswith(":") else "right" if r.endswith(":") else "" for r in rule]

    def tr(cells, tag):
        return "<tr>" + "".join(
            f'<{tag}{" class=c" if i < len(align) and align[i] == "center" else ""}>{inline(c)}</{tag}>'
            for i, c in enumerate(cells)) + "</tr>"

    out = '<figure class="tbl"><div class="tbl-in"><table>'
    if any(head):
        out += "<thead>" + tr(head, "th") + "</thead>"
    out += "<tbody>" + "".join(tr(r, "td") for r in rows) + "</tbody></table></div>"
    if caption:
        out += f"<figcaption>{inline(caption)}</figcaption>"
    return out + "</figure>"


def _slugify(s):
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"[^a-z0-9]+", "-", html.unescape(s).lower()).strip("-")


def markdown(md):
    """Block-level Markdown to HTML."""
    out, ids = [], set()
    lines = md.split("\n")
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        if line.startswith("```"):
            info = line[3:].split()
            j = i + 1
            while j < len(lines) and not lines[j].startswith("```"):
                j += 1
            code = "\n".join(lines[i + 1:j]).rstrip("\n")
            lang = info[0] if info else ""
            pre = f'<pre class="code"{f" data-lang={lang}" if lang else ""}><code>{_esc(code)}</code></pre>'
            if "collapse" in info:
                n = code.count("\n") + 1
                pre = f'<details class="code-more"><summary>Show the complete script ({n} lines)</summary>{pre}</details>'
            out.append(pre)
            i = j + 1
            continue
        # gather a block: lines until a blank line
        j = i
        while j < len(lines) and lines[j].strip():
            j += 1
        block = lines[i:j]
        i = j
        first = block[0]
        h = re.match(r"(#{1,4}) (.*)", first)
        if h and len(block) == 1:
            level = len(h.group(1))
            text = inline(h.group(2))
            hid = _slugify(text) or "section"
            while hid in ids:
                hid += "-2"
            ids.add(hid)
            out.append(f'<h{level} id="{hid}">{text}</h{level}>')
        elif IMG.match(first) and (len(block) == 1 or (len(block) == 2 and block[1].startswith("^^ "))):
            out.append(_figure(first, block[1][3:] if len(block) == 2 else None))
        elif first.startswith("|"):
            out.append(_table(block))
        elif all(re.match(r"- ", l) for l in block):
            out.append("<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in block) + "</ul>")
        elif all(re.match(r"\d+\. ", l) for l in block):
            items = [re.sub(r"^\d+\. ", "", l) for l in block]
            out.append("<ol>" + "".join(f"<li>{inline(l)}</li>" for l in items) + "</ol>")
        elif first.startswith(">"):
            # gather following quoted blocks too (a quote with several paragraphs)
            inner = [re.sub(r"^> ?", "", l) for l in block]
            while i < len(lines) - 1 and not lines[i].strip() and lines[i + 1].startswith(">"):
                j = i + 1
                while j < len(lines) and lines[j].startswith(">"):
                    j += 1
                inner += [""] + [re.sub(r"^> ?", "", l) for l in lines[i + 1:j]]
                i = j
            out.append('<blockquote class="pull">' + markdown("\n".join(inner)) + "</blockquote>")
        elif first.strip() == "---" and len(block) == 1:
            out.append("<hr>")
        else:
            out.append("<p>" + inline("\n".join(block)) + "</p>")
    return "\n".join(out)


# ---------------------------------------------------------------- pieces

def nice_date(p, short=False):
    d = p["dt"]
    return d.strftime("%b %-d, %Y" if short else "%B %-d, %Y")


def _row(p):
    return (f'<li><a class="wl-row" href="{{{p["key"]}}}">'
            f'<time class="wl-date" datetime="{p["dt"].date().isoformat()}">{nice_date(p, True)}</time>'
            f'<span class="wl-main"><span class="wl-t">{_esc(p["title"])}</span><span class="wl-d">{_esc(p["dek"])}</span></span>'
            f'<span class="wl-meta"><span>{_esc(p["section"])}</span><span>{p["minutes"]} minute read</span></span>'
            f"</a></li>")


def list_html(posts, list_tpl, cls=""):
    """The typographic list of posts, with its shared CSS (list.tpl.html) in front."""
    return list_tpl.rstrip() + "\n" + f'<ol class="wl{" " + cls if cls else ""}" reversed>' + "".join(_row(p) for p in posts) + "</ol>"


def menu_html(posts, prefix):
    """Menu items for the homepage header (prefix hn) or the story nav (prefix sn): the latest few posts."""
    return "".join(
        f'<li><a href="{{{p["key"]}}}" data-w="{p["slug"]}"><span class="{prefix}-gl" aria-hidden="true"></span>'
        f'<span class="{prefix}-wt">{_esc(p["title"])}</span><small>{p["dt"].year}</small></a></li>'
        for p in posts[:MENU_LIMIT])


def _put(page, marker, text):
    assert page.count(marker) == 1, f"{marker} must appear once"
    return page.replace(marker, text, 1)


def home(page, posts, list_tpl):
    page = _put(page, "<!--WRITING-LIST-->", list_html(posts, list_tpl))
    page = _put(page, "<!--WRITING-COUNT-->", str(len(posts)))
    return _put(page, "<!--WRITING-MENU-->", menu_html(posts, "hn"))


def nav(nav_tpl, posts):
    return _put(nav_tpl, "<!--WRITING-MENU-->", menu_html(posts, "sn"))


def _shell(tpl, title, desc, body_attr, main, nav_html, more_html):
    page = tpl
    page = _put(page, "[[TITLE]]", _esc(title))
    page = _put(page, "[[DESC]]", _attr(desc))
    page = _put(page, "[[BODY]]", body_attr)
    page = _put(page, "<!--NAV-->", nav_html)
    page = _put(page, "<!--MAIN-->", main)
    return _put(page, "<!--MORE-->", more_html)


def article(tpl, post, posts, list_tpl, nav_html, more_html, live=None):
    """One post. live: the keys of the live stories (stories.live); a companion story card is only shown for a live story."""
    p = post
    cats = [c for c in p["categories"] if c.lower() != "uncategorized"]
    filed = ""
    if cats:
        filed += "Filed under " + ", ".join(_esc(c) for c in cats) + "."
    if p["tags"]:
        filed += (" " if filed else "") + "Tagged " + ", ".join(_esc(t) for t in p["tags"]) + "."
    story = ""
    key, _, blurb = p.get("story", "").partition(" ")
    if key and (live is None or key.lower() in live):
        sw = {"IMPACT": "impact", "MONEY": "money", "MOVIE": "movie"}[key]
        story = (f'<a class="art-story" href="{{{key}}}" style="--sf:var(--{sw}-field);--so:var(--{sw}-on-field);--sb:var(--{sw}-bit)">'
                 f'<span class="art-story-k">The scroll-driven story</span>'
                 f'<span class="art-story-t">{_esc(p.get("story_title", "Read the story"))}</span>'
                 f'<span class="art-story-d">{_esc(blurb)}</span></a>')
    orig = ""  # the old blog is being retired, so posts no longer point back to it (original_url stays in front matter)
    others = [q for q in posts if q is not p]
    main = f'''<main id="top">
<article class="art" aria-labelledby="art-t">
  <header class="art-h col">
    <p class="kick"><a href="{{WRITING}}"><i class="g-writing" aria-hidden="true"></i>Writing</a><span aria-hidden="true">/</span><span>{_esc(p["section"])}</span></p>
    <h1 id="art-t">{_esc(p["title"])}</h1>
    <p class="art-dek">{_esc(p["dek"])}</p>
    <p class="art-meta"><time datetime="{p["dt"].date().isoformat()}">{nice_date(p)}</time><span>{p["minutes"]} minute read</span></p>
  </header>
  <div class="prose col">
{AARON[0]}
{markdown(p["md"])}
{AARON[1]}
  </div>
  <footer class="art-f col">
    {FOLLOW}
    {story}
    {orig}
    {f'<p class="filed">{filed}</p>' if filed else ""}
  </footer>
</article>
{more_writing(others, list_tpl) if others else ""}
</main>'''
    return _shell(tpl, p["title"] + " | Aaron Yan", p["dek"], f' data-w="{p["slug"]}"', main, nav_html, more_html)


def more_writing(posts, list_tpl):
    return f'''<section class="mw" aria-labelledby="mw-h">
  <div class="mw-in">
    <div class="mw-top"><h2 id="mw-h"><i class="g-writing" aria-hidden="true"></i>More writing</h2><a class="mw-all" href="{{WRITING}}">All writing</a></div>
    {list_html(posts, list_tpl)}
  </div>
</section>'''


def index(tpl, posts, list_tpl, nav_html, more_html):
    main = f'''<main id="top" class="wi">
  <header class="wi-h">
    <p class="kick"><i class="g-writing" aria-hidden="true"></i>Writing</p>
    <h1>Essays and notes</h1>
    <p class="art-dek">Mostly words, with the odd picture or table.</p>
    <ul class="legend" aria-label="Two kinds of pages on this site">
      <li><i class="g-story" aria-hidden="true"></i><span><b>Stories</b> are data stories you scroll through. They live on the <a href="{{HOME}}">front page</a>.</span></li>
      <li><i class="g-writing" aria-hidden="true"></i><span><b>Writing</b> is essays and notes you read top to bottom.</span></li>
    </ul>
  </header>
  {list_html(posts, list_tpl, "wl-big")}
</main>'''
    return _shell(tpl, "Writing | Aaron Yan", "Essays and notes by Aaron Yan.", ' data-w="index"', main, nav_html, more_html)


def check_dashes(text, name):
    """No em or en dashes in anything we wrote. Aaron's own post text (between the aaron markers) is exempt."""
    text = re.sub(re.escape(AARON[0]) + ".*?" + re.escape(AARON[1]), "", text, flags=re.S)
    assert "\u2014" not in text and "\u2013" not in text, f"em or en dash in {name}"
