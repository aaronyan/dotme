# Review round 2: Everything on a bagel

Reviewed `test.html` from a fresh `python3 build.py` (dash check passes, 0 em or en dashes in `test.html` and `index.tpl.html`). Playwright at 1440x900, 390x844 and 360x640, light and dark, plus reduced motion (1440 light, 390 light, 360 dark). Every scene shot (scrubbed scenes at several points), part openers, mid-transition frames, hover sweep on desktop, tap sweep on both phones, hold by mouse, touch (canvas and button) and keyboard tab order, the reduced-motion toggle, and `button[data-theme-toggle]` at three scenes per viewport. No page errors or console warnings in any run. No sideways scroll at any size (scrollWidth equals the viewport).

Output is in `review2/`: `shots/` (216 scene shots plus `pr_*` probes, `hv_*`/`hvm_*` tooltip shots, `tr_*` transitions), `sheets/` (contact sheets and zooms), and the logs `hv1440.txt`, `hvm390.txt`, `hvm360.txt`, `hold.txt`, `trans.txt`. Ignore `hv390.txt` and `hv360.txt`: that first tap sweep hit the nav home link, which is `#` in test.html, and jumped to the top. The rerun (`hvm*`) starts below the nav.

Still not verifiable here: web fonts do not load in the sandbox (`document.fonts` has nothing loaded), so Geist, Geist Mono and Newsreader are judged from CSS only.

## Verdict

**Not ship yet. Two small must-fixes remain** (one for B, one for C). Both are a few minutes of work. Everything else is nice-to-have, and the page can ship as soon as those two land without another full review.

## Scores

| # | Rubric item | R1 | R2 | Notes |
|---|---|---|---|---|
| 1 | Clarity of the data story | 4 | 5 | Slowburn now reads top to bottom on phones, milestones are on the chart, awards are labeled at every size, jump keeps "hot dog fingers". |
| 2 | Resonance with Aaron's post | 4 | 5 | Hold now pays off: the 139-minute ring closes around the eye after 3s and the distractions fade. Copy still sounds like him, two exclamation marks. |
| 3 | Pudding-level polish | 3 | 4 | Garbage readout gone, openers reveal the next scene, hero hover works. Held back by a label collision on the desktop slowburn end frame and a few tight labels at 360. |
| 4 | Accuracy and honesty | 4 | 4 | Total lands on $77,169,474, "fourth weekend" is right, no-data is a quiet labeled band. The Daniels are named in two tooltips with no entry in research.json. |
| 5 | Mobile | 3 | 4 | No overflow, tap tooltips on every chart at 390 and 360 and they stay on screen, frames have gaps, here no longer piles up. Minor crowding in cycle and cut at 360. |
| 6 | Accessibility | 4 | 4 | Reduced-motion copy and button now agree ("Tap to stay", "Stay here"/"Let go"), `#hold-out` announces "You stayed 4.8s.". Hero dot tooltip is still pointer only; canvas tooltips still say "Point at it" on touch. |
| 7 | Site fit | 4 | 4 | Palette right in both themes, yellow only for you, theme toggle repaints canvas and cards at once, shared nav and More stories. Fonts still unverified. |

## REVIEW-1 status

### A list (engine, scenes-a)

| Item | Status | Evidence |
|---|---|---|
| A1 pull to cut "999996.9s" | Fixed | `pr_*_pull_cut_150/350/600.png` at all three widths: readout fades at its last value, no garbage. |
| A2 pull trail over readout and labels | Partly fixed | Labels now sit outside their dots and are never covered. Readout has a halo and stays legible, but at 390 and 360 the trail dots still run through "Longest on one thing / 1.1s" and one dot lands right before the numeral (`sheets/z_mob_a.png`). Now nice-to-have. |
| A3 jump frames on phones | Fixed | 390 and 360: clear gaps between all four frames and from the edges, "hot dog fingers" under 2:1, counter seated on the top row. |
| A4 part openers show the old scene | Fixed | Scene is already minutes, jump, bagel while each opener covers the screen (`probe.py` log, `pr_*_part*_exit.png`). |
| A5 hero drum lumpy at 360 | Fixed | Round ring at 360. |
| A6 minutes tooltip over tick label | Fixed | Top-of-ring tooltips open below the pointer. |
| A7 resting ring in dark | Fixed | Ring reads clearly on #101517 (`sheets/1440_dark_no_0.png`). |
| A8 cut stray dot under numeral | Still open | "140 / minutes" with a small dot under it at mid-scrub, all widths. Ruling below. |
| A9 canvas long-press callout | Fixed | Set from JS on `#cv` (scenes-b.js line 247). Touch hold on canvas for 2s: no contextmenu, no selection (`hold.txt`). |

