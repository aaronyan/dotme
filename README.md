# aaronyan.me

Aaron Yan's personal site.

A portfolio homepage that is a directory of Pudding-style scrollytelling stories, plus a Writing section for regular posts.

## What to deploy

Only the `site/` folder. It is plain static HTML (no build step needed to host it), so GitHub Pages, Netlify, Cloudflare Pages, a WordPress.com site's file hosting, or any web server works:

```
site/index.html                    homepage: intro, story cards, contact
site/impact-machine/index.html     The Impact Measurement Machine
site/compounding/index.html        The Power of Compounding
site/your-attention-is-everything/index.html  Your attention is everything
site/writing/index.html            Writing: the list of regular posts
site/writing/<slug>/index.html     one page per post
```

Deploy only `site/`. Keep `docs/voice.md` (a private analysis of Aaron's internal writing) out of the repo and out of any deploy; it is gitignored.

## Editing and rebuilding

1. Edit files in `src/`:
   - `src/home/index.tpl.html`: the homepage
   - `src/impact-machine/index.src.html` + `script.js`: the work story (the script is inlined at `/*SCRIPT*/`)
   - `src/compounding/index.tpl.html`: the money story
   - `src/movie/index.tpl.html`: Your attention is everything, the film story. It is built from `src/movie/workspace/` (page, data, engine and scenes in `src/`, plan and reviews in `plan/`, test tools in `tools/`). To change it: edit the workspace, run `python3 src/movie/workspace/build.py`, then copy `src/movie/workspace/index.tpl.html` over `src/movie/index.tpl.html` and run the main build.
   - `src/shared/story-nav.tpl.html`, `story-arrows.tpl.html`, `story-texture.tpl.html` and `more.tpl.html`: the nav, the "next section" arrow and progress rail, the background texture that drifts as you scroll, and the "More stories" band added to every story
   - Colours: edit `data/themes.json`, then run `python3 tools/themes.py` to regenerate `src/shared/themes.css` and check contrast (see `docs/themes.md`). `src/shared/theme-head.tpl.html` is the light/dark script; both are inlined into every page's head.
   - `src/writing/posts/*.md`: regular posts (see "Adding a post"). `src/writing/article.tpl.html` is the page shell for a post and for the writing list; `src/writing/list.tpl.html` is the typographic list (used on the homepage, the writing list and the More writing band); `tools/writing.py` reads the posts, converts the Markdown and builds those pages.
   - Links between pages are written as `{HOME}`, `{IMPACT}`, `{MONEY}` and `{MOVIE}`, plus `{WRITING}` (the writing list) and `{W_<slug>}` (one post, for example `{W_lessons-from-laundry-taxes-and-bagels}`), and filled in at build time; the build stops if one is left unfilled.
2. Run `python3 build.py`. It writes `site/`.
3. Check it: `python3 tools/screenshot.py site/compounding/index.html shots/money 390 844` (needs Playwright).

## Shared parts

These live once in `src/shared/` and `build.py` adds them, so a page never carries its own copy:

- Every page, in `fill()`: the theme (`themes.css` and `theme-head.tpl.html`) at the top of `<head>`, the page transition (`page-vt.tpl.html`) at the end of `<head>`, and at the end of `<body>` the site footer (`site-footer.tpl.html`) and the years-at-Automattic script (`tenure.tpl.html`).
- Every story, in `story()`: the nav, the next arrow and progress rail, the background texture, and the "More stories" band before the story's own `<footer>`.

The site footer is the "&copy; year Aaron Yan. Made with data and curiosity." line at the very bottom of every page: the homepage, each story, the writing list and each post. It goes last in `<body>`, so it always sits below the page's own ending (a story's credits, a post's "Thank you for reading" sign-off) and never inside a story's sticky graphic. It is a small centred line on the page's `--paper`, in `--muted`, so it follows light and dark and each story's colours. Its script fills `[data-year]` with the current year; it is the only year code on the site, so do not write a footer or a `data-year` in a page yourself. The build stops if a page has one, and a new page that goes through `fill()` gets the footer with no extra work.

## Adding a story

The full guide is `docs/STORY-GUIDE.md`: the idea, structure, palette, texture, motion, the yellow dot, voice, accessibility and a launch checklist. The short version:

1. Pick a Color Studio hue, a bit motif and a background texture (see `DESIGN-SYSTEM.md` and `docs/STORY-GUIDE.md`).
2. Copy the closest story as a starting point into `src/<name>/`.
3. Add a placeholder key (for example `{LEARN}`) and the page to `build.py` (`FROM_HOME`, `FROM_STORY`, `pages`), the nav, the "More stories" band (with its `body[data-story]` hide rule), the homepage cards and header menu, and the destination colour in `src/shared/page-vt.tpl.html`. `{MOVIE}` is a worked example.

## Adding a post

Writing is for regular, text-first posts. Scroll-driven data stories are Stories (above).

1. Add `src/writing/posts/<slug>.md`. Start it with front matter, then the post in Markdown:

   ```
   ---
   title: My new post
   date: 2027-03-14T09:00:00
   slug: my-new-post
   section: Work
   dek: One line that says what the post is about.
   categories: [data science]
   tags: [experiments]
   ---

   The first paragraph...
   ```

   - `slug` is the folder name (`site/writing/my-new-post/`) and the link key (`{W_my-new-post}`); use a to z, 0 to 9 and hyphens.
   - `section` is the one-word label in the list (Film, Work, Data, About me). `dek` shows under the title everywhere; no em dashes.
   - Optional: `original_url` (shows an "Originally published on Aaron the Intern" note), `story: MOVIE <one line>` with `story_title: <title>` (a card linking to a companion story; IMPACT, MONEY or MOVIE).
2. Markdown that works: `##` to `####` headings, paragraphs, `**bold**`, `*italic*`, `[links](https://...)`, `- ` and `1. ` lists, `> ` quotes (shown as pull quotes), pipe tables with `:-:` for centred columns, fenced code (```` ```python collapse ```` folds a long script behind a button), and images as `![alt text](url){width=1200 height=800}`. A line starting with `^^ ` right under an image or table is its caption. Always write alt text and give the image's width and height, so the page keeps its shape while it loads.
3. Run `python3 build.py`. The post appears on the writing list, on the homepage's Writing section, in the More writing band of the other posts and (if it is one of the three newest) in both menus. Reading time is worked out at 230 words a minute, not counting code.
4. Check it: `python3 tools/screenshot.py site/writing/my-new-post/index.html shots/post 390 844`.

Post text is Aaron's own words and is exempt from the no-em-dash check (it sits between `<!--aaron-->` markers); everything around it is checked as usual. The four posts from Aaron the Intern (aarontheintern.wpcomstaging.com) were copied word for word, typos and all. Their images are still on the WordPress CDN: see `docs/writing-images.md` for the list and how to move them into the site.

## Light and dark mode

Every page follows the reader's system setting until they press the toggle (the half-filled circle left of "Stories"); then their choice is remembered in `localStorage` under `theme` and used on every page. All colours are tokens: `data/themes.json` (hex for every token, mode and story), `src/shared/themes.css` (generated CSS, inlined at build time) and `docs/themes.md` (roles, contrast rules, how to add a colour or a story theme, checklist). `build.py` refuses to build if themes.css is stale or a contrast floor fails.

## Years at Automattic

Write tenure as `<span data-tenure>10+</span> years`. `src/shared/tenure.tpl.html`, added to every page at build time, counts full years since February 1, 2016 in the reader's browser, so it reads 11+ from February 1, 2027.

## Page transitions

`src/shared/page-vt.tpl.html` is added to every page's head. Moving between pages, the yellow square glides from where you clicked to its spot on the next page while the background washes to the destination's colour (cross-document View Transitions; a short JS fallback elsewhere; nothing under reduced motion). It only shows on the deployed site, where all pages share one origin.

## Your photo

Put `aaron.jpg` (about 800x1000) in `src/home/` and run `python3 build.py`; it is copied next to the homepage. The page redraws it in blue dither, and shows the original on hover, focus or tap. Until then, a dithered "AY" portrait is shown.

## Before going live

- Confirm the byline title on the work story ("Data Wrangler" or "Inference Wrangler").
- Optional facts from Aaron's posts waiting for his OK are at the end of `docs/copy-v2.md`.

## Data

- `data/sp500_returns_1928_2025.json`: annual S&P 500 total returns from Aswath Damodaran's historical returns table (NYU Stern, updated January 2026). `data/sp500_stats.py` recomputes every figure the Compounding story quotes.
- `data/aa_simulation.*`: a simulated A/A test and peeking false-positive rates (from an earlier draft).
- `data/automattic-color-studio-colors.json`: Automattic's Color Studio palette (npm `@automattic/color-studio` 4.1.0).

## For future agents

Start with `DESIGN-SYSTEM.md` and `docs/themes.md`, then `docs/voice.md` for tone. To make a new story, follow `docs/STORY-GUIDE.md`. Keep yellow for "you" only, label anything simulated, cite real data in an "About the numbers" section, and never use em dashes in copy.

### Images in posts
Put image files in `src/writing/images/` and reference them in a post as `![alt text](images/name.jpg){width=1400 height=840}`. The build inlines them as data: URIs, so each page stays one self-contained file (the claude.ai artifact viewer blocks images from other hosts). Resize to about 1400px wide first; the originals from the old blog were resized this way.

## The 2015 site

The original site (2015 to 2026, a data scientist portfolio built with Skeleton) is kept as-is in `site/archive/2015/`, so it is served at `/archive/2015/` next to the new site. Its pages are extensionless files (`index`, `about`, `work/summary`, `work/line`); `vercel.json` sends them as HTML. The build never touches `site/archive/`. Its full history is in this repo's git log before the move.
