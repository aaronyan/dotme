"""Stories: one list (data/stories.json) for every place a story is listed.

Each story has a status:
    live    linked everywhere: a homepage card, both Stories menus and the More stories band
    soon    a "Coming soon" card on the homepage and a "Coming soon" entry in both menus, never a link;
            not in the More stories band (unless a page has no live story left to suggest, see more())
    hidden  listed nowhere. Its page still builds, so its code stays tested, with <meta name="robots" content="noindex">

The link for a story is its key in capitals ({IMPACT}, {MONEY}, {MOVIE}): the builds' existing link maps.

    load(path, links)           the stories, checked; links is a link map, so a live story must have a page
    home(page, stories)         fills <!--STORY-CARDS-->, <!--STORY-COUNT--> and <!--STORY-MENU--> on the homepage
    nav(nav_tpl, stories)       fills <!--STORY-MENU--> in the shared story nav
    more(more_tpl, stories, k)  fills <!--MORE-CARDS--> in the More stories band for the page of story k (None: not a story)
    robots(page, key, stories)  adds noindex to the page of a story that is not live
"""
import html
import json
import re
from pathlib import Path

STATUSES = ("live", "soon", "hidden")
FIELDS = ("key", "status", "title", "section", "minutes", "colour", "preview", "dek")
PREVIEWS = ("flip", "grow", "ring", "walk")  # the homepage canvases (src/home/index.tpl.html, KIND)
NOINDEX = '<meta name="robots" content="noindex">\n'


def link(s):
    """The link placeholder for a story: impact is {IMPACT}."""
    return "{" + s["key"].upper() + "}"


def load(path, links):
    data = json.loads(Path(path).read_text(encoding="utf-8"))["stories"]
    keys = [s["key"] for s in data]
    assert len(set(keys)) == len(keys), f"{path}: a story key is listed twice"
    for s in data:
        for f in FIELDS:
            assert f in s, f"{path}: story {s.get('key')} needs {f}"
        assert s["status"] in STATUSES, f"{path}: {s['key']} status must be one of {', '.join(STATUSES)}"
        assert s["preview"] in PREVIEWS, f"{path}: {s['key']} preview must be one of {', '.join(PREVIEWS)}"
        if s["status"] == "live":
            assert s["key"].upper() in links, f"{path}: {s['key']} is live but has no page ({link(s)} is not in the build's links)"
    return data


def by_status(stories, *statuses):
    return [s for s in stories if s["status"] in statuses]


def shown(stories):
    """What the homepage and the menus list: live stories first, then soon ones, each in file order."""
    return by_status(stories, "live") + by_status(stories, "soon")


def _put(page, marker, text):
    assert page.count(marker) == 1, f"{marker} must appear once"
    return page.replace(marker, text, 1)


# ---------------------------------------------------------------- homepage

def _label(s):
    """The accessible name of a soon card: its title (HTML) as plain text, then "coming soon"."""
    return html.escape(html.unescape(re.sub(r"<[^>]+>", "", s["title"])), quote=True) + ", coming soon"


def _card(s):
    c, soon = s["colour"], s["status"] == "soon"
    if soon:
        meta = f'{s["section"]} <span class="soon">Coming soon</span>'
        tag, attrs, go = "div", f' role="group" aria-label="{_label(s)}"', ""
    else:
        meta = f'{s["section"]}, {s["minutes"]} minute read'
        tag, attrs, go = "a", f' href="{link(s)}"', '\n        <span class="go">Read the story</span>'
    return f'''    <{tag} class="st tilt{" st-soon" if soon else ""}"{attrs} data-pv="{s["preview"]}">
      <i class="sh" aria-hidden="true"></i>
      <span class="pv"><canvas aria-hidden="true"></canvas></span>
      <div class="txt">
        <p class="meta"><i style="background:var(--{c}-shade)"></i>{meta}</p>
        <h3>{s["title"]}</h3>
        <p>{s["dek"]}</p>{go}
      </div>
    </{tag}>'''


def count(stories):
    """The Stories section label: "1 live, 1 coming soon"."""
    live, soon = len(by_status(stories, "live")), len(by_status(stories, "soon"))
    return f"{live} live" + (f", {soon} coming soon" if soon else "")


def menu(stories, prefix):
    """Stories menu items for the homepage header (prefix hn) or the story nav (prefix sn). Soon items are not links."""
    out = []
    for s in shown(stories):
        sw = f'<span class="{prefix}-sw" aria-hidden="true"></span>'
        style = f'data-story="{s["key"]}" style="--sw:var(--{s["colour"]}-field)"'
        if s["status"] == "live":
            out.append(f'<li><a href="{link(s)}" {style}>{sw}{s["title"]}</a></li>')
        else:
            out.append(f'<li><span class="{prefix}-soon" {style}>{sw}{s["title"]}<small>Coming soon</small></span></li>')
    return "\n      ".join(out)


def home(page, stories):
    page = _put(page, "<!--STORY-CARDS-->", "\n".join(_card(s) for s in shown(stories)))
    page = _put(page, "<!--STORY-COUNT-->", count(stories))
    return _put(page, "<!--STORY-MENU-->", menu(stories, "hn"))


def nav(nav_tpl, stories):
    return _put(nav_tpl, "<!--STORY-MENU-->", menu(stories, "sn"))


# ---------------------------------------------------------------- More stories band

def _more_card(s):
    dek = s.get("dek_short", s["dek"])
    if s["status"] == "live":
        return (f'<a class="mo-card mo-{s["key"]}" href="{link(s)}"><div class="mo-art" aria-hidden="true"></div><div class="mo-txt">'
                f'<span class="mo-meta"><i class="mo-sw" aria-hidden="true"></i>{s["section"]}, {s["minutes"]} minute read</span>'
                f'<h3>{s["title"]}</h3><p>{dek}</p><span class="mo-go">Read the story</span></div></a>')
    return (f'<div class="mo-card mo-{s["key"]} mo-soon" role="group" aria-label="{_label(s)}"><div class="mo-art" aria-hidden="true"></div><div class="mo-txt">'
            f'<span class="mo-meta"><i class="mo-sw" aria-hidden="true"></i>{s["section"]}<span class="mo-tag">Coming soon</span></span>'
            f'<h3>{s["title"]}</h3><p>{dek}</p></div></div>')


def more(more_tpl, stories, current=None):
    """The More stories band for one page: every live story but the one you are on.

    If that leaves nothing (the only live story is this one), the band shows the soon stories instead, as
    non-link "Coming soon" cards, so it never sits empty. With neither, it is the heading and the back button.
    """
    cards = [s for s in by_status(stories, "live") if s["key"] != current]
    if not cards:
        cards = [s for s in by_status(stories, "soon") if s["key"] != current]
    grid = ('<div class="mo-grid">\n      ' + "\n      ".join(_more_card(s) for s in cards) + "\n    </div>") if cards else ""
    return _put(more_tpl, "<!--MORE-CARDS-->", grid)


# ---------------------------------------------------------------- pages

def status(stories, key):
    return next(s["status"] for s in stories if s["key"] == key)


def robots(page, key, stories):
    """Soon and hidden pages still build, but ask search engines not to index them."""
    if status(stories, key) == "live":
        return page
    assert page.count("</head>") == 1
    return page.replace("</head>", NOINDEX + "</head>", 1)


def live(stories):
    """Keys of the live stories, for things that link to a story (a post's companion story card)."""
    return {s["key"] for s in by_status(stories, "live")}
