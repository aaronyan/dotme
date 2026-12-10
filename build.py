"""Build the static site from src/ into site/.

Usage:  python3 build.py              every page, hidden and coming-soon stories too (they carry noindex)
        python3 build.py --live-only  the same, but only live stories get a folder in site/ (see docs/BUILDING.md, Story status)
        python3 build.py --wordpress  the WordPress theme's page templates in wordpress/aaronyan/templates/ (see wordpress/README.md)
Output: site/index.html, site/impact-machine/index.html, site/compounding/index.html,
        site/your-attention-is-everything/index.html, site/writing/index.html and
        site/writing/<slug>/index.html for every post in src/writing/posts/

Which stories are listed, as a link, as "Coming soon" or not at all, is set in data/stories.json (tools/stories.py).

Deploy ONLY the site/ folder. Everything else (docs/, data/, src/, tools/) is the
working material for you and for future agents, and docs/voice.md is private.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC, OUT = ROOT / "src", ROOT / "site"
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tools"))
import writing  # noqa: E402  (tools/writing.py: posts, Markdown and the writing pages)
import stories  # noqa: E402  (tools/stories.py: data/stories.json into cards, menus and the More stories band)

POSTS = writing.load_posts(SRC / "writing/posts")
# --wordpress: posts live in WordPress, so everything that lists or links to a post is left as a marker
# ({W_<slug>}, <!--WRITING-MENU-->, <!--WRITING-LIST-->, <!--WRITING-COUNT-->, <!--MAIN-->) for the theme to fill.
WP = "--wordpress" in sys.argv[1:]
WP_THEME = ROOT / "wordpress/aaronyan"
WP_ASSETS = "/wp-content/themes/aaronyan/assets/"

# Where each page lives, relative to the page that links to it.
FROM_HOME = {"HOME": "./", "IMPACT": "impact-machine/", "MONEY": "compounding/", "MOVIE": "your-attention-is-everything/"}
FROM_STORY = {"HOME": "../", "IMPACT": "../impact-machine/", "MONEY": "../compounding/", "MOVIE": "../your-attention-is-everything/"}
# writing/<slug>/ is two folders down
FROM_ARTICLE = {"HOME": "../../", "IMPACT": "../../impact-machine/", "MONEY": "../../compounding/", "MOVIE": "../../your-attention-is-everything/"}
# {WRITING} and {W_<slug>} for every post
FROM_HOME.update(writing.urls(POSTS, 0))
FROM_STORY.update(writing.urls(POSTS, 1))
FROM_ARTICLE.update(writing.urls(POSTS, 2))
if WP:
    # one site root for every page; {W_<slug>} stays for the theme, which knows each post's permalink
    # stories live under /story/ on WordPress (the theme redirects their old root addresses)
    FROM_HOME = {"HOME": "/", "IMPACT": "/story/impact-machine/", "MONEY": "/story/compounding/", "MOVIE": "/story/your-attention-is-everything/", "WRITING": "/writing/"}
    FROM_STORY = FROM_ARTICLE = FROM_HOME
# Every story's status (live, soon or hidden) and card text: the one source for the homepage, both menus and the More band.
STORIES = stories.load(ROOT / "data/stories.json", FROM_HOME)
# The page folder for each story key, so --live-only knows what to leave out.
STORY_PAGES = {"impact": "impact-machine/index.html", "money": "compounding/index.html", "movie": "your-attention-is-everything/index.html"}


def theme(text):
    """Inline the theme first thing in <head>: the tokens (themes.css) and the no-flash theme script."""
    css = (SRC / "shared/themes.css").read_text()
    head = (SRC / "shared/theme-head.tpl.html").read_text().rstrip()
    mark = '<meta charset="utf-8">'
    assert text.count(mark) == 1
    return text.replace(mark, mark + '\n<style id="themes">\n' + css + "</style>\n" + head + "\n", 1)


def fill(text, urls):
    """Fill page links, inline the theme, and add the site footer and the self-updating years-at-Automattic script.

    Every page goes through here, so every page ends the same way, last in <body>: the shared Elsewhere band
    (src/shared/elsewhere.tpl.html), then the site footer line (src/shared/site-footer.tpl.html). They come after
    the page's own ending: a story's More stories band and credits, a post's More writing and More stories bands.
    """
    assert text.count("</body>") == 1
    # the footer templates are the only source of the footer, of [data-year] and of the Elsewhere band: no page brings its own
    assert "data-year" not in text and 'class="sitefoot"' not in text, "the site footer comes from src/shared/site-footer.tpl.html only"
    assert 'id="elsewhere"' not in text and "data-verse" not in text, "the Elsewhere band comes from src/shared/elsewhere.tpl.html only"
    # the portrait is one cached file at the site root (src/home/aaron.jpg, copied to site/aaron.jpg), linked relative to each page
    ew = (SRC / "shared/elsewhere.tpl.html").read_text().replace("{PHOTO}", "{HOME}aaron.jpg")
    foot = (SRC / "shared/site-footer.tpl.html").read_text()
    text = text.replace("</body>", ew + foot + (SRC / "shared/tenure.tpl.html").read_text() + "</body>", 1)
    assert text.count("</head>") == 1
    text = text.replace("</head>", (SRC / "shared/page-vt.tpl.html").read_text() + "</head>", 1)
    for key, value in urls.items():
        text = text.replace("{" + key + "}", value)
    text = theme(text)
    for key in urls:
        assert "{" + key + "}" not in text, f"unfilled {key}"
    return text


def story(page, key):
    """Add the shared site nav, the "next section" arrow and the background texture after <body>, and the 'More stories' band.

    The More band goes before the story's own credits <footer> if it has one (compounding, impact), else at the end of
    <body> (the film story has none). fill() then adds the Elsewhere band and the site footer after it.
    """
    nav, more = shared_nav(), more_band(key)
    # the arrow comes right after the nav, so it is next in tab order
    arrows = (SRC / "shared/story-arrows.tpl.html").read_text()
    # the background texture that drifts as you scroll, one per story (see docs/STORY-GUIDE.md)
    texture = (SRC / "shared/story-texture.tpl.html").read_text()
    assert page.count("<body>") == 1 and page.count("</body>") == 1
    # the credits footer is optional (docs/STORY-GUIDE.md): with one, More stories comes just before it
    page = page.replace("<footer", more + "\n<footer", 1) if "<footer" in page else page.replace("</body>", more + "\n</body>", 1)
    page = page.replace("<body>", f'<body data-story="{key}">\n' + nav + arrows + texture, 1)
    # the story key also goes on <html>, so its accent scope in themes.css reaches the root background
    page, n = re.subn(r'<html lang="en"', f'<html lang="en" data-story="{key}"', page, count=1)
    assert n == 1
    # a story that is not live yet still builds, but asks search engines to leave it out
    page = stories.robots(page, key, STORIES)
    # <!--FOLLOW-->: the subscribe form (src/shared/follow.tpl.html), as at the end of a post
    page = page.replace("<!--FOLLOW-->", writing.FOLLOW.strip(), 1)
    # <!--LIKES-->: where the WordPress theme puts the Like button (the static site has none)
    if not WP:
        page = re.sub(r"[ \t]*<!--LIKES-->\n?", "", page)
    return fill(page, FROM_STORY)


def shared_nav():
    """The story nav: the stories from data/stories.json, then the latest posts in its Writing group."""
    nav = stories.nav((SRC / "shared/story-nav.tpl.html").read_text(), STORIES)
    return nav if WP else writing.nav(nav, POSTS)


def more_band(key=None):
    """The More stories band for the page of story `key` (None on the writing pages)."""
    return stories.more((SRC / "shared/more.tpl.html").read_text(), STORIES, key)


def writing_pages():
    """The writing list and one page per post (tools/writing.py does the Markdown)."""
    tpl = (SRC / "writing/article.tpl.html").read_text()
    lst = (SRC / "writing/list.tpl.html").read_text()
    nav, more = shared_nav(), more_band()
    pages = {"writing/index.html": fill(writing.index(tpl, POSTS, lst, nav, more), FROM_STORY)}
    for p in POSTS:
        pages[f"writing/{p['slug']}/index.html"] = fill(writing.article(tpl, p, POSTS, lst, nav, more, stories.live(STORIES)), FROM_ARTICLE)
    return pages


def wp_pages():
    """--wordpress: the homepage, the writing list page and the shell for every other writing page, with the post parts left for the theme."""
    home = stories.home((SRC / "home/index.tpl.html").read_text(), STORIES)
    shell = (SRC / "writing/article.tpl.html").read_text()
    lst = (SRC / "writing/list.tpl.html").read_text()
    # the writing list page as writing.py writes it, with the list itself left for the theme
    index = writing.index((SRC / "writing/article.tpl.html").read_text(), [], lst, shared_nav(), more_band())
    empty = writing.list_html([], lst, "wl-big")
    assert index.count(empty) == 1
    index = index.replace(empty, "<!--WRITING-LIST-->", 1)
    shell = shell.replace("<!--NAV-->", shared_nav(), 1).replace("<!--MORE-->", more_band(), 1)
    return {"home.html": fill(home, FROM_HOME), "writing.html": fill(shell, FROM_STORY), "writing-index.html": fill(index, FROM_STORY)}


def wp_assets(html):
    """--wordpress: the photo and icons sit in the theme's assets/ folder, not at the site root."""
    for f in (SRC / "home").iterdir():
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".svg", ".ico"}:
            html = html.replace(f'"{f.name}"', f'"{WP_ASSETS}{f.name}"').replace(f'"/{f.name}"', f'"{WP_ASSETS}{f.name}"')
    return html


