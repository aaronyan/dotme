# Brief B: the second half of the scenes, and the interactions

Round 1 build. You are Builder B on "Everything on a bagel v2". Workspace: `/home/claude/eeaao2/`.

## Read first, in this order

1. `plan/PLAN-V2.md`, section 0 (round 0 decisions) and the table in section 2. Section 0 wins over every other document.
2. `plan/MOTION.md` sections 1 to 3, 6.5 to 6.10 and 7. Where MOTION 6.6 offers options A and B, ignore both: the ring is the ATUS day (PLAN decision 1.2 and 0.5).
3. `src/scenes-b.js` (v1, yours to change) and the header comment of `src/engine.js`.
4. `plan/BRIEF-A.md`, "Part 1: engine" (the hooks you get: `SUB`, `PSUB`, `SUBEL`, `spring`, the `eye` option on `put`, `drag`, `CTL`), and `plan/BRIEF-C.md`, "Contracts" (the `DATA` shape and DOM ids).
5. `plan/REAL-WORLD.md` (landed), items 1 and 4 and the laundry and taxes section. Scenes must still work when a `DATA.real` entry is null.
6. `/home/claude/pkg/aaron-site/DESIGN-SYSTEM.md` and `docs/themes.md`. `plan/RUBRIC.md` is how the round is judged.

## What you own

| File | Notes |
|---|---|
| `src/scenes-b.js` | All of it. |
| `plan/NOTES-B.md` | New. Your decisions, deviations, measured numbers, open items. Short. |

Do not edit `src/engine.js`, `src/scenes-a.js`, `src/page.html`, `src/data.js`, `build.py` or `tools/`. Requests go at the top of `plan/NOTES-B.md` under "Requests for A" or "Requests for C". If an engine hook has not landed when you need it, write a small local shim behind a feature check (`typeof spring === 'function'`), note it, and delete it before the round ends.

## Scenes

Remove `slowburn`, `awards` (including the 343 of 684 sunflower), the bullet bar, the cinema strip, every dollar formatter and the box office constants. Keep and reuse `bendPos`, `bpath`, `eyeDot`, `eyeUnder`, `eyeGlint`, `PUP`, `HOLD` and the hold button wiring.

The second dot ("the other": `bit` fill with an ink ring) first appears in `find` and is on screen in every scene after it. Yellow is only ever the reader.

