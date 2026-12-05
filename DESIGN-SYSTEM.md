# Design system: stories told in bits

Read this before building or changing anything on the site. It is the current source of truth. Older working notes are in `docs/` (see "History" at the end).

Making a new story? Follow `docs/STORY-GUIDE.md`, the step by step guide to a story's idea, palette, texture, motion, voice and launch checklist.

## The one idea

Every story is drawn in bits (dots, squares, ticks), and **one bit is always the reader, in yellow**. Yellow `#f2d76b` (Color Studio Yellow 10) means "you" on every page and is never used for anything else. The reader's ID lives in `localStorage` under `coinflip-id` and is shared by every page; nothing is ever sent anywhere.

Each story owns **one hue from Automattic's Color Studio** (`data/automattic-color-studio-colors.json`) and uses it in four steps: a deep field (80, or 70 in dark mode), a bright bit (10), a mark/highlight (5), and a working colour (50).

**Colours and themes:** every colour, in light and dark mode, is a token in `data/themes.json`, generated into `src/shared/themes.css` by `tools/themes.py` and inlined into every page by `build.py`. Pages declare no colours of their own, only aliases to theme roles. Roles, contrast rules, how to add a colour or a story, and a checklist: `docs/themes.md`.

| Story | Status | Folder | Hue | Field | Bit | Look |
|---|---|---|---|---|---|---|
| Your attention is everything | live | `your-attention-is-everything/` | WooCommerce Purple | `#3c087e` / dark `#5007aa` | `#d1c1ff` | One ring of dots is the whole film; it breaks apart and comes back together; round sticker cards with a googly eye, centred under the picture |
| What I'm learning | coming soon (not started) | `learning/` | Pink | `#700f3b` / dark `#8c1749` | `#f7a8c3` | A random walk with drift |
| The Power of Compounding | hidden (work in progress) | `compounding/` | Celadon | `#004533` / dark `#005c44` | `#66deb9` | Accountant's ledger: ruled green paper, your dollar as a yellow bill, slips with a double rule, charts that draw themselves and explain themselves on hover or tap; slips on the right |
| The Impact Measurement Machine | hidden (work in progress) | `impact-machine/` | Automattic Blue | `#02384d` / dark `#02506e` | `#88ccf2` | 4,096 dots that morph; clipped-corner text cards on the left |

Status lives in `data/stories.json` (`live`, `soon` or `hidden`); see "Story status" in `docs/BUILDING.md`. Every hue above is taken, even for a hidden story.

A new story picks a new Color Studio hue, a motif made of bits, and a layout twist so it feels distinct, while keeping the shared parts below.

## Shared parts (every page)