def wordpress():
    """Write the theme's templates: built and checked like site/, with the post parts left as markers."""
    out = WP_THEME / "templates"
    pages = {**wp_pages(),
             "impact-machine.html": impact_page(),
             "compounding.html": story((SRC / "compounding/index.tpl.html").read_text(), "money"),
             "your-attention-is-everything.html": story((SRC / "movie/index.tpl.html").read_text(), "movie"),
             "list.html": (SRC / "writing/list.tpl.html").read_text(),
             "follow.html": writing.FOLLOW}
    # the live stories, for a post's companion story card
    pages["live.json"] = json.dumps(sorted(stories.live(STORIES))) + "\n"
    out.mkdir(parents=True, exist_ok=True)
    for rel, text in pages.items():
        writing.check_dashes(text, rel)
        (out / rel).write_text(wp_assets(text))
        print("wrote", (out / rel).relative_to(ROOT))
    # the 2015 site's pages (site/archive/2015/, which the build never writes): files without an extension, which the
    # web server would send as downloads, so the theme serves them at /archive/2015/. Its other files (css, js,
    # images, fonts) go to the web root as they are (tools/wp_deploy.sh), where the server sends them itself.
    archive = WP_THEME / "archive/2015"
    shutil.rmtree(archive, ignore_errors=True)
    for f in (OUT / "archive/2015").rglob("*"):
        if f.is_file() and "." not in f.name:
            (archive / f.relative_to(OUT / "archive/2015")).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, archive / f.relative_to(OUT / "archive/2015"))
    (WP_THEME / "assets").mkdir(exist_ok=True)
    for f in (SRC / "home").iterdir():
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".svg", ".ico"}:
            (WP_THEME / "assets" / f.name).write_bytes(f.read_bytes())