### B list (scenes-b)

| Item | Status | Evidence |
|---|---|---|
| B1 here prompt and pile-up | Fixed | "press and hold" is a pill on the eye's lower rim, always legible; eye shrinks inside the orbit at 360. The pill touches "Her father" at 360 (nice-to-have). |
| B2 total ends on $77.1M | Fixed | Canvas "$77.2M", tooltip "$77,169,474" at all widths. |
| B3 slowburn phone layout | Fixed | Bullet bar with muted label first, gap, then "Weekly US gross" on the chart; x labels clear the card; cinema strip kept at 360. |
| B4 heavy no-data block | Fixed | Low band, light dither, week 4 is the peak again. Its own label is hard to read on the dither (nice-to-have). |
| B5 milestone callouts | Fixed | "Week 4 beat week 3", "Back in July", "After the Oscar nominations", "Week after the Oscars" on desktop; three on phones. New collision on desktop, see B must-fix 1. |
| B6 awards labels on phones | Fixed | Short words on all 11 dots at 390 and 360. |
| B7 awards label pattern and who | Fixed, with a data gap | Desktop uses category then name. Tooltips name who. Daniels not in research.json (C must-fix 1). |
| B8 bagel dim in light mode | Fixed | Bit-colored rim, ring pops. |
| B9 bumpy pupil edge | Fixed | Clean disc and glint at p = 1. |
| B10 hold payoff | Fixed | Ring of minutes closes after 3s, distractions dim (`pr_*_here_hold4.png`). |
| B11 smudge at end | Fixed | Clean drum in all end shots. |
| B12 cycle small at 1440 | Partly fixed | Slightly larger; still about 210px across in a 270px stage. Fine. |

### C list (page.html)

| Item | Status | Evidence |
|---|---|---|
| C1 hero hover and tap dead | Fixed | "You. More exactly, your attention." on hover at 1440 and tap at 390 and 360; ring dots also answer. |
| C2 "Four weeks later" | Fixed | "By its fourth weekend it was in 2,220, and that weekend was its biggest." |
| C3 reduced-motion copy | Fixed | Heading "Tap to stay. That's it.", body "tap Stay here... Tap Let go", pull note says the pulls stay still. Toggle works and announces. |
| C4 touch wording | Fixed in cards | "Tap near one and it tugs harder." Canvas tooltips still say "Point at it" (B nice-to-have). |
| C5 card height at 360 | Fixed | Optional notes hidden on short phones; slowburn keeps its strip. |
| C6 jump referent | Fixed | "My verse-jumps are one more reel". |
| C7 hero lines under nav | Fixed | Lines fade as they reach the nav. |
| C8 hold announcement | Fixed | `#hold-out`: "You stayed 4.8s. The pulls are simulated; the timer is yours, not data." |
| C9 fonts | Still open | Cannot check in the sandbox. Pre-launch eyeball on the real site. |

## Rulings on the known open items

- **Cut's stray falling dot (A8): nice-to-have. Does not block shipping.** It only shows mid-scrub, the dot is tiny, and the numeral itself is always a whole number. Cheapest fix if B has five minutes: skip drawing any falling dot whose position is inside the numeral and sublabel box.
- **"pulls are illustrative" on canvas at desktop only: accepted.** On phones the honesty is still covered three ways: every distraction tooltip says "Illustrative, not data", the pull card says "Illustrative: the pulls are simulated", and the release line says "The pulls are simulated". One cheap improvement for C below so the here card says it before release too.
- **Daniel Kwan and Daniel Scheinert: correct, but research.json does not support it.** `awards.oscar_categories.rows` has only "Best Director" and "Best Original Screenplay" with no names (Yeoh, Quan, Curtis, Hsu and Rogers are there). The brief says facts match research.json, so this is a must-fix for C, in the data file only.

