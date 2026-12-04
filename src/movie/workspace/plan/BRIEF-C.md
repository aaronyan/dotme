# Brief C: page, copy, layout, accessibility, mobile, About the numbers, data

Round 1 build. You are Builder C on "Everything on a bagel v2". Workspace: `/home/claude/eeaao2/`.

## Read first, in this order

1. `plan/PLAN-V2.md`, section 0 (round 0 decisions) and the table in section 2. Section 0 wins over every other document. The copy in the table is a draft for you to finish.
2. Aaron's essay: `/home/claude/writing/posts/lessons-from-laundry-taxes-and-bagels.md`. It is the voice and the only source of quotes.
3. `plan/NARRATIVE.md` (feel per card), `plan/MOTION.md` sections 4 and 5 (spacing and quote steps), `plan/DATA.md` and `plan/data/*`, `plan/FUN-FACTS.md`.
4. `plan/REAL-WORLD.md` (landed) and its files in `plan/data/`: the real-world stats per theme, and `taxes-in-atus.json` for the plain meaning of the ATUS category behind the "admin" slot. PLAN decision 0.6 says which stats are used; the rest stay off the page.
5. `/home/claude/pkg/aaron-site/DESIGN-SYSTEM.md`, `docs/themes.md` and `docs/voice.md`; `/home/claude/assemble.py` (`story()` and the placeholders).
6. `plan/BRIEF-A.md` and `plan/BRIEF-B.md` for what each scene shows, so the text twins match. `plan/RUBRIC.md` is how the round is judged.

## What you own

| File | Notes |
|---|---|
| `src/page.html` | Document, CSS, steps, cards, quote steps, controls, text twins, About the numbers. |
| `src/data.js` | New. The one `DATA` global. |
| `build.py` | Add the `/*DATA*/` marker and the checks below. |
| `tools/` | New folder. `shoot.py`, `measure.py`, `kbd.py`, `ovf.py`, adapted from `/home/claude/eeaao/` and `/home/claude/eeaao/tools/`. |
| `index.tpl.html`, `test.html` | Build outputs; only you run the committed build at the end of the round. |
| `plan/NOTES-C.md` | New. Decisions, the number audit, measured spacing, open items. Short. |

Do not edit `src/engine.js`, `src/scenes-a.js` or `src/scenes-b.js`. Canvas problems you see in screenshots go into NOTES-C under "For A" and "For B". Check `plan/NOTES-A.md` and `plan/NOTES-B.md` for "Requests for C" twice during the round. Do not edit the shared site files (`/home/claude/site/`, `assemble.py`, the nav template); write what the site build needs under "Site hand-off" in NOTES-C.

## Order of work

1. **First hour: unblock A and B.** Ship `src/data.js`, the `build.py` marker, and the page skeleton (every step, sub-step, quote step and control id below, with draft copy). Say so at the top of NOTES-C.
2. Then copy, spacing, text twins, a11y, About the numbers, tools, audit.
3. Fill `DATA.real`, the admin label and note, the social note, the stat sentences and the sources from REAL-WORLD.md and its data files (they are ready now, so do this with step 1).

## Contracts (A and B code against these; do not change them without telling both)

### `DATA` (in `src/data.js`, plain `const DATA = {...}`, inlined before the engine)

```
genres:    [{label, sources}]            11 rows from plan/data/genres.csv, sources = 1..4, plus sourceNames per row
tasks:     ['Taxes', "Dad's breakfast", "A customer's laundry", 'The party', 'Joy', 'Waymond']
attention: {screen: [[period, seconds] x3], wanderPct: 46.9, screenSource, wanderSource}   from plan/data/attention.json
frames:    [{name, short, label, r, note}] x4   v1's ratios: Memories 4:3, Everyday life 1.85:1, Hot dog fingers 2:1, Big action 2.39:1
rocks:     {captions: []}                 leave empty unless a caption is your own words, not film text
day:       {slots: 144, rows: [{key, label, minutes, slots, group}], order: [keys], laundryKey, adminKey, adminLabel, adminNote, socialKey, socialNote, source}
oscars:    [{cat, short, who, won}] x11   from plan/data/oscars-2023.csv
real:      {meditation: {then: {pct, year}, now: {pct, year}, label, source, url} | null,
            loneliness: {pct, label, source, year, url} | null,
            kindness:   {then: {pct, year}, now: {pct, year}, label, source, url} | null}
```