def impact_page():
    src = (SRC / "impact-machine/index.src.html").read_text()
    js = (SRC / "impact-machine/script.js").read_text()
    page = src.replace("/*SCRIPT*/", js)
    return story(page, "impact")


def film():
    """The film story is built in src/movie/workspace/ by its own build, with its own checks (it needs node), and
    copied in as src/movie/index.tpl.html, so every build ships the film as it is in the workspace."""
    subprocess.run([sys.executable, str(SRC / "movie/workspace/build.py")], check=True, stdout=subprocess.DEVNULL)
    shutil.copyfile(SRC / "movie/workspace/index.tpl.html", SRC / "movie/index.tpl.html")


def main():
    # themes.css must match data/themes.json and pass the contrast floors (see docs/themes.md)
    subprocess.run([sys.executable, str(ROOT / "tools/themes.py"), "--check"], check=True)
    film()
    if WP:
        return wordpress()
    pages = {
        "index.html": fill(writing.home(stories.home((SRC / "home/index.tpl.html").read_text(), STORIES), POSTS, (SRC / "writing/list.tpl.html").read_text()), FROM_HOME),
        "impact-machine/index.html": impact_page(),
        "compounding/index.html": story((SRC / "compounding/index.tpl.html").read_text(), "money"),
        "your-attention-is-everything/index.html": story((SRC / "movie/index.tpl.html").read_text(), "movie"),
        **writing_pages(),
    }
    # Images and other assets next to the homepage template (for example aaron.jpg) are copied as-is.
    for f in (SRC / "home").iterdir():
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".svg", ".ico"}:
            (OUT / f.name).parent.mkdir(parents=True, exist_ok=True)
            (OUT / f.name).write_bytes(f.read_bytes())
    # --live-only: every page is still built and checked above and below, but stories that are not live get no folder in site/
    skip = set()
    if "--live-only" in sys.argv[1:]:
        skip = {STORY_PAGES[s["key"]] for s in STORIES if s["status"] != "live" and s["key"] in STORY_PAGES}
    for rel, html in pages.items():
        writing.check_dashes(html, rel)  # Aaron's own post text is exempt; nothing else may have em or en dashes
        if rel in skip:
            stale = OUT / rel
            if stale.exists():
                stale.unlink()
                if not any(stale.parent.iterdir()):
                    stale.parent.rmdir()
                print("removed", stale.relative_to(ROOT), "(not live)")
            continue
        path = OUT / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(html)
        print("wrote", path.relative_to(ROOT))


if __name__ == "__main__":
    main()
