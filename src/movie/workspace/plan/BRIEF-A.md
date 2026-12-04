# Brief A: engine and the first half of the scenes

Round 1 build. You are Builder A on "Everything on a bagel v2". Workspace: `/home/claude/eeaao2/`.

## Read first, in this order

1. `plan/PLAN-V2.md`, section 0 (round 0 decisions) and the table in section 2. Section 0 wins over every other document.
2. `plan/MOTION.md` sections 1 to 4, 6.1 to 6.4 and 7.
3. `src/engine.js` header comment and `src/scenes-a.js` (v1, yours to change).
4. `plan/BRIEF-C.md`, "Contracts" (the `DATA` shape and the DOM ids you can rely on).
5. `plan/REAL-WORLD.md` (landed). You use one stat from it, meditation, through `DATA.real.meditation`. Scenes must still work when a `DATA.real` entry is null.
6. `/home/claude/pkg/aaron-site/DESIGN-SYSTEM.md` and `docs/themes.md`. `plan/RUBRIC.md` is how the round is judged.

## What you own

| File | Notes |
|---|---|
| `src/engine.js` | All of it. |
| `src/scenes-a.js` | All of it. |
| `plan/NOTES-A.md` | New. Your decisions, deviations, measured numbers, open items. Short. |

Do not edit `src/scenes-b.js`, `src/page.html`, `src/data.js`, `build.py` or `tools/`. If you need markup, an id or a data field, write the request at the top of `plan/NOTES-A.md` under "Requests for C" and code against the contract in BRIEF-C meanwhile. If B needs an engine hook that is not listed here, B asks in `plan/NOTES-B.md` under "Requests for A"; check it twice during the round.

## Part 1: engine (do this first, B depends on it)

Keep the core: the pool of 720 dots with stable ids, tweening from a snapshot, polar travel, `registerScene`, `hit`, `tap`, `dither`, `txt`, the `#probe` palette, `PARTS`, the theme repaint. Update the header comment as you go: it is the API document B reads.

1. **Data moves out.** Delete the `DATA` block from `engine.js`. `DATA` is now a global defined by `src/data.js` (C), inlined before the engine. Delete `usd`, `usdM` and anything else that only money used. Update the pool id note: ids 0 to 143 are the ten-minute slots of the day; the rest are free.
2. **Layout numbers (MOTION section 4).** Rewrite `placeCards` and `stage`:
   - Space under a card: `max(32px, 5svh)` plus the safe-area inset under 600px wide; `max(56px, 7svh)` at 900px and wider. v1 had 16px.
   - Gutter between graphic and card: 28px phone, 40px desktop. `ST` ends above the gutter. Nothing a scene draws may fall outside `ST`, labels included.
   - Stage minimum height: 300px at 360x640, 430px at 390x844, 470px at 1440x900. If a card would squeeze the stage under its minimum, the card yields (C caps card height in CSS at 34svh phone, 30svh desktop; you clamp `top`).
   - Quote steps (`.step.quote`) have no card box. Treat the `blockquote` as the card for placement, same space under it.
   - Reserved zone: the bottom right 64 by 64 px of the viewport (plus safe-area inset) belongs to a site-wide scroll arrow. Expose it as `CTL = {x, y, w, h}` and make `hit` and `tap` ignore pointers inside it.
3. **Sub-steps.** Consecutive `.step` elements with the same `data-scene` are one scene visit: no `leave`, no `enter`, no snapshot reset when moving between them. Read `data-sub` (default 0). Expose globals `SUB` (current), `PSUB` (previous) and `SUBEL` (ms since the sub changed; 1e9 under reduced motion) and pass `sub` as the fifth argument of `layout`, `under`, `draw`, `over` and `tick`. A scene that ignores `sub` must look the same on all its steps. `p` is the scrub progress of the current step when it is `.tall`, else 0.
4. **`spring(s, target, k, c)`**: a damped spring on a small state object `{x, v}`, driven by `DT`, sets `MOV` while moving, snaps under reduced motion. Document the defaults that give the "googly" overshoot (roughly k 170, c 12) so A and B scenes feel the same.
5. **Googly eye on any dot.** `put(i, x, y, r, c, {eye: 0..1, look: [dx, dy]})`: draws a white disc with an ink pupil over the dot, scaled by `eye` (0 is no eye, values over 1 allowed for the pop). Literal white and `#15171a` in both themes, with an ink edge on paper. The pupil offset comes from `look` (unit vector, optional). Tweened like any other dot property.
6. **Drag hook.** `drag(st, phase, x, y)` on a scene, phase `'start' | 'move' | 'end'`. `start` returns true to capture. On touch, capture only begins if `start` returned true on pointerdown, and only then do you call `setPointerCapture` and stop the scroll; otherwise the page scrolls as normal. Never trap scroll: a vertical move of more than 12px before capture cancels. Mouse drags never block the wheel.
7. **Canvas crop.** `crop(rect | null, k)` clips everything the scenes draw to `rect` and paints the bars outside it in paper (or field), with `k` 0 to 1 for the 120ms Bayer dither wipe. Only `jump` uses it in round 1.
8. **Text measuring guard.** Add `fits(x, y, w, h)` returning whether a box is inside `ST`; in a debug mode (`?debug=stage`) draw the `ST` outline and `CTL` so screenshots prove nothing leaks under a card.
9. Keep `themechange` and the `data-theme` observer working. Colours only from `C` and `RGB`, apart from the documented literals (bagel and eye). Never `light-dark()`.
10. **Performance.** 16.7ms median at 390x844 in every scene of yours; DPR capped at 2; redraw only while something moves (`live` scenes excepted).