- `day.rows[].slots` sum to exactly 144 by largest remainder on minutes over 10 (sleep 54, work 20, TV 16, laundry 1, household management 1). `order` groups slots by activity, starting with sleep; ATUS has no time of day, so this is a grouping, not a schedule.
- `real` values, each from its file, never from memory: meditation 7.5% (2002) and 17.3% (2022) from `meditation-nhis.csv` series B only (never series A, never both); loneliness 20%, the latest wave in `gallup-loneliness-us.csv` (August 2024; check the file); kindness 41% (2006) and 56% (2024), stored as `{then: {pct, year}, now: {pct, year}, label, source, url}`, from `gallup-helped-stranger-2006-2024.csv`. Scenes treat a null entry as "leave the layer out".
- `day.socialNote`: socializing was about 47 minutes a day in 2003 and about 35 in 2025 (`atus-socializing-2003-2025.csv`, same survey as the ring).
- Each array carries a short comment with its source file. No money, no box office, no runtime, no cut length in the file.

### DOM

- Steps: `<section class="step" data-scene="NAME" data-sub="N">`; scrub steps add `tall`; quote steps are `<section class="step quote" data-scene="NAME" data-sub="1">` with one `<blockquote class="q">`.
- Scene order and names: `hero`, `all` (sub 0, sub 1), part opener, `tabs`, part opener, `jump` (tall) and its quote, `rocks` and its quote, `find` (tall) and its quote, part opener, `cycle` (tall) and its quote, `bagel` (tall), `kind` (tall) and its quote, `oscars`, `letgo` and its quote, `here` and its quote, `end`.
- Controls (real `<button type="button" class="btn">`, 44px, each with a polite live region):

| id | Label | Live region | Scene |
|---|---|---|---|
| `#tabs-tasks button[data-task="0..5"]` | the six task names | `#tabs-out` | `tabs` |
| `#jump-btn` | Jump to another universe | `#jump-out` | `jump` |
| `#rocks-btn` | Add googly eyes | `#rocks-out` | `rocks` |
| `#flip-btn` (`aria-pressed`) | Flip it | `#flip-out` | `bagel` |
| `#letgo-btn` (`aria-pressed`) | Hold on / Let go | `#letgo-out` | `letgo` |
| `#hold-btn` (`aria-pressed`) | Hold to stay here | `#hold-out` | `here` |

- Body flags the scenes set and you style: `body[data-lost="1"]` (card text to 45% for 300ms and the sticker eye whips sideways) and `body[data-hold="1"]` (the `here` card fades out; it must stay in the accessibility tree and `#hold-btn` must stay focusable).
- Keep what `build.py` and `assemble.py` rely on: `<html lang="en"`, `<meta charset="utf-8">`, exactly one `<body>`, a `<footer`, the markers `/*DATA*/ /*ENGINE*/ /*SCENES_A*/ /*SCENES_B*/`, and the placeholders `{HOME}`, `{MOVIE}`, `{W_lessons-from-laundry-taxes-and-bagels}`.

## Copy

Voice: Aaron's. Warm, plain, first person, light humor. Short sentences. He says "so" a lot. Sentence case headings.

- Start from the table in PLAN-V2 section 2. Budget: 40 words per card on phones, 55 on desktop, one idea per card. If a card needs more, cut, do not shrink the type.
- **Card 2, "My favorite way to read it".** One plain sentence about his practice: "I've practiced Vipassana meditation for years, which is mostly noticing where my attention went." Then the stat in one sentence (working text: "I'm not alone: about 1 in 6 US adults meditated in 2022, up from 1 in 13 twenty years earlier."), then "That yellow dot is yours." Banned on the whole page: journey, energy, awaken, enlighten, soul, healing, sacred, universe as a spiritual word, "presence" as a noun, "mindful" as praise.
- **Quotes.** Seven, from the essay only, each under 15 words, each on its own quote step, at most one per beat, never in a card with body copy. Exact text:
  1. `jump`: "He needs to know how good my life could have been." Evelyn
  2. `rocks`: "We're all small and stupid." Evelyn
  3. `find`: "I was just looking for someone who could see what I see." Jobu Tupaki
  4. `cycle`: "I would have really liked just doing laundry and taxes with you." Waymond
  5. `kind`: "When I choose to see the good side of things, I'm not being naive." Waymond
  6. `letgo`: "Just stop. Just let me go." Joy
  7. `here`: "I just want to be here with you." Evelyn
  Credit line under each: speaker, then "Everything Everywhere All at Once (2022)". Quote style per MOTION section 5: no box, no shadow, Newsreader italic 500, 24px phone and 32px desktop, max 22ch and 30ch.
