# How to make a story

This is the working guide for adding a new scrollytelling story to Aaron's site. It is for future agents and for Aaron. Read `DESIGN-SYSTEM.md` and `docs/themes.md` first; this guide tells you how to use them when you build something new.

Every story should feel like its own piece and still clearly belong to the site. A story gets its own colour, texture, motif and layout twist. It keeps the yellow "you" dot, the type, the cards, the nav, the arrow and the rail, the More stories band and the honesty rules.

## 1. The idea

- **One idea, and the reader is in it.** A story explains one thing (how an experiment platform works, why compounding feels slow, where attention goes in a film) and puts the reader in the picture as a yellow dot. If you cannot say the idea in one sentence, it is two stories.
- **Real data, with a source for every figure.** Simulated or illustrative numbers are fine, but say so right where they appear ("Illustrative: the pulls are simulated"). Everything else names its source in About the numbers.
- **The Pudding is the main influence.** Look at how pudding.cool pieces use one sticky picture, short cards and a scrolled argument. Our versions are drawn in bits (dots, squares, ticks) on one canvas.
- **Warm, not a lecture.** Aaron is talking to a friend who is curious. A few honest asides and one or two jokes per story are welcome.

## 2. Structure

A story page, top to bottom:

1. **Hero.** A `.step.hero` header on the story's field: the title, one or two sentences in Aaron's voice, the byline and a small cue ("Scroll to find your dot"). The canvas shows the motif with the reader's dot already in it.
2. **Step cards.** Each `.step` has `data-scene="<name>"` and one card (`.card`, or a story's own shape such as the money slips). A scene starts when the card's top crosses the activation line (72% of the screen at 900px and wider, 86% narrower; a story can set its own with `data-line` on `.steps`). A `.step.tall` scrubs: scroll maps to progress from 0 to 1 and the card stays sticky.
3. **Part openers.** For a long story, a full-screen `.part` between groups of steps (the film story tried Part 1, 2 and 3, then dropped them for one continuous scroll). The arrow and the rail treat every `.part` as a stop.
4. **The end.** A last step that brings the reader's dot home and signs off ("Happy compounding!").
5. **About the numbers.** A `<section class="notes">` with `<h2>About the numbers</h2>`: one short heading per figure, where it is from (a link), what it can and cannot tell you. Simulated parts are described here too. Money content says "not financial advice".
6. **Credits (optional).** A story may end with one `<footer>` of its own: the story's credits in a line ("The Power of Compounding, by Aaron Yan. Not financial advice."). It is optional: the film story has none, since the shared Elsewhere band and the site footer already close every page.
7. **More stories band, Elsewhere band and site footer.** Added by the build; do not write them into the page. The More stories band goes just before your credits if you have them, else at the end of `<body>`. Then the shared Elsewhere band (`src/shared/elsewhere.tpl.html`) and the site footer (`src/shared/site-footer.tpl.html`: "Made with data and curiosity since 2015.", whose "2015" is the easter egg door to the old site, and "Powered by WordPress") go last in `<body>`, below your credits and outside the sticky graphic, on the page's `--paper`. No `data-year` and no copyright line in the page: the build stops if it finds one.

## 3. A palette of its own

Every story owns one hue from Automattic's Color Studio. The palette file is `data/automattic-color-studio-colors.json` (npm `@automattic/color-studio` 4.1.0).

1. Pick a hue no other story uses. Taken: Automattic Blue (impact), Celadon (money), WooCommerce Purple (movie) and Pink ("What I'm learning", coming soon). Never Yellow: yellow is the reader.
2. Map it to roles, in four steps of the hue: `field` (80, or 70 in dark mode), `on-field` (0), `bit` (10), `mark` (5), `accent` (50 or 60 in light, 20 or 30 in dark), `shade` (30) and the `chart-*` roles you need.
3. Add `stories.<key>` to `data/themes.json` with `light`, `dark` and `role` for each token, plus `title` and `hue`.
4. Run `python3 tools/themes.py`. It writes `src/shared/themes.css` and checks contrast in both modes. Fix any FAIL by moving a step darker (light mode) or lighter (dark mode).
5. The contrast floors: text 4.5:1 (ink, muted and accent on paper; on-field on field), chart marks and focus rings 3:1, yellow on paper always gets an ink edge. Rules, bands and shades are decorative and must never be the only thing carrying meaning.
6. In the page, declare no hex colours. Use `var(--token)` in CSS and read canvas colours through a hidden `#probe` (see any story's `pal()` or `readPalette()`). Never use `light-dark()`: tokens are literal per mode under `:root[data-theme=dark]`.

## 4. A texture of its own

Scrolling should always move something on screen, even while a scene rests. Every story has a faint background texture that drifts a little as you scroll. It lives in `src/shared/story-texture.tpl.html` (the working copy is `site/story-texture.tpl.html`; keep the two the same), which the build adds to every story.

How it works:

- The script puts one `<div class="stx">` inside `.scrolly .graphic`, right after the canvas. So it sits over the canvas and under the cards, and it never reaches the nav, the More stories band or the footer. It has `pointer-events:none`, so hover and tap on the canvas still work.
- The texture is an SVG tile used as a CSS mask, painted twice: a deep tone (`--stx-lo`) that shows on paper and a light tone (`--stx-hi`, one pixel down and right) that shows on the field. Each tone almost disappears into the other ground, so one tile works on paper and on the field, in light and dark mode, without knowing the scene. The tones are theme tokens, so a theme change recolours it with nothing to redraw.
- Scrolling moves the layer with `transform` only: one passive scroll listener, one write per animation frame, the offset wrapped at one tile. No canvas work, no layout. Under reduced motion it stays still. It is hidden in print and in forced colours.

What each story uses:

| Story | Texture | Drift |
|---|---|---|
| impact | Bits: 6px card cells with 2px holes punched by a 4x4 Bayer threshold against a soft wave, and 1px pin marks where no hole is punched | straight up, 0.32px per pixel scrolled, like a card deck feeding through a reader |
| money | Accruing coins: a sparse, staggered field of tiny dots that grow a little along the diagonal, like interest piling up. No lines, since the ledger already has plenty of horizontal rules | straight up, 0.22 |
| movie | Everything seasoning: sesame seeds, poppy seeds and the odd googly eye | up and to the left, 0.3 and 0.1 |

To add one for a new story:

1. Design a tile that says something about the story. Small marks, mostly empty space, nothing that looks like a data mark in your charts (if your chart is dots, make the texture finer or a different shape). A tile between 48 and 176px repeats without a visible grid.
2. Add a function to `tools/texture_tiles.py` that returns the SVG. Only alpha matters, so draw in black and use `fill-opacity` for lighter marks. Keep marks inside the tile edge, or draw them on both sides, so the tile repeats cleanly. Run `python3 tools/texture_tiles.py <key>` to see the SVG and `python3 tools/texture_tiles.py` to print the data URIs.
3. In `story-texture.tpl.html`, add a rule for `body[data-story=<key>] .stx` with `--stx-tile` (the printed URI), `--stx-w` and `--stx-h` (the tile size), `--stx-lo` and `--stx-hi` (usually `var(--accent)` or `var(--field)` and `var(--bit)`), their strengths `--stx-lo-a` and `--stx-hi-a`, and the drift `--stx-ry` and `--stx-rx`. Add a `:root[data-theme=dark]` rule if dark mode needs other strengths. Copy the file to the other location.
4. Tune by screenshots at 1440x900 and 390x844, in light and dark, on a paper scene and a field scene. Start with strengths around 0.06 to 0.12. It should be the kind of thing you only notice when it moves.
5. Keep the drift between 0.15 and 0.35. Faster feels busy. Watch out for a tile height close to the distance moved in one fast frame (about 100px of scroll times the drift): the pattern then seems to stand still or run backwards. A taller tile, or a second row offset sideways, fixes it.
6. Check that card pixels do not change with the texture on or off (cards have solid backgrounds, so they should be identical), and that frame times while scrolling are the same as without it.

## 5. Animation and interaction

- **Scroll-scrubbed scenes.** The scroll position drives the picture. Scenes change by moving what persists (the reader's dot, bars, rings) and fading the rest over about 400ms. One cubic ease, a small overshoot for things that pop in, staggers for groups, count-ups for big canvas figures (never in body text).
- **Every chart answers hover and tap.** A tooltip (`.tip`) that follows the pointer, the hovered mark bright and the rest dimmed, a crosshair on line charts. On touch, a tap does the same.
- **Reduced motion.** Under `prefers-reduced-motion: reduce`, show final states at once, scroll instantly, keep the texture still. Nothing should depend on motion to be understood.
- **Performance.** Redraw only while something is animating or the scroll changed. Group canvas marks by colour into a few `Path2D` fills. Read layout once per frame and write after. Aim for 60fps at 390x844 with a 4x CPU slowdown in DevTools; scrolling with and without your effects should measure the same.
- **Room for the shared controls.** The next arrow sits at the bottom centre, so keep 86px clear at the bottom of the screen for resting cards and key chart labels (the arrow lifts above a card that reaches it, and hides if that would put it above the middle). The progress rail runs down the right edge, so keep about 50px clear on the right (on phones it shrinks to the last 18px). The nav needs the top 64px.
- **Phones.** Cards sit near the bottom, sticky, at full width; the picture lives in the top 57% of the screen, below the nav. No horizontal scroll at 360px.

## 6. The yellow "you" dot

- Yellow `#f2d76b` (Color Studio Yellow 10, the `--you` token) means the reader and nothing else, on every page. Never use it for a series, a highlight or decoration.
- The reader's dot is one of the dots: the same size and shape as the others in the scene, so it reads as "you are one of these". It stands out by colour, by an edge and sometimes by a small "you" label, never by being bigger.
- It always has an edge: a 1.5px ink outline (`--ink`) on paper, where yellow is only 1.4:1 on white. On a field, an edge in `--on-field` helps it read at small sizes.
- The reader's ID is stored in `localStorage` under `coinflip-id` and shared by every story, so the reader is the same dot everywhere. Nothing is sent anywhere.
- The yellow square in the nav wordmark is the same reader. It glides between pages in the page transition.

## 7. Design language

- **Type.** Geist for headlines, labels and UI (500 to 800, tight tracking on big titles), Geist Mono for small numbers (axis ticks, chart values), Newsreader for body text. Four sizes per page, body 16 to 18px, nothing below 13px, sentence case.
- **Cards.** Text sits on solid cards over the canvas: impact's clipped-corner cards, money's slips with a double rule, the bagel's round stickers with a googly eye. Pick a card shape that fits your motif. Cards keep solid backgrounds so text contrast never depends on the picture.
- **Bits and dither.** Everything is drawn in dots, squares and ticks. Tone comes from 1-bit 4x4 Bayer dither, never alpha gradients. The texture layer is the one place where low alpha is allowed, because it carries no meaning.
- **Light and dark.** The toggle in the nav flips the mode, the choice is remembered, and every page follows it. Your canvas listens for `themechange` on `document`, re-reads its probe and repaints. Check every scene in both modes.
- **A layout twist.** Impact puts cards on the left, money on the right as ledger slips, the bagel in the centre under the picture. Find your own.

## 8. Voice

- Write as Aaron, in a warm first person: "Hi there!", "I" for himself, "my team and I" for work, plain verbs, honest about limits, gentle nerdy humour, a "Happy ...!" sign-off. `docs/voice.md` has the details (it is private: never deploy it).
- No em dashes and no en dashes anywhere outside Aaron's own post text. The build checks this and stops. Use a comma, a colon, parentheses or a new sentence, and write ranges as "1 to 40".
- Run the copy through the humanizer skill (`docs/humanizer-SKILL.md`): cut staged contrasts, one-line closers, forced triads and inflated claims.
- Quotes from a film or a source are short (a line or two), credited, and there because they say something better than we can.

## 9. Accessibility

- The canvas is `aria-hidden`. Every scene has a text twin: a `.sr` paragraph in its step that says in words what the picture shows, with the numbers.
- Everything interactive works from the keyboard, with a visible focus ring (`--focus` on paper, `--on-field` on a field) and 44px targets.
- Buttons and toggles have `aria-label`, `aria-pressed` or `aria-expanded` as fits; live changes are announced through an `aria-live` region. Escape closes menus.
- Colour is never the only signal: pair it with shape, position or a label.

## 10. Build and publish

1. Put the source in `src/<folder>/`. Copy the closest story as a starting point.
2. Add the page to `build.py`: a placeholder key (for example `{LEARN}`) in `FROM_HOME`, `FROM_STORY` and `FROM_ARTICLE`, and the page in `pages` with `story(page, "<key>")`. That call adds `data-story`, the nav, the arrow and rail, the texture, the More stories band, the theme, the page transition, the Elsewhere band and the site footer.
3. Write links between pages as placeholders (`{HOME}`, `{IMPACT}`, `{MONEY}`, `{MOVIE}`, `{WRITING}`, `{W_<slug>}` and your new key). The build fills them and stops if one is left.
4. Add the story to `data/stories.json` with `"status": "hidden"` while you work: key, title, section, minutes, dek (and `dek_short` if the More band needs a shorter one), colour and preview. The homepage card, the header menu, the story nav menu and the More stories band are all generated from it (`tools/stories.py`), so do not write them into a template. Then add:
   - the More stories art for its card in `src/shared/more.tpl.html` (`.mo-<key> .mo-art` and `--mo-c`), and a homepage preview kind if none of `flip`, `grow`, `ring` or `walk` fits,
   - the destination colour and square position in `src/shared/page-vt.tpl.html`,
   - field scene names, if your field scenes are not called `crowd`, `hero` or `end`, so the nav and arrow switch to light text over the field,
   - the texture in `src/shared/story-texture.tpl.html`.
5. Run `python3 build.py` and open `site/<folder>/index.html`. A hidden or soon page builds like any other, with `noindex`, but nothing links to it.
6. **To launch a story, set its status to `live`** in `data/stories.json` and rebuild. `soon` in between shows a "Coming soon" card and menu entry that are not links. See "Story status" in `docs/BUILDING.md`.

### Launch checklist

- [ ] One idea, said in the hero in one or two sentences.
- [ ] Every figure has a source in About the numbers; simulated parts are labelled where they appear.
- [ ] A new Color Studio hue in `data/themes.json`, `python3 tools/themes.py --check` passes, no hex in the page.
- [ ] A texture of its own that drifts on scroll, stays still under reduced motion and leaves card pixels unchanged.
- [ ] The reader's yellow dot: same size as the others, with an edge, in every scene where the reader belongs.
- [ ] Hover and tap on every chart; keyboard reaches every control; focus is visible.
- [ ] A text twin for every scene.
- [ ] Nothing important in the bottom 86px or the right 50px of a resting scene.
- [ ] Screenshots at 1440x900 and 390x844, light and dark: toggle at runtime, reload, follow a link.
- [ ] No console errors, no horizontal scroll at 360px, about 60fps while scrolling on a mid phone.
- [ ] No em or en dashes; the humanizer pass is done.
- [ ] Scrolled to the very bottom: More stories, your credits (if any), the Elsewhere band, then the site footer once with this year, nothing under the arrow or the rail.
- [ ] Status set to `live` in `data/stories.json` (that lists it on the homepage, in both menus and in the More stories band), and its colour in the page transition.
- [ ] Aaron has read it and said yes. Deploy only `site/`.