### `find`: "All the power in the multiverse, and she wants a friend" (paper, scrub)
- Data: `DATA.real.loneliness` (`{pct: 20, label, source, year: 2024}`): US adults who felt lonely a lot of the day before, Gallup, August 2024. One in five, so 40 of the 200 dots. Do not chart the other waves.
- Opening state (the hand-off from A's `rocks` quote step): 200 dots as noise across `ST`, ids 200 to 399; you at the left edge, the other at the right.
- Scrub: the noise amplitude falls and the crowd dithers down to 25%. As it quiets, `pct` of the 200 turn hollow (round to whole dots; one dot is 0.5% of US adults), spread evenly through the crowd, not clumped. You and the other curve toward each other and settle into a slow orbit as a pair.
- If the stat is null: no hollow dots, everything else the same.
- Interaction: move the pointer (or drag a finger) and the other dot turns to look where you look; crowd dots inside the pair's shared radius light up. Hover or tap any crowd dot: "One dot is 0.5% of US adults. Hollow dots: the 20% who felt lonely for a lot of yesterday. Gallup, August 2024." in plain words.
- Sub 1 is the quote step ("I was just looking for someone who could see what I see."): the pair holds, the crowd stays dim.
- Reduced motion: the pair together, the crowd dimmed, the hollow share shown.
- Exit: the pair walks into the start of the day strip.

### `cycle`: "It keeps coming back, like laundry" (paper, scrub then live). The centerpiece.
- Data: `DATA.day` (`{slots: 144, rows: [{key, label, minutes, slots, group}], order}`), from the ATUS 2025 table. Sleep 54 slots, work 20, TV 16, laundry 1, household management 1.
- Generalise `chartFrame` to N slots with no money furniture: no y-axis in dollars, no bullet bar, no no-data band (the day is complete).
- Scrub: the 144 dots (ids 0 to 143) roll out as a day strip, every slot coloured by the group that owns it. Then the strip bends into a ring (`bendPos`), a porthole circle closes over it, and it turns like a drum. After the bend, scroll velocity spins the drum and the dots tumble (closed-form, no per-dot physics).
- Two slots glow: laundry, and household management. Labels, plain and honest: "Laundry" and `DATA.day.adminLabel` (C sets it; working text "Bills and household admin"). The word "paperwork" must not appear, and the admin slot is never labelled "taxes".
- Colour: group colours from the purple ordinal tokens (`p1`, `p2`, `p3`, `quiet`, `open`) plus `ink` for the two glowing slots' ring. At most five fills; fold small groups into "everything else" for colour but keep their own tooltip. Load the `dataviz` skill before choosing, and check both themes.
- Direct labels on desktop for the big groups (sleep, work, TV) and the two glowing slots; on phones label only the two glowing slots and leave the rest to tooltips.
- Hover or tap a slot: the activity and its minutes in an average day ("Laundry: about 10 minutes"). For the admin slot add the plain explanation from `DATA.day.adminNote` (doing your own taxes is logged here with bills and budgeting, the survey cannot split taxes out, and the money part is about 2 minutes). For the socializing slots add `DATA.day.socialNote` (same survey: about 47 minutes a day in 2003, about 35 in 2025). No second chart for that in round 1.
- Sub 1 is the quote step ("I would have really liked just doing laundry and taxes with you."): the drum keeps turning slowly.
- Reduced motion: the closed ring, two slots lit, no spin. C provides the full table as a text twin.
- Exit: the drum becomes the bagel (the v1 match cut).

### `bagel`: "Flip the colors, flip the meaning" (field, scrub). Keep v1.
- The scrub from bagel to googly eye stays exactly as it felt in v1; Aaron asked to keep it.
- Add: tap or click the bagel to flip at once, on a spring. C provides `#flip-btn` ("Flip it") as the keyboard and reduced-motion twin with `aria-pressed`; announce the state in `#flip-out` ("Bagel." / "Googly eye.").
- Bagel and eye stay literal `#15171a` and white in both themes, with the `bit` rim.
- Hover or tap: one line on what each shape stands for in the film.

### `kind`: "He fights with kindness" (paper, scrub)
- Eleven ink dots charge the yellow dot in hard straight lines. As each comes within reach it gains a googly eye (the `eye` option on `put`), turns `bit`, and its path bends into a soft orbit. The other dot stays beside you throughout.
- Hover or tap a softened dot: its eye looks at you and it gives a small spring wobble. No tooltip numbers here; this beat is not a chart.
- Sub 1 is the quote step ("When I choose to see the good side of things, I'm not being naive."): all eleven in orbit.
- Reduced motion: eleven eyed dots in orbit.

### `oscars`: "Seven Oscars, one for kindness" (paper). Its own scene and card.
- Data: `DATA.oscars` (11 rows: `{cat, who, won}`).
- The eleven dots leave the orbit and line up in category order: seven filled, four hollow. Best Supporting Actor keeps its googly eye. A two-item legend with counts ("Won 7", "Nominated 4"). On phones the row wraps 6 and 5.
- Direct labels on desktop (short category names); tooltips everywhere. Hover or tap: category, nominee, won or nominated. Stephanie Hsu's tooltip notes Jamie Lee Curtis won that category.
- No overall awards tally, no percentages.
- Reduced motion: the final row.

### `letgo`: "The hardest move is letting go" (field, live)
- A bagel at centre with a slow pull. The other dot drifts toward it. The yellow dot follows the pointer, for the first time on the page.
- Interaction through the engine's `drag` hook: grab the other dot and a tether appears. The harder you pull, the more it strains and shakes; held, it goes nowhere. On release it falls toward the hole for a tense 0.8 s, circles once, then comes out by itself and settles beside you.
- Touch: tap the other dot to grab, tap again to release. Keyboard and reduced motion: `#letgo-btn` toggles "Hold on" and "Let go" with `aria-pressed`; announce in `#letgo-out` ("Holding on." / "You let go. She came back by herself.").
- If the reader never touches anything, scroll plays the same story once.
- Scrolling is never trapped. A vertical swipe that starts on the canvas scrolls unless it began on the other dot.
- Sub 1 is the quote step ("Just stop. Just let me go."): the two dots side by side, still.
- Reduced motion: the two states on the button, no shake.

### `here`: "Hold still. That's it." (field, live). Improve v1; keep its feel.
- The six tasks from `tabs` swirl back around you and the other (reuse A's `PULL`; only the six tasks, nothing else from earlier scenes).
- Hold (press on the canvas or `#hold-btn`, v1 wiring): the swirl slows to a stop over 1.2 s and dithers down to `rule`. Add `document.body.dataset.hold = '1'` while held (C fades the card). At 3 s the 144-dot ring closes round the two dots. The timer shows "here for 4.2 s" and has the same 47 s tick as `tabs`.
- Release: the world resumes gently. No failure state. Write "You stayed 4.2 s." into `#hold-out`. Remove the v1 "Illustrative" line from anything you draw.
- Sub 1 is the quote step ("I just want to be here with you."): two dots inside the closed ring.
- Reduced motion: the v1 toggle ("Stay here" / "Let go").

### `end`: "Tomorrow isn't promised" (field)
- The eye blinks once, then the 144 dots return to the hero drum and keep turning. The two dots stay together at the centre.
- Reduced motion: static drum, two dots.

## Acceptance criteria

1. `python3 build.py` passes; no console errors or warnings from your code at any size, theme or motion setting.
2. The centerpiece reads as one continuous move: pair walks in, strip rolls out, bends, drum turns, becomes the bagel, flips. No cut, no flash, scrolling up reverses it.
3. Every mark in `find`, `cycle` and `oscars` is real data from `DATA`, one study per chart, and its tooltip says what it is, the value and the source in plain words. With `DATA.real.loneliness` null, `find` still works.
4. Hover and tap work on every scene; tooltips stay on screen at 360 wide; nothing interactive sits in the reserved zone (`CTL`).
5. `bagel`, `letgo` and `here` each work by mouse, by touch and by keyboard through C's buttons, with `aria-pressed` and a live message. Scroll is never blocked on touch.
6. Reduced motion shows final states at once and turns the three interactions into toggles.
7. All ink stays inside `ST` at 1440x900, 390x844 and 360x640 (check with `?debug=stage`); canvas text never under 13px; labels never collide.
8. Light and dark both read: the ring's groups are distinguishable in both, the two glowing slots stand out without relying on colour alone (ring plus label), hollow against filled is clear in `find` and `oscars`.
9. No "paperwork", no "illustrative", no dollar figure, no cinema count, no film-minute count anywhere in your file.
10. Only abstract geometry. Nothing that reads as a film still, a face or a likeness.
11. Frame time: median 16.7ms, worst under 25ms, in `find`, `cycle` (while spinning) and `here` at 390x844 and 1440x900.

## Test steps

Use C's `tools/shoot.py` once it lands (the v1 copies at `/home/claude/eeaao/shoot.py` and `probe_b.py` work on `test.html` meanwhile). Save to `shots/r1/b/`.

1. Build, then open `test.html` at 1440x900, 390x844 and 360x640, each in light and dark: 6 passes. Capture every step of yours at rest, plus `find` at p = 0.2, 0.6, 1; `cycle` at p = 0.1, 0.35, 0.6, 0.85; `bagel` at p = 0.1, 0.5, 0.9; `kind` at p = 0.3 and 0.8; `letgo` held and just released; `here` free, held 1 s and held 4 s.
2. Hover captures: one crowd dot in `find`, the laundry slot, the admin slot and a sleep slot in `cycle`, Quan and Hsu in `oscars`, at 1440x900 and 360x640.
3. Reduced motion at 390x844 light and 1440x900 dark: every step, and each toggle pressed once.
4. `?debug=stage` at all three sizes, one capture per step.
5. Scroll from `find` to `bagel` and back, slowly and fast: the chain never breaks.
6. Keyboard only: `#flip-btn`, `#letgo-btn` and `#hold-btn` with Enter and Space (hold is keydown to keyup; blur releases).
7. Touch emulation at 390x844: vertical swipes on the canvas scroll in every scene; the tap-to-grab path in `letgo` works; a long press in `here` holds and a scroll cancels it.
8. Toggle the theme in the middle of `cycle` and `bagel`: the canvas repaints at once.
9. Null data: set `DATA.real = {}` in the console build and reload; no errors, no empty labels.
10. Record frame times for `find`, `cycle`, `here` at two sizes in NOTES-B.

## Definition of done for round 1

- `find`, `cycle`, `bagel`, `kind`, `oscars`, `letgo`, `here` and `end` are complete, at all three sizes, both themes and reduced motion.
- All eleven acceptance criteria pass and the screenshots are in `shots/r1/b/`.
- No shims left for engine hooks.
- `plan/NOTES-B.md` lists what you built, anything you cut and why, the group colours you chose with their contrast check, frame times, and open questions for the Director.
- Allowed to slip to round 2, in this order and only if written down: dots tumbling inside the drum (a clean spin is enough), the "see what I see" lighting of crowd dots, the drag in `letgo` (tap and the button must work), the scroll-plays-it fallback in `letgo`.
- Not in round 1: quote-mark dots, device tilt.
