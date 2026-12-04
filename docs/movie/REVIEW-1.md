# Review round 1: Everything on a bagel

Reviewed `test.html` (fresh `python3 build.py`, passes the dash check) in Playwright at 1440x900, 390x844 and 360x640, light and dark, plus reduced motion. Every scene shot (scrubbed scenes at several points), mid-transition frames, hover sweep on desktop, tap sweep on phone, hold by mouse, touch and keyboard, tab order, touch scrolling over canvas and cards, frame times at 4x CPU throttle. Screens and scripts are in `review1/` (`sheets/` has contact sheets).

Not verifiable here: web fonts did not load in the sandbox (`document.fonts` had nothing loaded), so Geist, Geist Mono and Newsreader were judged from the CSS only. Someone should eyeball one screenshot with fonts online.

## Scores

| # | Rubric item | Score | Notes |
|---|---|---|---|
| 1 | Clarity of the data story | 4 | One point per scene and the ring really carries it. Slowburn reads in five seconds on desktop. Weaker: awards on phones (11 unlabeled dots), jump (why four frames matter), slowburn on phones (two stacked titles). |
| 2 | Resonance with Aaron's post | 4 | Themes land in his order; one quote, one sign-off, two exclamation marks. Hold feels calm and has no failure state. The payoff of holding is a little quiet, and the unheld state is messy (see B1). |
| 3 | Pudding-level polish | 3 | Unroll, re-roll, bagel to eye and the blink are lovely, 60fps even throttled. Let down by a garbage readout mid-transition, dead hover on the hero, label collisions in pull and here, and stale scenes showing under the part openers. |
| 4 | Accuracy and honesty | 4 | Numbers match research.json, ranges shown, illustrative parts labeled, no cut count. Two slips: "Four weeks later" (it is three), and the running total ends on $77.1M, not $77.2M. Plan's milestone callouts are only in tooltips. |
| 5 | Mobile | 3 | No overflow, touch scroll works over canvas and cards, tap tooltips work on every chart and stay on screen, hold does not select text. But 360x640 here is a pile-up, jump frames touch each other and the edge, and cards take about 60% of a short phone. |
| 6 | Accessibility | 4 | Real text per scene, hidden table, canvas aria-hidden, real buttons with visible focus and aria-pressed, reduced motion handled. Gaps: reduced-motion copy still says "hold", hero tooltip unreachable, low contrast bagel on the light-mode field. |
| 7 | Site fit | 4 | Palette correct (#3c087e field, #d1c1ff bits, #f2d76b only for you, its trail and the two action buttons), no dashes, shared nav and More stories. Fonts unverified as above. |

## For A (engine/scenes-a)

1. **must-fix. pull to cut transition, all viewports.** While the pull scene fades out, its readout draws "999996.9s" (the fading call gets `el = 1e9`). Good: the outgoing readout freezes at its last real value, or is not drawn when fading out. Check `PULL.longest` and any other `el`-based text in `draw` for the same thing (jump counter, here readout via B).
2. **must-fix. pull, 390 and 360 (also visible at 1440).** The yellow trail and the you dot run straight through "Longest on one thing / 1.1s / illustrative", and the dot sits on top of the "Laundry" and "Her father" labels. Good: readout has a paper halo or sits clear of the trail (for example above the ring center while the dot is pulled below), trail drawn under labels, and distraction labels flip to the outer side of their dot so the tug never covers them.
3. **must-fix. jump, 390x844 and 360x640.** The 2:1 and CinemaScope frames touch each other and CinemaScope runs to the right screen edge; the top row has a clear gap but the bottom row has none. The "hot dog fingers universe" sublabel is dropped on phones, which removes the one concrete fact. "jumps: 1" floats 100px above the frames at 390. Good: at least 16px between frames and from the edges (scale all four down together so proportions stay true), keep a short "hot dog fingers" sublabel under 2:1, and seat the counter just above the top row.
4. **must-fix. Part openers, all viewports.** The scene only changes when the next card step turns on, so as the purple "Everywhere" panel scrolls away you see the old cut ring with "38 days of shooting", which then swaps to the frames. Same at Part 1 (hero drum) and Part 3. Good: switch to the next scene while the opener fully covers the viewport, so the reveal shows the new scene arriving.
5. **nice-to-have. hero, 360x640.** The drum reads as a lumpy polygon rather than a round ring at that size. Good: reduce the wobble amplitude in proportion to radius.
6. **nice-to-have. minutes, 1440.** Tooltip for minute 1 to 4 covers the "12:09" tick label. Prefer placing the tooltip toward the ring center for top-of-ring dots.
7. **nice-to-have. pull, dark mode.** The resting ring dots (`quiet`) nearly vanish on #101517. Good: one step lighter so the ring still reads as the film.
8. **nice-to-have. cut, mid-scrub.** Counter shows values like "140" and "141" with a single stray falling dot under the number; fine, but make the falling dots avoid the numeral's box so they do not look like a decimal point.
9. **nice-to-have. canvas long-press.** Add `user-select:none` and `-webkit-touch-callout:none` on the canvas wrapper so a long hold on the picture on iOS cannot raise a callout (coordinate with C if it lives in page.html).

## For B (scenes-b)

1. **must-fix. here, all viewports, worst at 360x640.** Before holding, "press and hold" is drawn where the pupil and the yellow trail pass, so it reads as "pre s and hol" with a line through it (1440, 390, 360). At 360x640 the eye also covers "Her father", "Laundry" and "The party", and "Her daughter" touches it. Good: the prompt is always fully legible (fixed spot in the lower sclera with the pupil kept out of that band, or below the eye), and the distractions orbit outside the eye radius plus label width at every size (shrink the eye on short stages).
2. **must-fix. slowburn, end of scrub, all viewports.** At the last scroll position the running total reads "$77.1M" and its tooltip "$77,058,853". research.json says $77,169,474, and the hidden text says $77.2 million. Good: the last week lands and the total reads $77.2M ($77,169,474) by about p = 0.9, with some dwell before the card leaves.
3. **must-fix. slowburn, 390 and 360.** "Weekly US gross" and "Running total, US" are stacked as two bold lines, so it looks like one confusing title, and the chart title is separated from its chart by the bullet bar. At 360 the card's googly eye sits on "Jan 2023" and the cinema strip is gone. Good: bullet bar on top with its own label, a clear gap, then "Weekly US gross" directly on the chart's top gridline; x-axis labels end at least 12px above the card at 360x640.
4. **must-fix. slowburn and cycle, all viewports.** The no-data block is a full-height, high-contrast dither that is the heaviest thing in the centerpiece chart (and a huge wedge in the radial). Good: a low band (about 25% of chart height in slowburn, the inner third in cycle) or a lighter dither density, still labeled "Weeks 29 to 44: no data", so week 4 stays the visual peak.
5. **must-fix. slowburn.** The plan's milestone callouts are missing from the canvas; only "Week 4 beat week 3" shows. Good on desktop: short callouts at their weeks as they land ("Opened in 10 cinemas", "Went wide", "Back in July", "After the Oscar nominations", "Week after the Oscars"). On phones keep two or three. This also sets up the cycle scene.
6. **nice-to-have. awards, phones.** The 11 Oscar dots have no labels at 390 and 360, so the chart is anonymous until tapped. Good: label at least the seven wins with short words (Picture, Director, Yeoh, Quan, Curtis, Screenplay, Editing), or number them.
7. **nice-to-have. awards labels and tooltips.** Desktop labels mix categories and names ("Picture" next to "Michelle Yeoh"). Use one pattern, for example "Actress: Michelle Yeoh". Tooltips say "Won, March 2023" but the plan asked for who it went to; research.json has Paul Rogers for editing.
8. **nice-to-have. bagel, light mode.** Deep ink #1f0342 on the #3c087e field is roughly 1.3:1, so the bagel at p = 0 is dim. Good: a thin bit-colored rim, or slightly more seeds, so the ring shape pops on a phone outdoors.
9. **nice-to-have. bagel to eye.** The pupil edge and the glint are visibly bumpy (dots poking out of the disc). Good: a clean circular edge at p = 1.
10. **nice-to-have. here payoff.** Holding is correct but quiet. Consider one small reward after about 3s (labels fade fully, a slow blink, or the ring of minutes faintly closing around the eye). No failure state, as now.
11. **nice-to-have. end.** A faint darker smudge of the fading eye stays near the center of the drum after the blink (1440 and 390). Clear it fully.
12. **nice-to-have. cycle, 1440.** The radial is small (about 300px across in a 500px stage) and sits high. Let it use the stage.

## For C (page.html copy/a11y/mobile)

1. **must-fix. hero, all viewports.** Hover and tap on the hero do nothing: `.hero-in` has `pointer-events:auto` and its 58svh top padding covers the ring, so the canvas never gets the pointer (`elementFromPoint` on the yellow dot returns `hero-in`). Good: `.hero-in{pointer-events:none}` with `pointer-events:auto` only on its text children (or use margin, not padding), and the "You. More exactly, your attention." tooltip shows on hover and tap.
2. **must-fix. slowburn card copy.** "Four weeks later it was in 2,220" is wrong: week 1 starts 25 March and week 4 starts 15 April, which is three weeks later. Good: "By its fourth weekend it was in 2,220, and that weekend was its biggest."
3. **must-fix. reduced motion copy.** With reduced motion the here card still says "Press and hold. That's it." and "hold... Let go, and you drift off" while the button says "Stay here" and the canvas says "tap to stay". The pull card says "Point at one and it tugs harder" while the canvas says pulls are paused. Good: swap those lines under `prefers-reduced-motion` (two spans toggled in CSS is enough).
4. **must-fix. touch wording.** Pull and here tell phone readers to "Point at one". Good: "Tap or point at one" or a `(hover:none)` variant.
5. **nice-to-have. 360x640 card height.** Cards cover about 60% of the screen, leaving the chart a 330px strip (slowburn loses its cinema strip). Trim one sentence from the longest cards on short phones (minutes, slowburn, here) or hide `.small` notes that are repeated in About the numbers.
6. **nice-to-have. jump card.** "Mine are one more reel, or just my own thoughts." The referent is unclear. Good: "My verse-jumps are one more reel, or just my own thoughts."
7. **nice-to-have. hero to Part 1.** The hero byline and hint slide under the nav with no backing as you scroll (390 and 360: "Scroll. That yellow dot is you." collides with "Stories"). Fade the hint out on first scroll.
8. **nice-to-have. hold announcement.** Take B's offer: write "You stayed 4.2s" into `#hold-out` on release (polite), so screen reader users get the result.
9. **nice-to-have. fonts.** Confirm Geist, Geist Mono and Newsreader load on the real site and check card heights again with real metrics (measure.py ran with fallbacks here).

## What is working (keep)

- Unroll in slowburn, bend into cycle, bagel to eye, and the blink into the drum.
- Tooltips on every chart, hovered mark bright and the rest dim, tap works and tooltips stay inside the screen.
- Hold by mouse, touch (canvas and button) and Space; scroll is never trapped; no text selection.
- Honesty: ranges, "illustrative" labels on canvas, no cut count, one short attributed quote, full sources.
- No em or en dashes in either built file.