## For B (scenes-a, scenes-b, engine)

1. **must-fix. slowburn end frame, 1440 (light and dark).** The "Week after the Oscars" callout sits on the $5M gridline and runs into the "$5M" tick label, so it reads "Week after the Oscars$5M" with a line through it (`sheets/z_desk.png`, `shots/1440_light_no_11_slowburn_1.png`). This is the resting frame of the centerpiece chart. Good: the callout clears the gridline and the tick label by at least 8px (shorter leader so it sits below $5M like "After the Oscar nominations", or right-align it left of the stem).
2. **nice-to-have. no-data label.** "Weeks 29 to 44: no data" (desktop) and "no data" (phones) are drawn straight on the dither and are hard to read. Give the label a paper halo or a small paper chip, as the pull readout has.
3. **nice-to-have. pull, 390 and 360.** Draw the yellow trail under the readout block, or skip trail dots inside the readout's box, so no dot lands next to "1.1s".
4. **nice-to-have. cut (A8).** Keep falling dots out of the numeral box. Also at 360 the "38 days of shooting" label overlaps the ends of the tick arc; shorten to "38 shooting days" or drop the arc a few pixels.
5. **nice-to-have. cycle, 360.** "Back in January" and "no data" sit on the ring stroke and bars. Push those labels outside the outer $10M ring.
6. **nice-to-have. here, 360.** The "press and hold" pill touches "Her father" and sits right above "The party". Keep the two lower distractions a label height clear of the pill.
7. **nice-to-have. touch tooltips.** Distraction tooltips say "Point at it and it pulls harder" on phones. Use "Tap near it" under `(hover:none)`, matching C's card wording.
8. **nice-to-have. reduced motion, pull at 390.** "Pulls paused for reduced motion" runs into the "Her daughter" label. Move the note below the ring center or wrap it to two lines.
9. **nice-to-have. awards tooltips.** "Nominated, March 2023" is loose (nominations came in January). Use "Nominated" for the four and "Won, March 2023" for the seven.

## For C (page.html)

1. **must-fix. research.json support for the Daniels.** Add the names to `data/research.json` so the two tooltips are backed: change the rows to "Best Director (Daniel Kwan and Daniel Scheinert)" and "Best Original Screenplay (Daniel Kwan and Daniel Scheinert)", same source as the rest of that block (`https://en.wikipedia.org/wiki/List_of_accolades_received_by_Everything_Everywhere_All_at_Once`), confidence high. Check that nothing parses those row strings by exact match first (scenes-b reads `DATA.oscars`, so confirm where that comes from). No visible page change is needed.
2. **nice-to-have. here card note.** Change "Illustrative: the timer is yours, not data." to "Illustrative: the pulls are simulated and the timer is yours." so phones get the pulls disclaimer before release, since the canvas label is desktop only.
3. **nice-to-have. About the numbers.** Add one clause crediting the directors where the Oscars are sourced, so the names appear in real text and not only in a tooltip.
4. **nice-to-have. fonts (C9).** Before launch, load the page on the real site and confirm Geist, Geist Mono and Newsreader arrive, then recheck card heights at 360x640.
5. **nice-to-have. nav marker over cards.** While the nav is collapsed its yellow square sits over card text as a card passes the top-left corner on phones (`shots/360_light_no_part2.png`). It is shared chrome, so only fix if it is cheap.

## What is working (keep)

- Pull to cut, the part openers, unroll into slowburn, bend into cycle, bagel to eye, and the blink into the drum.
- The hold: calm, no failure state, a real reward at 3s, a spoken result on release, and a tap toggle under reduced motion.
- Tooltips on every chart by hover and by tap, on screen at 360.
- Light and dark both look deliberate; the toggle repaints canvas and cards together.
- Honesty: ranges, labeled illustrative parts, no cut count, no-data drawn as no data, one short attributed quote, full sources, no film imagery.
