# Building and editing the site

The full reference for aaronyan.me: what to deploy, how to edit and rebuild, the shared parts, story status, adding stories and posts. The short version is in `README.md`.

## What to deploy

Only the `site/` folder. It is plain static HTML (no build step needed to host it), so GitHub Pages, Netlify, Cloudflare Pages, a WordPress.com site's file hosting, or any web server works:

```
site/index.html                    homepage: intro, story cards, contact
site/impact-machine/index.html     The Impact Measurement Machine (hidden: unlisted, noindex)
site/compounding/index.html        The Power of Compounding (hidden: unlisted, noindex)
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
   - `data/stories.json`: which stories are listed and how (see "Story status" below). The story cards, both Stories menus and the More stories band are generated from it, so never write a story card or menu item into a template.
   - Colours: edit `data/themes.json`, then run `python3 tools/themes.py` to regenerate `src/shared/themes.css` and check contrast (see `docs/themes.md`). `src/shared/theme-head.tpl.html` is the light/dark script; both are inlined into every page's head.
   - `src/writing/posts/*.md`: regular posts (see "Adding a post"). `src/writing/article.tpl.html` is the page shell for a post and for the writing list; `src/writing/list.tpl.html` is the typographic list (used on the homepage, the writing list and the More writing band); `tools/writing.py` reads the posts, converts the Markdown and builds those pages.
   - Links between pages are written as `{HOME}`, `{IMPACT}`, `{MONEY}` and `{MOVIE}`, plus `{WRITING}` (the writing list) and `{W_<slug>}` (one post, for example `{W_lessons-from-laundry-taxes-and-bagels}`), and filled in at build time; the build stops if one is left unfilled.
2. Run `python3 build.py`. It writes `site/`.
3. Check it: `python3 tools/screenshot.py site/compounding/index.html shots/money 390 844` (needs Playwright).

## Shared parts

These live once in `src/shared/` and `build.py` adds them, so a page never carries its own copy:

- Every page, in `fill()`: the theme (`themes.css` and `theme-head.tpl.html`) at the top of `<head>`, the page transition (`page-vt.tpl.html`) at the end of `<head>`, and at the end of `<body>` the Elsewhere band (`elsewhere.tpl.html`), the site footer (`site-footer.tpl.html`) and the years-at-Automattic script (`tenure.tpl.html`).
- Every story, in `story()`: the nav, the next arrow and progress rail, the background texture, and the "More stories" band: before the story's own credits `<footer>` if it has one (compounding, impact), else at the end of `<body>` (the film story has no credits).
- The writing pages get the same More stories band from `tools/writing.py`, under the More writing band. Both bands centre a 1180px box (`margin-inline:auto`), like the writing list's column, with 16px sides on phones.

The Elsewhere band sits right above the site footer on every page: the homepage, the writing list, each post and each story. It is one template with its own CSS, markup and script: the portrait, the "Elsewhere" heading, a rotating multiverse quote with a link to the film story (`{MOVIE}`, filled per page), and a row of four icons (Email, GitHub, LinkedIn, X), the WordPress core social glyphs. Its CSS is sealed: everything is under `#elsewhere` with `ew-` classes, the section resets what it would inherit (`all:initial`) and everything inside starts from browser defaults (`all:revert`), so page rules for `p`, `a`, `h2`, `.wrap` and the like neither reach in nor out. It carries its own 1240px centred box (the homepage's `.wrap`). Its script keeps the room of the tallest of the four quotes at the current width (measured on load, on resize and once fonts load) and sizes the portrait to match (down to the icons' bottom when they sit under the text), so the band never moves as the quotes rotate; it also assembles the email address, once per page. The photo is `{PHOTO}`: `build.py` makes it `{HOME}aaron.jpg`, the one cached `site/aaron.jpg` (copied from `src/home/aaron.jpg`); the artifact build inlines a 320x400 copy as a data: URI. On the homepage, its script adds the blue halftone and tilt to the portrait (it looks for `#elsewhere .ew-me` once the page has loaded and adds `.ht`); everywhere else it is the plain photo with no canvas or button. Never write an Elsewhere band, a `data-verse` or `id="elsewhere"` into a page: the build stops if it finds one.

The site footer is the "&copy; year Aaron Yan. Made with data and curiosity." line at the very bottom of every page: the homepage, each story, the writing list and each post. It goes last in `<body>`, so it always sits below the page's own ending (such as a story's credits) and never inside a story's sticky graphic. It is a small centred line on the page's `--paper`, in `--muted`, so it follows light and dark and each story's colours. Its script fills `[data-year]` with the current year; it is the only year code on the site, so do not write a footer or a `data-year` in a page yourself. The build stops if a page has one, and a new page that goes through `fill()` gets the footer with no extra work.

## Story status

`data/stories.json` is the one list of stories. Each entry has a `key` (`impact`, `money`, `movie`, `learn`), a `title`, a `section` and `minutes` (the meta line, "Film, 11 minute read"), a `dek` (and an optional shorter `dek_short` for the More stories band), a `colour` (the token prefix in `data/themes.json`: `--<colour>-field`, `-shade`, `-bit`), a `preview` (the homepage canvas: `flip`, `grow`, `ring` or `walk`) and a `status`:

| status | Homepage card | Header and story nav menus | More stories band | Its page |
| --- | --- | --- | --- | --- |
| `live` | a link, with its canvas preview and the tilt-lift hover | a link | a link, on every page but its own | built and indexed |
| `soon` | not a link, with a "Coming soon" tag | not shown | a "Coming soon" card, not a link, after the live stories, on every story and post | built, `noindex` |
| `hidden` | not shown | not shown | not shown | built, `noindex` |

To launch a story, set its status to `live` and run `python3 build.py`. To pull one, set it to `hidden`. Nothing else changes: the link comes from the key (`impact` is `{IMPACT}`), and the build stops if a live story has no page.

How it is built: `tools/stories.py` reads the file and fills marker comments, the way `tools/writing.py` fills `<!--WRITING-MENU-->`:

- `<!--STORY-CARDS-->`, `<!--STORY-COUNT-->` (the "1 live, 1 coming soon" label) and `<!--STORY-MENU-->` in `src/home/index.tpl.html`,
- `<!--STORY-MENU-->` in `src/shared/story-nav.tpl.html`,
- `<!--MORE-CARDS-->` in `src/shared/more.tpl.html`, once per page, leaving out the page's own story.

Cards are listed live first, then soon, in file order. The homepage grid works by position for any number of cards: rows of two, the first card in a row 7 of 12 columns and the second 5, and a card alone in its row full width; on phones they stack. Each card keeps its own art: the generator only writes the element with its `data-pv` and classes, and the homepage script draws the preview for whatever `data-pv` it finds.

**Hidden and soon pages still deploy.** `python3 build.py` builds every story page so its code stays tested, and writes it to `site/`. Nothing links to a hidden page, and it carries `<meta name="robots" content="noindex">`, but anyone who has the URL (`/impact-machine/`, `/compounding/`) can still open it. That is handy for sharing a draft with a reviewer. If you would rather an unfinished story not be online at all, and for a public launch that is the safer choice, build with `python3 build.py --live-only`: every page is still built and checked, but only live stories get a folder in `site/`, and a stale folder from an earlier build is removed.

## Adding a story

The full guide is `docs/STORY-GUIDE.md`: the idea, structure, palette, texture, motion, the yellow dot, voice, accessibility and a launch checklist. The short version:

1. Pick a Color Studio hue, a bit motif and a background texture (see `DESIGN-SYSTEM.md` and `docs/STORY-GUIDE.md`).
2. Copy the closest story as a starting point into `src/<name>/`.
3. Add a placeholder key (for example `{LEARN}`) and the page to `build.py` (`FROM_HOME`, `FROM_STORY`, `FROM_ARTICLE`, `STORY_PAGES`, `pages`), an entry in `data/stories.json` (start it as `hidden`), its art in `more.tpl.html` (`.mo-<key> .mo-art` and `--mo-c`), and the destination colour in `src/shared/page-vt.tpl.html`. The homepage cards, both menus and the More stories band follow from `data/stories.json`. `{MOVIE}` is a worked example.
4. To launch it, set its status to `live`.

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

## Homepage islands picture

Beside the bio on the homepage is a small picture of Hawaii in an A/B test, drawn in bits on one canvas. The sea is traffic: every sea mark is one visitor, riding the trade wind in from the northeast. Streams alternate between control (small squares) and the variant (small dots, with about 12% more marks, since it converts a little better). The eight islands are stippled from real coastlines in green (`--money-shade`), every dot the same size on every island so the Big Island does not shout over the small ones. Height shows two quiet ways: a thin gap at each contour line, so Mauna Kea, Mauna Loa and Haleakala show as rings, and a deeper tone above 900 m. One dot is yellow: you, in the variant, on your way in.

The sea is a still frame from a real simulation of the trade wind blowing past the islands. Upwind, on the northeast (windward) side, the streams run smooth and parallel. They bend around each coast, speed up through the channels (most of all the Alenuihaha, between Maui and the Big Island), and in the lee of the Big Island and Maui they curl into eddies that roll away to the southwest, the way real lee eddies do. The low islands (Niihau, Kauai, Oahu, Molokai, Lanai, Kahoolawe) only bend the flow and close their wakes behind them (sources for the real winds: NASA Earth Observatory, "Little Islands, Big Wake"; University of Hawaii Geography 101 on local winds; NOAA National Weather Service Honolulu). It reads as quiet water at a glance and rewards a closer look. Hidden detail: a tiny honu (a green sea turtle, fourteen dots) rides one of the eddies west of the Big Island. Please keep it.

Move a cursor through it and the sea parts around the path (about 19px clear, pushed out to 60px), then closes again. Water pushed toward an island slides along the coast instead of onto the land. The land stays put. On touch a tap parts it once, and scrolling is left alone. With reduced motion on it is a still picture.

How it is built:

- `tools/home_islands.py` holds the island outlines (Natural Earth 1:10m, public domain, cut down to about 250 points) and the high points, and copies in the baked sea from `data/islands-flow.json`. It writes one canvas and a block of JSON (about 19 KB) between the `<!--ISLES-->` markers in `src/home/index.tpl.html`. Run `python3 tools/home_islands.py src/home/index.tpl.html` after changing either. The output is the same every time and nothing is fetched or simulated when the page loads.
- How the still was baked (`tools/islands_bake/`, the full recipe is at the top of `pack.py`; its big files go to `out/`, which git ignores): `flow.js` runs a D2Q9 lattice Boltzmann solver (`sim.js`, a copy of the one in `research/islands-fluid-sim/`) in node, offline, over all the sea any layout can show, with the wind from 22 degrees north of east, at a Reynolds number of 1200 for the Big Island, until the Big Island and Maui shed eddies. `streaks.js` then releases smoke-wire streams from the upwind edges, one every 135 map units, carries them through the moving flow and keeps each one a connected line as it stretches; snapshot 8 is the moment on the page. `pack.py` smooths the lines, keeps them evenly spaced (so bunched streams read as one line and the eddies as even spiral turns, with control and variant taking turns), makes a second, sparser set for small maps, and encodes them in about 16 KB. `honu.py` finds the gap between two turns of an eddy where the honu rides. To try another moment, pack another snapshot and look at it at every size.
- The page lays each baked line out at its own size: one mark every 7px or so along it (closer together for the variant), every other stream on small maps so the spacing stays about the same, none within a few pixels of a coast or on top of another mark, thinning out at the edges. The variant's 12% lift is held exactly by measuring how much of each kind's line is in view first.
- The CSS (`.isles`) and the script that lays out and draws the marks live in the same template, right after the intro. The numbers at the top of the script set the look: spacing, the wind angle, contour heights, how wide the cursor's path is and how fast it closes.
- Layout: from 1100px wide it is the intro's second column, as tall as the heading and bio together, inside the page column. Below 1100px, and on phones, the bio and the picture both run the full width of the page column, and the picture is a 5:3 band (at most 410px tall) under the bio. It is a grid item, so it can never sit under the text. The map sits a little above the middle, and in a wide band it shrinks a touch, so the eddies southwest of the Big Island stay in view.
- Drawing: marks are laid out once per resize and drawn in five fills (the honu has its own) plus the yellow dot. Frames run only while the cursor is parting the sea or marks are springing back, then stop.
- Colours come from theme tokens only (`--muted`, `--impact-shade`, `--money-shade`, `--you`, `--ink`), read at paint time, and it repaints on `themechange` and when the system colour scheme changes.
- The wrapper has `role="img"` and a one sentence label; the canvas itself is hidden from assistive tech. It ignores clicks and is hidden in print and in forced colours. Without JavaScript the space is simply empty.

## Icons

The favicon is the yellow "you" square with an ink edge. `tools/favicon.py` makes `favicon.svg`, `favicon-dark.svg`, `favicon.ico` and `apple-touch-icon.png` in `src/home/` from the `--you` and `--ink` tokens in `data/themes.json`, and the build copies them to the root of `site/`. Every page links them once, by root path, from `src/shared/theme-head.tpl.html`, so no page carries its own copy and the browser caches them across the site. The theme script there swaps the SVG to the dark one in dark mode, including when you press the toggle (Safari may keep showing the old icon until a reload). Pages with no icon link fall back to `/favicon.ico`. The 2015 archive keeps its own original icon.

## Years at Automattic

Write tenure as `<span data-tenure>10+</span> years`. `src/shared/tenure.tpl.html`, added to every page at build time, counts full years since February 1, 2016 in the reader's browser, so it reads 11+ from February 1, 2027.

## Page transitions

`src/shared/page-vt.tpl.html` is added to every page's head. Moving between pages, the yellow wordmark square moves from its spot on the old page to its spot on the next page (homepage to a story: a short slide left). The homepage header scrolls away, so if you leave from further down the page, its square is pinned to its top-left spot just for the transition, so it still starts where you last saw it while the background washes to the destination's colour (cross-document View Transitions; a short JS fallback elsewhere; nothing under reduced motion). It only shows on the deployed site, where all pages share one origin.

## Your photo

`src/home/aaron.jpg` (800x1000) is copied next to the homepage by the build. The page redraws it as a halftone of bits and shows the original on hover, focus or tap. To change it, replace the file (same size) and rebuild.

## Before launching the work story

- Confirm the byline title on the work story ("Data Wrangler" or "Inference Wrangler").
- Optional facts from Aaron's posts waiting for his OK are at the end of `docs/copy-v2.md`.

## Data

- `data/sp500_returns_1928_2025.json`: annual S&P 500 total returns from Aswath Damodaran's historical returns table (NYU Stern, updated January 2026). `data/sp500_stats.py` recomputes every figure the Compounding story quotes.
- `data/aa_simulation.*`: a simulated A/A test and peeking false-positive rates (from an earlier draft).
- `data/automattic-color-studio-colors.json`: Automattic's Color Studio palette (npm `@automattic/color-studio` 4.1.0).

## For future agents

Start with `CLAUDE.md`, `DESIGN-SYSTEM.md` and `docs/themes.md`, then `docs/voice.md` for tone (private: never commit or deploy it). To make a new story, follow `docs/STORY-GUIDE.md`. Keep yellow for "you" only, label anything simulated, cite real data in an "About the numbers" section, and never use em dashes in copy.

### Images in posts
Put image files in `src/writing/images/` and reference them in a post as `![alt text](images/name.jpg){width=1400 height=840}`. The build inlines them as data: URIs, so each page stays one self-contained file (the claude.ai artifact viewer blocks images from other hosts). Resize to about 1400px wide first; the originals from the old blog were resized this way.

## The 2015 site

The original site (2015 to 2026, a data scientist portfolio built with Skeleton) is kept as-is in `site/archive/2015/`, so it is served at `/archive/2015/` next to the new site. Its pages are extensionless files (`index`, `about`, `work/summary`, `work/line`); `vercel.json` sends them as HTML. The build never touches `site/archive/`. Its full history is in this repo's git log before the move.