- **Type:** Geist (headlines, labels, UI; weights 500 to 800, tight tracking on big titles), Geist Mono (small numbers: axis ticks, chart values, code) and Newsreader (body text; the money story's big italic headlines and figures). All from Google Fonts, with Helvetica/Arial, Menlo and Georgia fallbacks. Four sizes per page; body 16 to 18px; nothing below 13px; sentence case.
- **Neutrals (Color Studio Gray):** ink `#1d2327` / dark `#f6f7f7`; muted `#50575e` / `#a7aaad`; rule `#c3c4c7` / `#3c434a`; paper white / `#101517`; surface `#ebf4fa` / `#1d2327`. All are tokens in `src/shared/themes.css` (see `docs/themes.md`).
- **Favicon:** the yellow "you" square with an ink edge (light edge in dark mode), from `tools/favicon.py`; see "Icons" in `docs/BUILDING.md`.
- **Light and dark mode:** a toggle (half-filled circle, 44px) sits just left of "Stories" in the homepage header and the story nav. First visit follows the system; a choice is stored in `localStorage` `theme` and kept on every page. `src/shared/theme-head.tpl.html` sets `<html data-theme>` before first paint and fires `themechange` on `document`, which every canvas listens for.
- **Texture:** 1-bit 4x4 Bayer dither for bands and "half-printed" states (coming soon). Never alpha gradients.
- **Background texture** (`src/shared/story-texture.tpl.html`): every story has a faint texture of its own over its canvas and under its cards, which drifts a little as you scroll so scrolling always moves something on screen. Impact: dithered card bits. Money: accruing coins, tiny dots that grow along the diagonal. Movie: everything-bagel seasoning with the odd googly eye. It uses theme tokens, moves by transform only, stays still under reduced motion and is hidden in print. How to add one: `docs/STORY-GUIDE.md`.
- **Site nav** (`src/shared/story-nav.tpl.html`): the wordmark (yellow square + "Aaron Yan") pinned top-left links home in one tap; the light/dark toggle; a "Stories" menu lists every story. It shrinks to the yellow square while reading down and returns on scroll up, hover, focus, the top and the end. It switches to light text over a story's field while `body[data-scene]` is `crowd`, `hero` or `end`.
- **Next arrow and progress rail** (`src/shared/story-arrows.tpl.html`): a 56px round "Next section" button at the bottom centre, and a column of small squares down the right edge, one per stop (every `.step` and `.part`), that fill from top to bottom in the story's colour. A press scrolls the next stop into place; if a resting card would reach the arrow, the card's bottom is pulled up above it. A sticky card that rests below the scene line (a short quote on a tall screen) counts as arrived at its resting place, and the press lands there, before its step starts pushing it away. The arrow lifts above a card that reaches it and hides at the last stop and in More stories. The rail sits 28px from the right on desktop and 2px on phones, with 24px targets and focus rings. Scrolls instantly under reduced motion. Keep the bottom 86px and the right 50px clear. The reasoning is in `docs/arrows.md`.
- **More stories band** (`src/shared/more.tpl.html`): at the end of every story and writing page, a "Back to the front page" button and cards for the other stories (the current one hides itself via `body[data-story]`), in a centred 1180px box (16px sides on phones).
- **Elsewhere band** (`src/shared/elsewhere.tpl.html`): on every page (homepage, writing list, posts, stories), right above the site footer line, added by `fill()`. On `--surface`, in a centred 1240px box like the homepage's `.wrap` (16px sides under 720px). The portrait on the left (a 4:5 clipped-corner frame as tall as the content beside it: the text block, plus the icons when they sit under it; on the homepage hover, focus or tap reprints it as a blue halftone of bits with the reader's yellow dot, elsewhere it is the plain photo), the "Elsewhere" heading, a rotating multiverse quote (Newsreader at `"opsz" 18`, the full width of its column) and its credit linking the film story. Then Email, GitHub, LinkedIn and X as a quiet row of the WordPress core social icons in the "logos only" style (as on deansas.org): solid one-colour 30px glyphs, no border, no background, no box, each a 44px target in `--muted` that turns `--ink` on hover and focus and becomes the site's tactile button: a square with a 1.5px ink edge on `--raised` lifts 3px over a hard 6px ink offset (2px on press). A 3px ink focus ring, a title tooltip and its name for screen readers. The row sits under the text at every width from 720px, left aligned with the heading, and the photo spans both rows, down to the icons' bottom; on phones it sits under everything, its first glyph lined up with the text. The band keeps the room of its tallest quote (measured by its script), so rotating them never moves the heading, the quote's first line, the icons or the band's height; the caption follows the quote 5px under it. Its CSS is sealed under `#elsewhere`, so no page style reaches in or out.
- **Accessibility:** canvases are `aria-hidden`; every scene's meaning is in the real text; 44px targets; visible focus; Escape closes menus; `prefers-reduced-motion` turns tweens into quick fades; no horizontal scroll at 360px.
- **Honesty:** simulated or illustrative numbers are labelled where they appear. Real data names its source in an "About the numbers" section. Money content says "not financial advice".

