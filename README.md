# aaronyan.me

Hi there! This is the code behind my personal site,
[aaronyan.me](https://aaronyan.me). It's where I keep my data stories and my
written thoughts.

The stories are scrollytelling pieces inspired by The Pudding: one picture that
changes as you scroll, drawn entirely in dots. One of those dots is always
yellow, and that one is you.

## What's on the site

- **Your attention is everything.** What Everything Everywhere All at Once
  taught me about attention, absurdity and choosing kindness.
- **What I'm learning.** Coming soon.
- **Writing.** Posts from my old blog, Aaron the Intern.
- **The 2015 site.** My first portfolio, still up at `/archive/2015/`.

A couple more stories are in progress and hidden until they're ready.

## How it works

No framework and nothing to install. A few small Python scripts put the pages
together from `src/` and write plain HTML to `site/`. The live site runs on
WordPress.com: the same pages become templates in a small theme
(`wordpress/aaronyan/`), and posts are written in the WordPress editor. Every
push to master deploys it.

```
python3 build.py
```

You'll need Python 3. Playwright is optional, for screenshots.

```
src/     the pages: home, stories, writing, and parts every page shares
data/    which stories are live, every color, the data behind the charts
tools/   build helpers
docs/    guides for working on the site
site/    the static build, where the checks run
wordpress/  the WordPress theme that serves aaronyan.me
```

## Common changes

- **Launch or hide a story:** set its `status` in `data/stories.json` to
  `live`, `soon` or `hidden`, then rebuild. Cards and menus follow.
- **Add a post:** add a Markdown file to `src/writing/posts/`, then rebuild.
- **Change a color:** edit `data/themes.json`, then run
  `python3 tools/themes.py`.

## House rules

- Yellow means you, the reader, and nothing else.
- Each story gets its own color, background texture and layout.
- Every chart responds to hover and tap, and every number has a source.
- No em dashes. The build will catch you.

## Docs

- `docs/BUILDING.md`: the full reference for editing, building and deploying.
- `docs/STORY-GUIDE.md`: how to make a new story, start to finish.
- `DESIGN-SYSTEM.md` and `docs/themes.md`: type, color, light and dark.
- `CLAUDE.md`: notes for AI agents working in this repo.

I made this with Claude as my pair (and sometimes a whole team of them).
MIT licensed, see `LICENSE`.
