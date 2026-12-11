# Building and editing the site

The full reference for aaronyan.me: what to deploy, how to edit and rebuild, the shared parts, story status, adding stories and posts. The short version is in `README.md`.

## How it is served

aaronyan.me is a WordPress.com site. `python3 build.py --wordpress` turns these pages into the templates of a small theme (`wordpress/aaronyan/`), which fills in the posts, and every push to master deploys it (`.github/workflows/deploy.yml`, then `tools/wp_deploy.sh`). `wordpress/README.md` covers the theme, the deploy and the site settings. Posts are written in the WordPress editor now; the copies in `src/writing/posts/` were the one-time import.

`python3 build.py` writes the same pages as plain static HTML to `site/`. The checks run on it, and it is the quickest way to look at a change locally:

```
site/index.html                    homepage: intro, story cards, contact
site/impact-machine/index.html     The Impact Measurement Machine (hidden: unlisted, noindex)
site/compounding/index.html        The Power of Compounding (hidden: unlisted, noindex)
site/your-attention-is-everything/index.html  Your attention is everything
site/writing/index.html            Writing: the list of regular posts
site/writing/<slug>/index.html     one page per post
```

Keep `docs/voice.md` (a private analysis of Aaron's internal writing) out of the repo and out of any deploy; it is gitignored.

## Editing and rebuilding

1. Edit files in `src/`:
   - `src/home/index.tpl.html`: the homepage
   - `src/impact-machine/index.src.html` + `script.js`: the work story (the script is inlined at `/*SCRIPT*/`)
   - `src/compounding/index.tpl.html`: the money story
   - `src/movie/index.tpl.html`: Your attention is everything, the film story. It is built from `src/movie/workspace/` (page, data, engine and scenes in `src/`, plan and reviews in `plan/`, test tools in `tools/`). To change it: edit the workspace and run the main build, which builds the workspace (with its checks, so it needs node) and copies its `index.tpl.html` over `src/movie/index.tpl.html` first. Never edit that copy.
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

The Elsewhere band sits right above the site footer on every page: the homepage, the writing list, each post and each story. It is one template with its own CSS, markup and script: the portrait, the "Let's chat" heading, a rotating multiverse quote with a link to the film story (`{MOVIE}`, filled per page), a Subscribe button and a row of five icons (Email, GitHub, LinkedIn, X, RSS), the WordPress core social glyphs. Its CSS is sealed: everything is under `#elsewhere` with `ew-` classes, the section resets what it would inherit (`all:initial`) and everything inside starts from browser defaults (`all:revert`), so page rules for `p`, `a`, `h2`, `.wrap` and the like neither reach in nor out. It carries its own 1240px centred box (the homepage's `.wrap`). Its script keeps the room of the tallest of the four quotes at the current width (measured on load, on resize and once fonts load) and sizes the portrait to match (down to the icons' bottom when they sit under the text), so the band never moves as the quotes rotate; it also assembles the email address, once per page. The photo is `{PHOTO}`: `build.py` makes it `{HOME}aaron.jpg`, the one cached `site/aaron.jpg` (copied from `src/home/aaron.jpg`); the artifact build inlines a 320x400 copy as a data: URI. On the homepage, its script adds the blue halftone and tilt to the portrait (it looks for `#elsewhere .ew-me` once the page has loaded and adds `.ht`); everywhere else it is the plain photo with no canvas or button. Never write an Elsewhere band, a `data-verse` or `id="elsewhere"` into a page: the build stops if it finds one.

Subscribe is email by Jetpack Subscriptions on WordPress.com: each new post (and each story that is a post) goes to subscribers, who confirm their address and can unsubscribe from the email. There are two ways in, both `[data-subscribe]` links or forms to `subscribe.wordpress.com/memberships/` for blog 91573746, so each works without a script: the Subscribe button in the Elsewhere band (with an RSS icon to `/feed/` after the other icons) and the form at the end of each post and under the film's sign-off (`src/shared/follow.tpl.html`: `writing.py` adds it to posts, `build.py` puts it at a story's `<!--FOLLOW-->`, and the theme's `ay_article` reads it as `templates/follow.html`). On aaronyan.me the band's script opens that page in a dialog instead, as Jetpack's own Subscribe block does; WordPress.com lets only aaronyan.me frame it, so anywhere else it opens in a new tab.

The site footer is the line at the very bottom of every page, "Made with data and curiosity since 2015." on the left and "Powered by WordPress" on the right, lined up with the page's column (stacked on phones): the homepage, each story, the writing list and each post. It goes last in `<body>`, so it always sits below the page's own ending (such as a story's credits) and never inside a story's sticky graphic. It is small text on the page's `--paper`, in `--muted`, so it follows light and dark and each story's colours. The "2015" in it is the door to the old site, an easter egg described in "The 2015 site" below. Do not write a footer or a `data-year` in a page yourself. The build stops if a page has one, and a new page that goes through `fill()` gets the footer, and the egg, with no extra work.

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

On aaronyan.me, write posts in the WordPress editor (see "Writing a post" in `wordpress/README.md`). The Markdown route below builds the static `site/` only.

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

## Story card pictures

Each homepage story card draws its picture on a canvas (`data-pv` in `data/stories.json`, the script in `src/home/index.tpl.html`, `KIND`). They are static first: at rest each one is a finished still and asks for no frames at all. A picture moves only while a mouse points at its card or the card has keyboard focus, then settles back to the very same still. On touch the pictures stay still, except that the coming-soon card (not a link) plays once on a tap. With reduced motion they never move. Nothing runs off screen.

- `ring`, Your attention is everything: the everything bagel in a dust of faint dots, with a googly eye in the hole whose pupil is you. It looks up and to the right, and what it looks at lights up. On hover the eye follows the pointer (with keyboard focus it looks slowly around) and the pupil wobbles after it; a slow ripple runs out along the gaze while you stay.
- `walk`, What I'm learning: a walk from bottom left to top right, seeded by the date. The first part is inked with a dot for each note that stuck, the rest is pencilled in up to an empty ring, and you stand where the ink stops. On hover you walk on, the ink follows, the notes pop in and the ring fills; it holds until you leave.
- `flip` and `grow` (hidden stories): the first frame is the still and the hover plays the story once and holds.

Each kind is `{ lay, rest, step, draw }`: `rest()` is the still's state, `step()` moves it and says whether anything is still moving, `draw()` paints a state. A new kind should draw a composed still from `rest()`, not a frozen first frame.

## Homepage islands picture

Beside the bio on the homepage is Aaron's own ink drawing of the islands (`tools/islands_art/source.png`: the island chain in a sea of swirling currents, rows of bubbles and a few clouds), redrawn as lines on one canvas. The currents are continuous ink lines that follow his strokes, roll into his spirals and taper at their ends. The bubbles are small rings and the clouds are outlined puffs. The eight islands are the real coastlines (Natural Earth 1:10m, public domain), each scaled and moved onto the island he drew, outlined in green (`--money-shade`) with a faint fill and ridges hatched down from each summit. There is no yellow dot in this picture. Hidden detail: a tiny honu (a green sea turtle) swims southwest of Maui. Please keep it.

Move a cursor through it and the lines bend aside around the path like a finger in water, neighbouring points pulling on each other so each line bows smoothly, then spring back. The bubbles, clouds and honu ride the water. Water pushed toward an island stops a few pixels short of the coast and slides along it, so it never lands on an island or jumps across a narrow one. The land never moves. On touch a tap parts it once, and scrolling is left alone. With reduced motion on it is a still picture, and when nothing is moving it asks for no frames at all.

Light and dark have their own inking. On white paper the currents are drawn in `--ink` at 44%, the bubbles in `--impact-shade` at 85% and the land at 95%, so it reads at a glance and stays calm. On the dark page the currents are `--muted` at 42%, a quieter grey, with the bubbles and land a touch softer. The clouds are `--muted` in both. The colour function reads the mode from `data-theme` (or the system setting when there is none) and repaints on `themechange`.

How it is built:

- `python3 tools/islands_art/bake.py src/home/index.tpl.html` reads `source.png` and `coasts.json` (the coastlines and high points) and writes one canvas and a block of JSON (about 28 KB: the currents and cloud arcs as encoded polylines, the bubbles, the coasts, and `cg`, how many arcs belong to each cloud so a cloud moves as one piece) between the `<!--ISLES-->` markers. The script after the intro lays the polylines out at the box's size and strokes them; only the moved part of the canvas is repainted while the cursor bends the lines. The output is the same every time; it needs numpy, scipy, Pillow and scikit-image, and takes about ten seconds. Then build as usual. Nothing is traced or fetched when the page loads.
- The bake, step by step (the top of `bake.py` says the same): the drawing's heavy island outlines are found by a flood from a seed inside each island (`SEEDS`), and the real coast is scaled onto each one. Bubbles are the small round patches of paper ringed with ink. The direction of the ink everywhere comes from the structure tensor (the local grain of the lines), and evenly spaced streamlines are grown through it (Jobard and Lefer), so they stop at bubbles, clouds and coasts and spiral in where his lines do. They come in four levels of spacing (`LEVELS`: 40, 28, 20 and 14 drawing pixels). The clouds are hand-placed ovals (`CLOUDS`), each turned into overlapping puffs and drawn as the arcs the puffs in front leave showing. `HONU` and `YOU` say where the honu swims and where you start. Lines are simplified and stored as zigzag varints in half-pixel steps.
- The page fits the drawing to its box: it always fills the box (cut, never letterboxed), with the island chain in the middle and some sea around it, and a wide band shows more swirls instead of bigger islands. It then shows as many levels as keep the currents at least 8px apart (a little more in a big box, so it stays a few thousand dots: about 3,600 at 1440px, 4,800 in the widest band, 1,000 to 1,900 on phones), puts a dot every 5.6px or so down each line, keeps every dot a few pixels off the coasts, and thins out at the edges.
- The CSS (`.isles`) and the script that lays out and draws the dots live in the same template, right after the intro. The numbers at the top of the script set the look: dot spacing, the closest two currents may sit, the land stipple, how wide the cursor's path is and how fast it closes.
- Layout: from 1100px wide it is the intro's second column, as tall as the heading and bio together, inside the page column. Below 1100px, and on phones, the bio and the picture both run the full width of the page column, and the picture is a 5:3 band (at most 410px tall) under the bio. It is a grid item, so it can never sit under the text.
- Drawing: dots are laid out once per resize and drawn in six fills plus the yellow dot. Frames run only while the cursor is parting the water or dots are springing back, then stop.
- Colours come from theme tokens only (`--ink`, `--muted`, `--impact-shade`, `--money-shade`, `--you`), read at paint time.
- The wrapper has `role="img"` and a one sentence label; the canvas itself is hidden from assistive tech. It ignores clicks and is hidden in print and in forced colours. Without JavaScript the space is simply empty.

## Icons

The favicon is the yellow "you" square with an ink edge. `tools/favicon.py` makes `favicon.svg`, `favicon-dark.svg`, `favicon.ico` and `apple-touch-icon.png` in `src/home/` from the `--you` and `--ink` tokens in `data/themes.json`, and the build copies them to the root of `site/`. Every page links them once, by root path, from `src/shared/theme-head.tpl.html`, so no page carries its own copy and the browser caches them across the site. The theme script there swaps the SVG to the dark one in dark mode, including when you press the toggle (Safari may keep showing the old icon until a reload). Pages with no icon link fall back to `/favicon.ico`. The 2015 archive keeps its own original icon.

## Years at Automattic

Write tenure as `<span data-tenure>10+</span> years`. `src/shared/tenure.tpl.html`, added to every page at build time, counts full years since February 1, 2016 in the reader's browser, so it reads 11+ from February 1, 2027.

## Page transitions

`src/shared/page-vt.tpl.html` is added to every page's head. Moving between pages, the yellow wordmark square moves from its spot on the old page to its spot on the next page (homepage to a story: a short slide left). The homepage header scrolls away, so if you leave from further down the page, its square is pinned to its top-left spot just for the transition, so it still starts where you last saw it while the background washes to the destination's colour (cross-document View Transitions; a short JS fallback elsewhere; nothing under reduced motion). It only shows on the deployed site, where all pages share one origin.

## Your photo

`src/home/aaron.jpg` (800x1000) is copied next to the homepage by the build. It is the portrait in the Let's chat band, a plain photo that lifts and tilts on hover. To change it, replace the file (same size) and rebuild.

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
Put image files in `src/writing/images/` and reference them in a post as `![alt text](images/name.jpg){width=1400 height=840}`. The build inlines them as data: URIs, so each page stays one self-contained file. Resize to about 1400px wide first; the originals from the old blog were resized this way.

## The 2015 site

The original site (2015 to 2026, a data scientist portfolio built with Skeleton) is kept as-is in `site/archive/2015/`, so it is served at `/archive/2015/` next to the new site. Its pages are extensionless files (`index`, `about`, `work/summary`, `work/line`); the theme sends them as HTML (see `wordpress/README.md`). The build never touches `site/archive/`. Its full history is in this repo's git log before the move.

The way in is an easter egg in the site footer: the "2015" in "Made with data and curiosity since 2015." links to `/archive/2015/` (all in `src/shared/site-footer.tpl.html`, so both builds ship it with no build change). A plain click, tap or Enter plays a short trip first: a big 2026 holds 0.7s with "Hold on, we're going back a bit.", then its last two digits roll back like a slot machine, one year at a time from 26 to 15, quickening and then slowing, while the page fades to the old site's sky. 2015 drops into the old site's typeface with a little weight, two of its clouds drift in, it holds 1.3s, and the old homepage opens on that same sky, about 5.7 seconds after the press (measured in headless Chrome). The timings are the `T` object at the top of the script. "Skip the trip" goes now; "Stay in 2026" or Esc closes it and puts focus back on the year. With reduced motion it opens straight on the 2015 sky with "Go to 2015" and never jumps by itself. A middle or modified click, or no JavaScript, is the plain link. The overlay is built only when pressed, so idle pages pay nothing. On the way, sessionStorage keeps the page you left (`ay-2015-from`), its paper and ink (`ay-2015-paper`) and a one-time hello flag (`ay-2015-egg`). For people who read source, the same template leaves an HTML comment and a console line that point at the door.

The way back is the only edit to the archive itself: `site/archive/2015/js/back-to-2026.js` and one line before `</body>` in each of its four pages (`index`, `about`, `work/summary`, `work/line`): `<script src="/archive/2015/js/back-to-2026.js" defer></script>`. It adds a "Back to 2026" pill at the bottom left, in the old site's colours, that returns you to the page you left (else the homepage) with the trip in reverse on the same timings (15 rolls up to 26, the sky fades to your paper, and 2026 snaps into focus in Geist Mono with a glint; "Skip the trip", "Stay in 2015" and Esc work as on the way out; a 200ms fade to your paper under reduced motion), and a one-time speech bubble if you came through the egg. Below 900px it also adds 64px under the old footer from its own style tag, so the pill never covers the copyright line. It touches nothing else on the old pages. The file has an extension, so `tools/wp_deploy.sh` uploads it like the archive's other assets, and `build.py --wordpress` copies the four pages with their script line into the theme. To remove it, delete the file and those four lines.