## Writing (regular posts)

Text-first pages in the same family: paper and ink tokens, Geist headings, the same nav, toggle and More stories band, but no canvas. A ~65ch Newsreader column (19px), Geist Mono for dates and numbers, blockquotes as pull quotes with an ink rule, pictures in the clipped-corner card frame, tables in Geist Mono. The yellow square is still only you: on a post it marks the post you are on in the nav menu, and a plain ink hairline across the top shows how far you have read. On the homepage, Writing is a typographic list (date, title, one-line dek, section, reading time) under the Stories cards, so a post never looks like a story. Glyphs tell the two apart everywhere: a 3x3 grid of bits for Stories, three lines of text for Writing. Source: `src/writing/`, `tools/writing.py`; how to add a post is in `docs/BUILDING.md`.

## Scrollytelling engine (every story)

A sticky full-viewport `<canvas>` sits behind `.step` sections. A step becomes active when its text card's top crosses 72% of the viewport height (at 900px and wider) or 86% (narrower), which sets `body[data-scene]`. `.step.tall` sections scrub: scroll position maps to a 0 to 1 progress. On phones the cards are sticky near the bottom (computed in `resize()`), and the graphic sits in the top 57% of the screen, below the 64px nav zone. Colours are read from CSS through a hidden `#probe` element, so the canvas follows the theme; on `themechange` the page re-reads the probe and repaints.

## Motion

Scene changes should feel continuous: elements that persist between scenes (the yellow dollar, the bars) move rather than cut, everything else fades over about 400ms while the next scene draws in. One cubic ease, a small overshoot for things that pop in, staggers for groups, count-ups for big figures on the canvas (never in body text). Hover: tooltip fades in and follows the pointer, the hovered mark stays bright while the rest dim, a crosshair on line charts. Homepage cards lift and tilt toward the pointer (max 6deg) over a hard offset block in the story's colour. Reduced motion shows final states instantly. Only redraw while something is animating.

## Homepage

"Hi there!" as the heading, then one linked line (data scientist at Automattic, co-creator of its experimentation platform, proud dad) and two short paragraphs in Aaron's words, ending "...you'll find me at the gym or slaying noobs in Dota 2." Beside the bio sits Aaron's own ink drawing of the islands turned into dots: currents that swirl into spirals (`--ink` on light paper, a quieter `--muted` on dark), rows of bubbles as rings of dots (`--impact-shade`), a few dotted clouds, the real island coasts placed where he drew them as a green stipple (`--money-shade`, even dots, contour rings), a tiny honu, and one yellow dot for you. The water parts around the cursor and closes again; the land stays put. To change it, edit or replace `tools/islands_art/source.png` and run `python3 tools/islands_art/bake.py src/home/index.tpl.html`. It is the intro's second column from 1100px and a full-width band under the bio below that (the bio runs full width there too); see `docs/BUILDING.md`. Then the Stories cards (generated from `data/stories.json`), and the Writing list. The shared Elsewhere band and the site footer end it, as they end every page (see below).

## Voice

Write as Aaron (see `docs/voice.md`, which is private and must not be deployed): warm and plain, "Hi there!" openers, "I" to introduce himself and then "my team and I" or "we" for work, past-tense verb headings, "measure the impact of their work", honest about limits, gentle nerdy humour, "Happy experimenting!" or "Happy compounding!" sign-offs, no em dashes, few exclamation marks.

## History

- `docs/design-language.md`: the first design language (tabulating card idea). Its yellow fields are superseded by blue, and its Archivo type by Geist; the components, canvas rules and motion still apply.
- `docs/palette-v2.md`: the blue palette for the work story, with contrast and colourblind checks.
- `docs/site-plan.md`: the homepage and site plan (it calls the work story "The Coin-Flip Machine", its old name).
- `docs/copy-v2.md`: voice-matched copy, plus optional additions waiting for Aaron's OK.
