# NOTES-B (Builder B: find, cycle, bagel, kind, oscars, letgo, here, end)

## Requests for A
- None blocking. Nice to have: a test hook `window.EEAAO` (C asked for it too). My probe injects its own `window.__B` into a private copy of test.html (`shots/r1/b/tools/mk.py`), never into src.
- Hand-off: `find` starts from your `crowdXY(st, j)`, `crowdR(st)` and `crowdYou(st)`, so rocks sub 1 to find is a match cut once your rocks quote step shows the crowd. In my round 1 shots the rocks quote step still showed the two rocks, not the crowd (see `shots/r1/b/t3/`).

## Requests for C
- `#letgo-btn` and `#hold-btn` in their pressed or faded states read low on the dark card (light text on a pale fill in `letgo_390x844_dark`, `here_held4_390x844_dark`). Worth a contrast check.

## Decisions
- Everything in `scenes-b.js` sits in one block, so no name can collide with scenes-a. Engine hooks used directly: `spring`, `put(..., {eye, look})`, `drag`, `SUB`, `CTL`/`inCTL`, `crowdXY`. No shims left.
- **Pool ids.** 0..143 day slots, 0..699 the bagel and eye (v1 used 720; the last 20 are free now), 200..399 the find crowd, 0..10 the eleven in kind and oscars (they start as the eye's dots), **719 the other dot** (bit fill, ink ring, a small pupil that looks at you, or where you point in `find`).
- **find.** 200 dots from A's crowd; noise falls over p .05 to .5; filled dots go `muted`, grow 1.5x (1.35x on phones) and dither to 8/16; `round(pct * 2)` = 40 turn hollow (ink ring), one per stratum of the crowd's low-discrepancy order, so they are spread, not clumped. The pair curves in on two Bezier arcs and orbits. Pointer: the other dot's pupil follows it and crowd dots within 64px (48 on phones) of it light up in ink, with a dashed circle. Null loneliness: no hollow dots, tooltip drops the stat.
- **cycle.** At p = 0 the 144 slots are the finished drum (same layout as its end, so the scrub starts and ends on the same ring). p .06 to .36: it rolls like a tape and lays the strip (coil radius = slots left x spacing / 2 pi, camera pans so the coil stays on stage). p .42 to .6: `bendPos` bends it into the ring. p .6 to .7: the porthole closes. After that, scroll velocity spins it (closed form: `phi += w dt`, `w` decays to 0.16 rad/s); scrolling back above .7 unwinds to 0 by the short way. A pointer resting on the ring stops the drum so a slot can be read. Tumble (round 1, simple): dots fall inward by a seeded amount that scales with spin speed.
- **Ring order.** By colour group so neighbours always differ: sleep and personal care, work and school, chores-meals-and-the-rest (laundry opens this arc, admin closes it, so their labels never meet), TV and free time. Inside a group, C's order. ATUS has no time of day, so it is a grouping either way.
- **Group colours (4 fills, tokens only).** Light: sleep `p3` #3c087e, work `open` #8c8f94, chores `quiet` #e1d7ff, TV `p1` #873eff. Dark: `p3` #e1d7ff, `open` #787c82, `quiet` #3c087e, `p1` #873eff. dataviz validator, `--pairs all`: worst normal-vision dE 25.5 light / 25.4 dark, CVD dE 23.0 / 21.9 (pass). `quiet` is under 3:1 against paper in both themes (1.37 / 1.34), so its dots get a 1px `p1` edge, every group has a legend entry on desktop, and C's table is the text twin. The overall validator verdict is FAIL only on the categorical lightness band and chroma floor (gray `open` and the two ends of the purple ramp); that is expected for an ordinal brand ramp and a neutral, and separation is what matters here. I did not use `p2`: against `p1` it is dE 7.3 in light, a hard fail.
- **Glowing slots.** Laundry and admin: 1.45x dot, a 1.5px ink ring, a 14px bold label (`DATA.day.adminLabel`). Desktop labels outside the ring; phones inside the ring, wrapped. Desktop also labels the Sleep, Work and TV rows (row names, not groups) with collision checks; labels fade while the drum spins fast.
- **bagel.** v1 scrub untouched (700 dots). Tap on the bagel or `#flip-btn` flips at once on a spring (k 150, c 11): the scrub reads backwards. `aria-pressed`, `#flip-out` says "Bagel." / "Googly eye." by what is now on screen. Flip resets on leave.
- **kind.** Eleven ink dots charge in straight lines with a faint trail; each one that reaches the ring of reach pops an eye (spring), turns `bit` and bends into its own orbit. Hover: the eye looks at your pointer and the dot wobbles. Tooltips have no numbers.
- **oscars.** Row of 11 (6 + 5 on phones). Filled `work` = won, ink ring = nominated; legend "Won 7" / "Nominated 4" counted from the data. Desktop labels from `DATA.oscars[].short`; the two Supporting Actress dots add the surname. Quan keeps his eye. Hsu's tooltip says Curtis won the category.
- **letgo.** States: drift, held, fall (0.8 s spiral in, a full circle inside the hole, then back out), beside. Desktop: you follow the mouse; drag the other dot (engine `drag`) or click it. Touch: tap to grab, tap to release; you do not jump to the tap. Keyboard and reduced motion: `#letgo-btn`. Scroll fallback: if nothing was touched, the story plays once as the step scrolls (hold at 30%, let go at 62%).
- **here.** v1 eye and hold wiring kept. The swirl runs on its own clock, which slows to a stop (tau 400ms, about 1.2 s) while held; the tasks fade to 20%. `body.dataset.hold = '1'` while held. At 3 s the 144-dot ring closes. Sticker "here for 4.2 s" plus a 0 to 60 s track with the 47 s tick (from `DATA.attention.screen`); hover the track for the source. Release writes "You stayed 4.2 s." to `#hold-out`. The other dot trails you on a spring.
- **end.** v1 blink, then slots 0..143 spiral out to the hero drum; the two dots sit together at the centre.

## Cut or slipped
- Tumble inside the drum is a simple inward shake, not clothes falling (allowed to slip).

## Round 1 summary (Builder B)
**Built:** all eight scenes (`find`, `cycle`, `bagel`, `kind`, `oscars`, `letgo`, `here`, `end`) on A's engine and C's DATA and DOM, at 1440x900, 390x844, 360x640, light and dark, and reduced motion. `slowburn`, `awards`, the bullet bar, the cinema strip and every money formatter are gone. Build passes; no em or en dashes, "paperwork", "illustrative", `$` + digit or `light-dark(` in scenes-b.js.

**Measured.**
- Frame times (alone in the browser, 590 frames): `find` scrub 16.7 median, worst 33.3 once at 1440 (one dropped frame), 16.8 at 390. `cycle` spinning under wheel scroll 16.7 / 16.8 at both sizes. `here` 16.7 / 16.8. Runs with five browsers at once show more drops; those are the machine, not the page.
- Console: no errors or warnings at any size, theme, reduced motion, or with `DATA.real = {}`.
- Tooltips stay on screen at 360 (all lefts >= 8, rights <= 298).
- Chain find to bagel and back, slow (60 steps) and fast (12 steps): no near-empty frame, scenes in order both ways.
- Touch at 390: a vertical swipe on the canvas scrolls 205px in every scene of mine; a swipe in `here` does not start a hold; a long press does. Letgo tap to grab and tap to release work.
- Keyboard: `#flip-btn` Enter and Space flip with `aria-pressed` and `#flip-out`; `#letgo-btn` toggles with "Holding on." / "You let go. She came back by herself."; `#hold-btn` holds keydown to keyup and writes "You stayed 1.2 s."; reduced motion turns all three into toggles.
- Theme toggled mid-`cycle` and mid-`bagel`: repaints at once (`shots/r1/b/chain/`).

**Known issues and open questions for the Director.**
1. The rocks quote step still showed the rocks, not the crowd, in my shots, so the rocks to find match cut depends on A finishing that hand-off (I already start from A's `crowdXY`).
2. The letgo scroll fallback fires early: at the card's rest position the step is already 30% through, so a reader who has not touched anything sees the tether almost at once. Easy to retune if it feels pushy.
3. On phones the day strip is a thin bar (2.3px per slot at 360); it reads as a strip but the colours are small until it bends.
4. `kind` eyes cover the `bit` fill; the softened dots read as eyes more than as lavender dots. Fine by me, flag if you want the colour to show.
5. Tumble in the drum is the simple version (allowed to slip).
6. In dark mode the chores arc is a dark fill with a pale `bit` edge; it reads, but it is the weakest of the four groups.

**Screenshots** (all under `shots/r1/b/`):
- `set/`: every step of mine at rest and the scrub points (find .2/.6/1, cycle .1/.35/.6/.85, bagel .1/.5/.9, kind .3/.8, the quote subs), 3 sizes x light and dark.
- `rm/`: reduced motion at 390x844 light and 1440x900 dark.
- `debug/`: `?debug=stage` at all three sizes (taken before the last cycle fixes; `t5/` has the fixed cycle at 1440 and 360).
- `probe/`: hovers (find crowd and hollow, laundry, admin, sleep, socializing, Quan, Hsu) at 1440, 390 dark, 360, plus flip, letgo held / just released / back, here free / held 1 s / held 4 s, and the reduced-motion toggles.
- `chain/`: theme toggles and the null-data find.
- Tools (mine, not shipped): `shots/r1/b/tools/` (`mk.py` makes a private copy of test.html with a `window.__B` hook and a null-data variant; `probe.py`, `chain.py`, `swipe.py`, `ft.py`, `sheet.py`).

## Round 2 summary (Builder B), against REVIEW-1
**Must-fix, all closed** (before in `shots/r2/b/before/` (copied from round 1), after in `shots/r2/b/set/`, `rm/`, `debug/`):
- **B1 cycle rest.** The whole ring rests, centred and still, with the legend, both glowing labels (and Sleep, Work, TV on desktop) and "An average day", until p .15. The coil moves to the strip head over p .15 to .21; roll .21 to .45, bend .48 to .64, porthole .64 to .72, spin after. Labels ride the coil while resting (new `cyAt`), fade as it rolls, return slot by slot. Hover works on the resting ring. After: `set/cycle_390x844_light.png`, `set/cycle_360x640_dark.png`, `set/cycle_1440x900_light.png`; before: `before/cycle_p10_*`.
- **B2 letgo.** Starts free. The scroll fallback waits until the card has been at rest for 40% of its stay (hold), lets go at 75%, never runs under reduced motion, and never once the pointer has been on the canvas or anything was pressed. The button keeps C's one label "Hold on"; only `aria-pressed` changes. Messages: "Holding on." / "You let go." / "She came back by herself." (reduced motion: "You let go. She came back by herself." at once). Checked by scrolling through without touching: unpressed until rest 0.43, pressed, released at 0.75, back by itself (`shots/r2/b/tools/lgfall.py`). After: `set/letgo_*`, `rm/letgo_390x844_light_rm.png`.
- **B3 phone strip.** While straight, every slot is a 14px tick (shrinks as it bends); the pale chores run gets one `p1` outline in light. Rendered on stages where a slot is under 6px. After: `set/cycle_p30_360x640_light.png`.
- **B4 dark chores.** Chores is `p2` (#b999ff) in dark, `quiet` with the `p1` edge in light. dataviz `--pairs all`, dark: worst normal-vision dE 17.4 (p2 vs p3), CVD 17.5, all four at least 3:1 on #101517. Light unchanged: worst dE 25.5, `quiet` 1.37:1 with edge, legend and table as relief. After: `set/cycle_p85_1440x900_dark.png`.
- **B5 find.** Both dots 1.5x in `find`; the crowd clears a wider space and a soft double ring (muted, 55% and 25%) sits round the pair once they meet. After: `set/find_1_1440x900_light.png`.

**Nice-to-haves done:** B6 oscars at 1440 with 22px dots, 14px labels, the pair under Quan. B7 phone legend (Sleep, Work, Chores, Free time) above the ring when it fits (fits at 390 and 360; the phone ring gives up 18px for it). B8 tumble: spinning fast, slots near the top fall inward and are caught on the way round. B9 "She came back by herself." Not done: B10 (the single 33ms frame).

**Measured:** no console errors in any of 144 set shots, 50 reduced-motion shots or the probes. Tooltips on screen at 360. Frame times alone (590 frames): cycle spinning under wheel scroll 16.7 median, one or two 33ms frames at 1440, none at 390; find 16.7, one 33ms frame at 1440; here 16.7, none. A run while the machine was loaded (load average 7) showed more drops; rerun at load 2 matched round 1.

**For C:** the hidden day table can take the ring order from `DATA.day.order` as you planned (C4); my ring groups by colour group and keeps your order inside each group, with laundry first and admin last in the chores group.

## Round 3 summary (Builder B), against REVIEW-2 (layout only)
- **B1 rail and arrow.** Every B scene now gets its stage through `safeSt()`: the stage's right edge stays at least 54px (desktop) / 30px (phones) from the viewport edge, and its bottom at least 86px + 6 above the viewport bottom. With A's new ST it changes nothing at 1440, 390 or 360; it is there so no B label can reach the rail or the arrow if the stage ever widens. Checked with `?debug=stage` in `test.html`, which now includes the rail and arrow: all ink inside ST at all three sizes; "Dad's breakfast" in `here` is clear of the rail at 390 and 360; the bagel scale sits above the card, the arrow below it. On short phones (stage under 320px) the `here` sticker drops to 13px so it overlaps the passing task labels less.
- **B2 `#hold-btn` under reduced motion:** one label, "Stay here", with `aria-pressed` true while staying (probe: `['true', 'Stay here']`, then "You stayed 0.6 s."). Without reduced motion it keeps C's "Hold to stay here".
- **B3 coil (nice-to-have).** The resting ring shrinks in place into the coil at the stage centre; the coil stays centred while the first half of the day is laid (the strip slides out to the left), then rolls right. The pair waits just under the strip's start, clear of the coil.
- **B4 oscars (nice-to-have).** Row, legend, labels and pair centred as one group in the stage.
- No console errors in 144 set shots, 36 reduced-motion shots, 30 debug shots and the probe.
- Screenshots: `shots/r3/b/set/` (3 sizes, light and dark), `rm/` (390 light, 1440 dark), `debug/` (`?debug=stage`, dark, 3 sizes), `probe/`.

### For C
- Under reduced motion `#hold-btn` reads "Stay here" (no swap to "Let go"); the card copy and text twin should match that, with `aria-pressed` for the state.

## Round 4 summary (Builder B), against REVIEW-3
**B1 find performance (top priority).** Method: `shots/r4/b/tools/perf.py` on the site build (`/tmp/assemble_v2.py` output), 390x844 at DPR 2, CDP CPU throttle 4x and 6x, 10 s of wheel scrub through the step then 10 s at rest; rAF gaps, engine render cost (`EEAAO.cost`), and CDP script vs other main-thread time. `trace.py` gives the top main-thread events.
- Found: per-dot Bayer pattern fills on 160 crowd dots, with the tweened colour defeating the dither cache (a new 8px canvas and pattern per colour step); 200 dots laid out and redrawn every frame forever (`live` for the orbit and the time-driven noise); `findState` called three times a frame and allocating arrays per dot; `hollowSet` as a Set rebuilt per value. Not a cost: shadows (none) and the two ring strokes.
- Fixed: the crowd is drawn by `find` itself after the 1.4 s hand-off from rocks: typed arrays, computed once per frame at most (memoised by stage, p and orbit angle), five batched `Path2D`s (fill, dimmed fill, the hollow dots' fading fill, rings, lit), no dither (quiet = `muted` at 50% alpha), and once settled (p >= .7, or the quote step) it is drawn once to an offscreen layer cropped to the stage and blitted. The jitter's phase now follows the scroll, so a still reader sees a still crowd, and the pair's orbit winds down after 4 s of no scroll or pointer; `live` is now a getter (`liveWhen` in `regB`), so the scene stops drawing at rest (0 renders in 2 s, was 120). `leave()` hands the crowd back to the pool exactly as drawn, so travel to the next scene still starts from it. Hollow share unchanged: 40 of 200, exactly 20%.
- Numbers, 390x844, site build (before -> after):
  - 4x scrub: median 16.7 -> 16.7, p95 33.4 -> 33.4, worst 50.1 -> 50.0. 4x rest: p95 33.3 -> 16.8; renders at rest every frame -> none after the orbit stops.
  - 6x scrub: median 16.7 to 33.3 across runs (one run 66.6, worst 333) -> 16.7 in four runs, worst 50 to 67. 6x rest: p95 33.4 -> 16.8, worst 66.7 -> 33.4.
  - Controls after: `cycle` 4x scrub 16.7 / 33.4 / 66.6, `kind` 16.7 / 33.3 / 50.0; 6x `cycle` scrub median 16.7 (was 33.3).
  - The floor of this harness: a bare page with one DPR-2 canvas and 200 arcs per frame (`shots/r4/b/scratch/floor.html`) gives 4x scrub median 16.7, p95 33.4, worst 50 to 83. `find` now sits on that floor; the remaining p95 is the canvas commit in headless software compositing (`Commit` and `Canvas2DResourceProvider::ProduceCanvasResource` are 70 to 80% of main-thread time in every scene, A's included). So "p95 under 25ms at 4x" is not reachable in this harness by any scene; I'd expect real GPU phones to be far below it. Dropping the crowd to 100 dots was not needed, so C's copy stays at 200 / 0.5%.
- Logs: `shots/r4/b/perf_before.txt`, `perf_after.txt`.

**B2 cycle: no flicker.** The centre text ("An average day / 144 slots of 10 minutes") is decided once per stage size (on when the ring radius is 150px or more, so off at 360x640 for the whole scene), drawn at a fixed place at full alpha, and its box plus 12px is reserved, as are the two dots; no label may enter either. Labels pick from a list of placements (desktop: outside the ring at four offsets; phones: inside, inside shifted up or down, then just outside), keep their last placement while it stays clear, need 600ms of clear room before showing, survive 200ms of crowding, fade 200ms either way, and freeze while the drum spins fast. Phone labels wrap at 100px. The rest state also holds longer now (the ring stays whole until p .34: the card sticks at p .11 to .17 and the shoot tools' rest point is p .26 to .31), and a small coil rolls below the centre text instead of over it. 20 s capture (slow scroll down, fast up, fast down, spin, rest, slow up; `flick.py`): 360 and 390, both glowing labels 0 on/off changes; 1440, at most 6 changes per label over the whole run, never two within 50 frames; centre text alpha constant. Log: `shots/r4/b/flicker.txt`.

**B3 bagel slider (n7).** The yellow dot on the scale is the handle, linear in the step's progress, and a real `role="slider"` element (44px, `aria-valuenow` 0 to 100, `aria-valuetext` Bagel / Halfway between / Googly eye, described by C's `#flip-help`) sits on it, created by scenes-b inside the bagel step. Drag (mouse or touch; `touch-action: pan-y` on the 44px target only, so swipes elsewhere scroll), arrow keys (10%), Page keys (25%), Home and End all call A's `scrollToP('bagel', p)`; the page's progress moves the handle and the picture, so there is one source of truth and no loop. `#flip-btn` and a tap on the bagel scroll smoothly to the other end (instantly under reduced motion) and announce "Googly eye." / "Bagel."; `aria-pressed` follows the picture. The flip spring is gone. Tested on the site build at 1440 (mouse) and 390 (mouse and touch): drag end to end reaches p 1 with monotonic progress (samples .02 .26 .50 .74 .98), keys step .1 / .2 / End 1 / Home 0, flip and back, reduced motion jumps. Shots: `n7_bagel_*`, `slider/`.

**B4 to B6.** The ring is at its centred rest the moment the part 3 opener hands over (it holds to p .34). `here` uses A's restored v1 `PULL` unchanged and still quiets on hold and closes the 3 s ring. `kind`, `oscars`, `letgo`, `end` enter and leave as before; no "fanny" anywhere in my strings.

**Screens:** `shots/r4/b/set/` (3 sizes x light and dark), `rm/` (390 light, 1440 dark), `b1_*`, `b2_*`, `n7_*` before and after. No console errors in any run.

### For A
- `find` reads `SC` directly to make `live` a getter (`regB` with `liveWhen`). If you'd rather offer `live` as a function in the engine, I'll switch.
- Every scene's p95 at 4x is set by the canvas commit, not by scene code. If the Director wants lower numbers in this harness, the lever is the engine's DPR cap on phones (1.5 cut "other task" from 77% to 70% of wall time, DPR 1 to 46%, in my scratch test).

## Round 4 follow-up (Builder B)
- C's three humanizer strings applied exactly (Softened tooltip, googly eye tooltip, "going around like a load of laundry"); the apostrophe in "It's" is escaped in the JS string.
- `#bagel-slider` now sits in the bagel card's DOM just before `#flip-btn`, always focusable (only made invisible and click-through outside the scene); focusing it from elsewhere scrolls the page to the bagel step. `tools/kbd.py`: 0 problems on v2 controls at 1440x900 and 390x844, slider reached by Tab in order. Site build assembled; no console errors.

## Round 5 (Builder B)
- **Oscars wording.** Headline over the legend: "11 nominations, 7 wins" (counted from `DATA.oscars`), then the key: filled "Won", hollow "Nominated, didn't win". Tooltips: "Nominated and won, March 2023" or "Nominated, didn't win" (Hsu's still notes Curtis won the category).
- **Let go.** She now starts tethered: held at the bagel's rim, straining toward the hole (she looks at it), with the tether to you. Pressing `#letgo-btn` (C's label "Let go"), tapping the canvas while she is held, or dragging her and releasing lets go: she falls in, circles once and comes back by herself. `aria-pressed` is true once you've let go. Live messages: "You let go." then "She came back by herself." (reduced motion: both at once, no fall). Pressing again, or tapping her once she is back, holds on again ("Holding on again.", `aria-pressed` false). If nothing is touched, scrolling lets go once at 55% of the card's rest (never under reduced motion). Quote step: side by side, still. Tested at 1440x900 and 390x844 (mouse, keyboard, touch tap, scroll fallback) and with reduced motion; no console errors. On phones the reader's dot rests lower so the tether reads.
- Screens: `shots/r5/b/set/` (oscars, letgo, letgo/1, plus spot checks of kind, bagel, cycle, find at 3 sizes, light and dark, and reduced motion at 390 light and 1440 dark), `shots/r5/b/letgo_*` (rest, just released, back).

### For C
- `#letgo-btn` "Let go" with `aria-pressed="false"` at load is right. The twin should now say she starts tethered, straining toward the hole; pressing Let go (or tapping her) lets her fall in, circle once and come back by herself; pressing again holds on again; scrolling without touching plays it once.

## Aaron's edits (Builder B)
- `OTH_HTML` is now "The other dot / Someone who sees what you see." ("She stays from here on." removed).
- `here`: the 0 to 60 s track and its 47 s tick are gone from the hold sticker, with their tooltip; the sticker still shows "here for 4.2 s" and the release message is unchanged.

### For C
- The `here` text twin in page.html ends "...a timer counts how long you've stayed, with the same 47 second mark as before." Please drop ", with the same 47 second mark as before": the canvas no longer draws it.

## Round 6 (Builder B): cycle starts as a line
- The day is laid out as a straight line of 144 slots from the first frame (no resting ring, no coil). It holds until p .34, so the arrival frame (the arrow lands at p 0; the card's rest is p .11 to .31) is always the line with its labels. Then it bends into a ring (p .36 to .58), the porthole closes (.58 to .68), and scrolling spins the drum after .68. Fully reversible: scrolling back unwinds the spin and straightens the ring.
- The line sits above the centre text (desktop 72px, phones 56px above the stage centre), so as it bends its middle rises to the ring's top and its ends curl down round "An average day"; nothing sweeps across the text. The centre text is still reserved, drawn at a fixed place and full alpha. The straight line is now also an obstacle for labels, and phones got two more placements above the line, so both glowing labels show at 390 and 360 on arrival.
- Phones: one row of 144 slots as 14px ticks (2.1 to 2.3px each), fits the width inside the rail and above the 86px zone; no wrap needed.
- Hover and tap: checked on line (p .22), ring (.53) and drum (.87) at all three sizes; laundry's tooltip each time.
- Reduced motion: the drum's final state with the static legend (no stepped sequence), as before.
- Checks: arrow walk from the find quote lands on cycle at p 0 showing the line (1440, 390, 360); slow scrub in 8 steps and back; no console errors on the site build or test.html, light and dark, reduced motion.
- Frames: line `shots/r6/b/set/cycle_390x844_light.png`, ring `shots/r6/b/set/cycle_p60_390x844_light.png`, drum `shots/r6/b/set/cycle_p85_390x844_light.png`; scrub sequence `shots/r6/b/scrub_*`, arrow landings `shots/r6/b/arrow_cycle_*`.

### For C
- The cycle twin starts "the two dots walk into a strip of 144 dots...". Still true; it could say the day starts as a straight line. Nothing mentions the old resting circle.