Publish the engine API (items 2 to 8) in the header comment before you start the scenes, and say so at the top of `plan/NOTES-A.md`, so B can pick it up.

## Part 2: scenes

Remove `minutes` and `cut` and everything only they used. Keep `PULL` shared with B (B's `here` reuses it): its public surface (`geo`, `tick`, `draw`, `hit`, `longest`) must stay or the change must be written in NOTES-A.

### `hero` (step 0)
The v1 drum, now 144 dots (ids 0 to 143). Not labelled as anything. Hover or tap still works on the yellow dot ("You. More exactly, your attention."). Field scene.

### `all`, sub 0: "This movie does it all" (field)
- Data: `DATA.genres`, 11 labels with `sources` 1 to 4.
- The hero ring loosens into genre chips (Geist pills, each with its own cluster of dots; dot count proportional to `sources`, 100 dots in total). The chips drift like a gas, collide and fuse into one 100-dot ring, each genre an arc. On desktop the labels become ticks on the rim; on phones show six chips and put the rest in tooltips.
- Interaction: tap or click a chip and it bounces (spring). Hover or tap an arc of the finished ring: the genre and which of the four sources use it.
- Reduced motion: the finished ring with labelled arcs.

### `all`, sub 1: "My favorite way to read it" (field)
- Data: `DATA.real.meditation` (`{then: {pct: 7.5, year: 2002}, now: {pct: 17.3, year: 2022}, label, source}`): US adults who meditated in the past 12 months, NIH analysis of the National Health Interview Survey. Only these two points exist in this series; draw two states, not a trend line, and never bring in the CDC figures.
- Genre colour drains out of the ring to the quiet colour. Then the share of dots equal to `then.pct` lights in `bit` (8 dots), and the lit arc grows to `now.pct` (17 dots; round to whole dots and say "about 1 in 13" and "about 1 in 6" in the tooltip, with the exact percentages). A small Mono label names the two years. Then the yellow dot drops into the hole on a spring. That landing is the moment the reader learns the dot is theirs; give it air.
- If the stat is null: skip the lit arc, keep the drain and the drop.
- Hover or tap the ring: both figures, the survey name and year.
- Reduced motion: ring at the newer figure, dot in place.

### `tabs`: "Evelyn has six tabs open" (paper, live)
- Data: `DATA.tasks` (six), `DATA.attention.screen` (`[[period, seconds] x3]`).
- On enter, a ring around the yellow dot shrinks through three sizes, radius proportional to seconds (150, 75, 47), each labelled in Mono as it lands ("2004: 150 s" and so on, using the periods in the data). Then the dot splits into six slivers (area conserved, radius r over root 6), one tethered to each task. Tasks sit on an ellipse with labels outside, clamped to `ST` (v1 phone fix).
- Interaction: hover or tap a task (canvas) or focus or press its button (C provides `#tabs-tasks button[data-task="0..5"]`): all six slivers snap into one full dot on that task, the others dim. The "longest on one thing" timer runs while you stay; draw it with a tick at 47 s labelled "average on one screen". Write the result into `#tabs-out` on release ("You stayed 6.2 s.").
- No "illustrative" label anywhere.
- Reduced motion: six slivers shown, no pulling; the buttons still gather the dot.

### `jump`: "Verse-jumping is daydreaming with a budget" (paper, scrub then live)
The signature scene of your half. Keep v1's `framesGeo`, `perim`, `hopTrail` and the button wiring.
- Data: `DATA.frames` (four: Memories 4:3, Everyday life 1.85:1, Hot dog fingers 2:1, Big action 2.39:1), `DATA.attention.wanderPct` (46.9).
- Hierarchy flipped from v1: the name in Geist 700 at 20 to 28px, the ratio beneath in Geist Mono 13px `muted`.
- Scrub (the step is `.tall`): the camera pushes into the frame you are in until that frame is the stage. At p = 0.3, 0.45, 0.6, 0.75 the page itself jumps: `crop()` re-cuts the canvas to the next ratio behind a 120ms dither wipe, the dots re-form (grid, sunflower, scanlines, scatter). On each jump set `document.body.dataset.lost = '1'` for 300ms (C styles the card text to 45% and whips the sticker eye). At p = 0.9 everything is back at 1.85:1 on paper. No typeface change.
- The strip: 100 small dots along the bottom of the stage (two rows of 50 on phones), 47 hollow. Hover or tap: "Minds were somewhere else in 46.9% of moments sampled. Killingsworth and Gilbert, 2010."
- Interaction: `#jump-btn` and tapping a frame jump (keep; announce in `#jump-out`). After 4 s idle the dot wanders off by itself.
- Phone: one full-width frame re-cropping in place with a four-pip row under it.
- Reduced motion: four static frames, the strip, no page shifts, the button moves the dot.
- Sub 1 is the quote step ("He needs to know how good my life could have been."): hold the end state, nothing new.

### `rocks`: "Nothing matters, and that's kind of funny" (paper, live)
- All dots drain down and pile into two rock silhouettes (lumpy rounded blobs made of dots) on a horizon line. Then nothing moves. Captions as Mono subtitles if C supplies them in `DATA.rocks.captions`; none otherwise.
- Gag: tap a rock and a googly eye pops on with a boing (spring); again for the second eye; a third tap makes it scoot a little toward the edge and settle. C provides `#rocks-btn` ("Add googly eyes") as the keyboard twin; wire it to the same sequence and announce in `#rocks-out`.
- The yellow dot sits small beside the rocks.
- Sub 1 is the quote step ("We're all small and stupid."): the camera pulls far back until the rocks are specks in a crowd of 200 dots. That crowd is B's `find` opening state (200 dots as noise across `ST`, ids 200 to 399, you at the left edge), so the hand-off is a match cut. Agree the exact layout with B through the NOTES files if it needs to differ.
- Reduced motion: rocks with both eyes on; the button toggles them.

## Acceptance criteria

1. `python3 build.py` passes (C owns it; if it is not ready, the v1 one works once `/*DATA*/` exists). No console errors or warnings from your code at any size, theme or motion setting.
2. Sub-steps: scrolling `all` sub 0 to sub 1 and back never re-enters the scene and never cuts; the same for each quote step.
3. Spacing holds at 1440x900, 390x844 and 360x640: the measured space under every card and the gutter match the numbers above within 2px; with `?debug=stage` no ink, label or tooltip anchor is outside `ST`; nothing interactive in `CTL`.
4. Every scene of yours has hover and tap with a tooltip that states what the mark is, the value and the source in plain words. Tooltips stay on screen at 360 wide.
5. Every interaction has a keyboard twin through C's buttons, and scroll is never blocked on touch.
6. Reduced motion shows the final state of each scene at once, with the interactions as toggles.
7. Light and dark both read: quiet dots visible in dark, yellow always edged on paper, eyes and rocks legible on both.
8. Canvas text is never under 13px; no "illustrative", no dollar figure, no film-minute count, no cut length anywhere in your files.
9. Only abstract geometry: dots, rings, frames, blobs, capsules. Nothing that reads as a film still, a face or a likeness.
10. Frame time: median 16.7ms, worst under 25ms, in `all`, `tabs` and `jump` at 390x844 and 1440x900.

## Test steps

Use C's `tools/shoot.py` once it lands (the v1 copy at `/home/claude/eeaao/shoot.py` works on `test.html` meanwhile). Save to `shots/r1/a/`.

1. Build, then open `test.html` at 1440x900, 390x844 and 360x640, each in light and dark: 6 passes. In each, capture every step of yours at rest, plus `all` at p = 0.3 and 0.7, `jump` at p = 0.2, 0.45, 0.6 and 0.95, and `rocks` after one, two and three taps.
2. Reduced motion (`prefers-reduced-motion: reduce`) at 390x844 light and 1440x900 dark: every step of yours, and each button pressed once.
3. `?debug=stage` at all three sizes: one capture per step, to prove the stage and the reserved zone.
4. Scroll down and back up through your half at normal and fast speed; nothing sticks, flashes or loses the yellow dot.
5. Keyboard only: Tab through your half; every button works with Enter and Space; focus is visible.
6. Touch emulation at 390x844: a vertical swipe starting on the canvas always scrolls, in every scene.
7. Toggle the theme in the middle of `jump` and `tabs`: the canvas repaints at once.
8. Record frame times (median and worst) for `all`, `tabs`, `jump` at two sizes in NOTES-A.

## Definition of done for round 1

- Engine items 1 to 9 are in and documented in the header comment; B is using them without workarounds.
- `hero`, `all` (both subs), `tabs`, `jump` (with the page crop on desktop at least) and `rocks` are complete, real data only, at all three sizes, both themes and reduced motion.
- All ten acceptance criteria pass and the screenshots are in `shots/r1/a/`.
- `plan/NOTES-A.md` lists what you built, anything you cut and why, measured spacing and frame times, and open questions for the Director.
- Allowed to slip to round 2, in this order and only if written down: the page crop on phones (the in-place re-crop with pips must still work), the dot re-forms per universe (a plain regroup is fine), the rocks' third-tap scoot.
- Not in round 1: hot dog cursor, quote-mark dots, typeface change on jumps.