- **The admin slot.** Never "paperwork". The card says: "Laundry gets one. Bills, mail and the rest of household admin, taxes included, get one." Set `day.adminLabel` to "Bills and household admin" and `day.adminNote` to the researcher's plain answer, shortened (working text: "The survey logs doing your own taxes here, with paying bills and budgeting. It can't split taxes out. The money part is about 2 minutes a day.").
- **Real-world stats** go where PLAN decision 0.6 lists them and nowhere else: one sentence each, the number once, "about" where rounded, no stacked statistics. `find`: "On any given day, about one in five US adults feels lonely." `kind`: "56% of people worldwide helped a stranger last month, up from 41% in 2006." Say "worldwide" for the Gallup kindness figure and "US adults" for the others; never blur the two.
- **Dropped for good:** film minutes, part lengths, cut length, budget, grosses, cinema counts, the overall awards tally, and the word "illustrative" in any card. No hedging lines in cards; caveats live in About the numbers.
- Exclamation marks: "Hi there!", "Thanks for reading!" and "Happy laundry and taxes!" only. No em or en dashes anywhere (the build fails on them). American spelling.
- Ending: the four closing lines from the essay, the link to the essay with `{W_lessons-from-laundry-taxes-and-bagels}`, and "Happy laundry and taxes!" set large as the last line.
- Hero dek: "Why my favorite movie is really about attention." Update the `<title>` and meta description to match, with no numbers that were dropped.

## Layout and spacing (MOTION section 4, in full)

A owns the JS placement; you own the CSS and the measuring. Agree on one set of numbers:

| Rule | Phone (under 600) | Desktop (900 and up) |
|---|---|---|
| Space under card | `max(32px, 5svh)` plus safe-area inset | `max(56px, 7svh)` |
| Gutter, graphic to card | 28px | 40px |
| Card max height | 34svh | 30svh |
| Card width and padding | 100% minus 2 x 16px; 16px 18px | 34rem; 22px 26px |
| Step height | 150svh | 140svh |
| Tall (scrub) step | 300svh | 280svh |
| Quote step | 100svh | 100svh |
| Last step bottom padding | 60svh | 50svh |

- Every step has at least 35svh of scroll with no card on screen.
- **Reserved zone.** The bottom right 64 by 64 CSS px of the viewport, plus the safe-area inset, belongs to the site-wide scroll arrow other agents are adding. No card text, button or link may sit in it at any test size. Buttons are left aligned. Where a full-width phone card would reach into the zone, add right padding to its last line. Do not build the arrow or the card peek yourself; keep v1's hero peek CSS only if it does not fight the new spacing, and note what you did under "Site hand-off".
- Field scenes are `hero`, `all`, `bagel`, `letgo`, `here`, `end`. The shared nav only knows some of these, so set the nav colours from the page's own CSS for the others (`body:is([data-scene=all],[data-scene=letgo]) .sn{--sn-f:...;--sn-b:...}` with tokens) and list them in the hand-off.
- Themes: tokens only, per-mode literals from `themes.css`, page aliases as `--x:var(--role)`. Never `light-dark()`. No colour hex in page CSS except the documented fixed values (white eye, `#15171a` pupil and bagel). New canvas colours get a `#probe` entry; tell A and B the key.
- Type: Geist for headings, labels and UI, Geist Mono for small numbers, Newsreader for body and quotes. Nothing under 13px. Four sizes.
- No horizontal scroll at 360px.

## Accessibility

- Canvas stays `aria-hidden`. Every step carries its meaning in real text: each card ends with a visually hidden "The picture: ..." paragraph that matches what A and B built, including the stat and its source.
- `cycle` gets a visually hidden table of the day (activity, minutes, slots), generated from `DATA.day` at build or load, wrapped in a `div.sr` so it cannot cause overflow. `oscars` gets a hidden list of the eleven.
- Headings: h1 title, h2 part openers (with "Part 1:" in hidden text), h3 card headings. Quote steps use `blockquote` with a `cite` or `footer`.
- Every control: 44px target, visible 3px focus ring that works on paper and on the field, Enter and Space, `aria-pressed` where it toggles, a polite live region. Tab order follows reading order. No keyboard traps, no scroll traps.
- Wording swaps: `.v-full` and `.v-calm` for reduced motion, `.v-ptr` and `.v-tch` for touch (v1 pattern). Under reduced motion the `here` heading becomes "Tap to stay. That's it."
- Reduced motion: no CSS transitions or animations; scenes show final states (A and B); the page reads top to bottom as a complete essay with the canvas ignored.
- Contrast: body text 4.5:1 or better in both themes on cards, on paper and on the field; record the pairs in NOTES-C.

## About the numbers

Rewrite from scratch; nothing from v1's box office or runtime text survives. Plain, short, in Aaron's voice. Cover:

- Each real-world stat: what it is, who measured it, the year, a link. For meditation, say the survey runs every five years and that an older CDC count used a different definition, without quoting it. For loneliness, give the exact question (lonely "a lot of the day yesterday"). For kindness, say it is a global poll. The IRS estimate of 12 hours for an average Form 1040 may appear here as context for the tax slot, with no dollar figure. One study per chart on the page; say so where two studies sit near each other (47 seconds and 46.9%).
- The day ring: ATUS 2025 annual averages, people 15 and older; rounded to ten-minute slots by largest remainder; slots are grouped by activity, not by time of day; what "household management" covers and that taxes are a small part of it.
- The frames: sources for each ratio; 1.85:1 as everyday life is an inference from the disc spec.
- Genres: four sources, which ones, and that three sites could not be read.
- Oscars: source.
- Quotes: from the film as Aaron remembers them and wrote them in his essay; some are shortened.
- Widely reported facts used in copy (silent rocks, the working title) named as such.
- What is play, not data: the six tasks pulling, your own hold timer, the tether. One sentence, without the word "illustrative" as a label.
- "Not affiliated with A24 or the filmmakers. No images from the film are used; everything is drawn with dots."

## `build.py` and tools

- Add `/*DATA*/` (inlined first). Keep the dash check. Add failing checks for: `light-dark(` anywhere; the words "illustrative" or "paperwork" inside `.steps`; a `$` followed by a digit inside `.steps`; any quote step whose text is over 14 words; a missing control id from the table above; a `{` placeholder other than the allowed ones.
- `tools/shoot.py <scene[:p]>... <WxH,...> <light|dark> [reduce]` writes `shots/r1/<who>/`. `tools/measure.py` prints, per card and size: card height, space under it, gutter, stage height, words, and whether anything interactive intersects the reserved zone; it exits non-zero on a miss. `tools/kbd.py` walks the Tab order and presses each control. `tools/ovf.py` checks horizontal overflow.

## Acceptance criteria

1. `python3 build.py` passes with the new checks. `test.html` loads with no console errors at any size, theme or motion setting.
2. `data.js` matches the contract; every number in it traces to a file in `plan/data/` or to REAL-WORLD.md, and the audit table in NOTES-C shows value, where it appears on the page, and source.
3. `tools/measure.py` passes at 1440x900, 390x844 and 360x640: spacing numbers within 2px, cards within max height and word budget, 35svh of solo time per step, reserved zone clear.
4. Copy: sounds like the essay read aloud; card 2 has one sentence about meditation and no banned word; seven quotes exactly as listed; no dropped topic has crept back.
5. Reading the page with the canvas hidden (text twins on) tells the whole story, in order, including each stat and its source.
6. Keyboard: every control reachable and working; focus always visible; `tools/kbd.py` passes. Screen reader pass: headings in order, live regions announce once, the canvas is silent.
7. Light and dark: correct tokens, no `light-dark()`, toggle works mid-page; contrast pairs recorded.
8. Phones: no horizontal scroll, nothing under 13px, 44px targets, safe-area respected, cards never cover the graphic.
9. About the numbers covers every item above with working links.
10. `index.tpl.html` drops into `assemble.py`'s `story()` unchanged (run the same replacements locally on a copy to prove it; do not edit `assemble.py`).

## Test steps

Save to `shots/r1/c/`.

1. Build. Run `tools/measure.py` and `tools/ovf.py` at the three sizes in light and dark.
2. Capture every card and quote step at rest at 1440x900, 390x844 and 360x640, light and dark: the card, the space under it and the bottom right corner must be in frame.
3. Reduced motion at 390x844 light and 1440x900 dark: full page pass; check the wording swaps.
4. `tools/kbd.py` at 1440x900 and 390x844: Tab order, Enter and Space on every control, live region text.
5. Canvas off (`#cv{display:none}` and `.sr` made visible in a test stylesheet): read the page top to bottom; capture one long screenshot.
6. Theme toggle at the top, in `cycle`, and at the end.
7. Simulate the site build on a copy: `story()` replacements, nav injected, placeholders filled; no assertion fails; the nav reads on every field scene.
8. Grep the built page for: "illustrative", "paperwork", "minutes long", "$", "cinemas", "light-dark", em and en dashes.
9. Number audit: every figure in copy, tooltips' text twins and About the numbers against `data.js` and its sources.

## Definition of done for round 1

- `data.js`, the skeleton and `build.py` shipped early enough that A and B never waited on you.
- All copy final-draft quality for all cards, quote steps, controls, live messages, text twins and About the numbers.
- All ten acceptance criteria pass; screenshots in `shots/r1/c/`; the final `python3 build.py` run of the round is yours, after A and B report done.
- `plan/NOTES-C.md` has: the number audit table, measured spacing per size, contrast pairs, the site hand-off list (field scenes, nav colours, reserved zone, placeholders), canvas issues for A and B, and open questions for the Director.
- Allowed to slip to round 2, only if written down: the hidden-table generation at build time (inline at load is fine), `tools/kbd.py` automation (a manual pass with notes is fine).
