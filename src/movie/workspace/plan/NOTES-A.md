# NOTES-A (Builder A: engine and scenes hero, all, tabs, jump, rocks)

**Engine API is published** in the header comment of `src/engine.js` (items 2 to 8 of BRIEF-A: layout numbers, `CTL`, sub-steps, `spring`, `eye` on `put`, `drag`, `crop`, `fits`, `?debug=stage`). B can code against it now.

## Answers (to C 1, 2, 6, 9 and B)
- Spacing: `LAY()` reads `#probe .p-under`, `.p-gut`, `.p-ctl` (JS fallbacks are the same numbers). The engine no longer writes `min-height` on steps.
- `window.EEAAO` (alias `window.__eng`) is always there: `ST`, `CTL`, `scene`, `SUB`, `p`, `YOU`, plus `cost` / `dts` (render ms and frame gaps). Scenes-a adds `rocks()`, `tasks()`, `frames()`, `chips()` for tap tests.
- Short quote steps: fixed. A step turns on when its card top is at or above `max(.84H, T + 1)` (max, not min: a short quote sticks below .84H, so min would never fire). rocks/1 now shows the crowd (B: the hand-off is live).
- Touch tooltips no longer follow you into the next scene or sub-step.

## Requests for C
- `.step.quote blockquote.q` needs `position: sticky` like `.card` (the engine sets its `top` in px, same as cards). The engine finds a step's placement box as `.card`, else `blockquote.q`, else `blockquote`.
- The engine no longer sets `min-height` on steps; step heights are all yours (MOTION section 4).

## For B
- `sub` is the 5th argument of `layout` and `tick`, the 6th of `under`, `draw`, `over` (their 5th was already `el`). The global `SUB` is the same.
- `crowdXY(st, j)` in scenes-a.js gives the position of crowd dot `j` (0..199, pool id `200 + j`) as rocks leaves it on its quote step. Use it for `find`'s opening state for a match cut. You sit at `crowdYou(st)` (left edge, vertical middle).
- `googly(x, y, R, look, a)` draws a googly eye anywhere; `put(..., {eye, look})` puts one on a pool dot (radius = dot r * eye).
- `quiet()` returns `{c, a}` for quiet dots (rule in light, p1 at 42% in dark). `mix(c1, c2, k)` returns an RGB array.
- `PULL` keeps `geo`, `pos`, `tick`, `draw`, `hit`, `longest`, `reset`. Names now come from `DATA.tasks`; no "illustrative" text anywhere.

## Round 1 summary (Builder A)

### Built
- **Engine** (`src/engine.js`): DATA block, `usd`, `usdM` and the minute constants are gone. New `placeCards` and `stage` use the MOTION 4 numbers, read from C's `#probe .p-under/.p-gut/.p-ctl`. The stage minimum is 300 / 430 / 470 and the card yields. Quote steps are placed by their blockquote. `CTL` reserved zone is ignored by hit, tap and drag. Sub-steps: `SUB`, `PSUB`, `SUBEL`, no re-enter, and the stage eases between sub cards. Also new: `spring()` (k 170, c 12), `put(..., {eye, look})`, `googly()`, `drag` hook (touch captures only after start returns true plus a 6px sideways move or a 220ms hold; more than 12px vertical first cancels), `crop(rect, k, {from, inside})` with a dithered wipe, `fits()`, `?debug=stage`, `quiet()`, `mix()`, `themechange` listener and `window.EEAAO`.
- **hero**: 144 bit dots, you in the hole, tooltips.
- **all/0**: 11 chips (pills plus dot clusters; 100 dots split by largest remainder 17/17/17/9/8/8/8/4/4/4/4). The gas is simulated (spring homes, collisions, walls) and fuses into a 100-dot ring with gaps. Fill encodes the number of sources (on-field solid = 4, bit = 2, hollow = 1) and a legend sits in the hole. On desktop the rim labels are ticks with de-collision; phones get 6 labelled chips and tooltips. Tapping a chip bounces it. The fuse is time-driven (from 1.5s to 4.5s), because C's step is not `.tall`; it is scrub-driven if the step becomes tall.
- **all/1**: the colour drains and the gaps close. 8 dots light, then 17, with Mono ticks at exactly 7.5% and 17.3% ("2002: 7.5%"). Then you drop on a spring (k 120, c 7) at 3s with a ripple. The tooltip gives both figures, "about 1 in 13 / 1 in 6" and the source. If the stat is null, only the drain and the drop run.
- **tabs**: the 100 ring dots shrink 150 → 75 → 47 s, each size labelled with the data's period, and earlier sizes stay as dashed ghosts. At 3.9s you split into six slivers (r/√6), and the ring dots become dotted tethers. Hover (mouse), tap (touch) or button focus/click gathers all six onto one task while the others dim. A timer bar runs 0 to 60 s with a 47 s tick ("47 s: average on one screen"). `#tabs-out` gets "You stayed X s." and buttons carry `aria-pressed`. PULL is kept for B with names from `DATA.tasks`.
- **jump**: 4 frames, name in Geist 700 (24 / 20px) with the ratio in Mono 13 muted, plus a strip of 100 dots with 47 hollow. Scrub: the camera pushes into your frame (p .1 to .26), then page jumps at .3 / .45 / .6 / .75 (grid, sunflower, scanlines, scatter). Desktop does this with the engine page crop and a dithered wipe. Phones re-crop the one frame in place, with pips. At .84 to .9 it eases back to the four frames with you in Everyday life. `body.dataset.lost` is set for 300ms per jump. The button or a tap jumps, and after 4s idle the dot wanders. Sub 1 holds the end state.
- **rocks**: 510 dots drain into two lumpy rocks on a horizon, and you sit beside them. Taps or `#rocks-btn` add googly eyes (spring pop), and a third tap scoots the rock; pupils follow the mouse. Sub 1 pulls back to 200 crowd dots (`crowdXY`, ids 200..399), and the rocks collapse into two of them, a match cut to B's `find` (checked).

### Measured
- `tools/measure.py` passes at all three sizes for every A card. For example, the space under is 63.3 against a 63.0 target at 1440, 41.8 against 42.2 at 390 and 31.8 against 32.0 at 360, and the gutter is 40 / 28. Console is clean at every size, theme and motion setting.
- Render cost per frame (engine render, ms; median / p95 / worst):

| scene | 390x844 | 1440x900 |
|---|---|---|
| all/0 | 0.5 / 2.6 / 8.4 | 0.5 / 1.6 / 7.1 |
| all/1 | 0.4 / 1.1 / 4.0 | 0.5 / 1.7 / 10.4 |
| tabs | 0.5 / 2.1 / 5.6 | 0.5 / 3.1 / 15.8 |
| jump scrub | 0.6 / 1.0 / 11.2 | 0.9 / 3.8 / 6.9 |

  The median frame gap is 16.7ms everywhere.
- Touch (CDP touch events, 390x844): a vertical swipe on the canvas scrolls 205px in every A step, both quick and after a 400ms hold.
- Keyboard: Tab walks the 6 tasks, then `#jump-btn`, then `#rocks-btn`, each with a 3px focus ring. Enter and Space work and the live regions update.
- Theme: setting `data-theme` mid-jump and mid-tabs repaints within 150ms.

### Known issues / for the Director
- **Headless Chrome crashes on the second click of the site theme toggle** (`startViewTransition` in theme-head). The v1 page crashes the same way, so it is environment, not page code. Toggle tests set `data-theme` directly. (For C / site.)
- The jump rest state (four frames) is only p < .1 and p > .9 of the tall step; most of the card's reading time is the page jumping. Shorten or lengthen by moving `J_PUSH` / `J_AT`.
- `all/0` is not `.tall`, so the fuse runs on time; a fast reader sees it complete quickly as sub 1 forces the ring.
- Under reduced motion the jump button still draws a faint dotted hop trail (static).
- Nothing slipped: the phone in-place re-crop, the per-universe re-forms and the rocks scoot are all in.

### Screenshots (`shots/r1/a/`)
- `final/<size>-<theme>/`: six passes (1440x900, 390x844, 360x640 in light and dark), with contact sheets `sheet_*.png`. They cover every step at rest; all/0 at 1.2s, 3.0s and 6.0s (the step is not tall); all/1 at 1.5s, 2.6s and 5.2s; tabs in rings, split and gather; jump at p 0, .2, .45, .48 (wipe), .6, .95 and its quote; rocks after 1, 2 and 3 taps; and the rocks quote.
- `final/rm-390x844-light/`, `final/rm-1440x900-dark/`: reduced motion, with each button pressed.
- `final/debug/`: `?debug=stage` at three sizes. `jump/`: a fine jump scrub in dark. `tips/`: tooltips at 360 and 1440. `inter/`: keyboard and theme. Tools are in `_tools/` (passA, perfA, touch, scroll, hover, jumpscrub, theme).

## Round 2 summary (Builder A)

### Must-fixes from REVIEW-1
- **A1 Jump:** the four named frames are now the resting state for p < .2 and p >= .85. After that comes the push (.2 to .3), jumps at .36 / .48 / .6 / .72, and the way back (.78 to .85). During the push the dots already gather into the first universe's pattern, a grid in your frame, so there is no empty stretch and all 144 dots stay visible. The universe forms are grid, sunflower, scanlines, rings and scatter. Phones rest on a 2 by 2 grid of named frames (name 16px, ratio 13px; each row is packed by its own widths). From the push on, phones switch to the one frame re-cropping in place, with pips.
- **A2 Tabs announcements:** `#tabs-out` now says "All of you on Taxes." when a task is chosen and "You stayed N s." on every release. That covers a second click, choosing another task ("You stayed 1.2 s. All of you on Joy."), blur, the pointer leaving a canvas task, and leaving the scene. The task buttons are now real toggles (`aria-pressed`); focus alone no longer selects. `tools/kbd.py` reports 0 problems.
- **A3 Tabs presence:** the tethers are `muted` at 72%, with the tugging or chosen one in `ink`. The ghost rings are `muted` at 63%. Slivers are at least 5px on desktop and 4px on phones, and the gathered dot is 10 to 13px. While idle, each sliver tugs toward its task on a slow, soft spring with a sideways wobble, and one task pulls harder for 0.9 to 1.8 s at a time. Under reduced motion it stays still.
- **A4 Card 2:** 2002 lights by 0.65 s and 2022 by 1.6 s, and you land at about 2.1 s (k 170, c 12). Arriving from below shows the final state at once.

### Nice-to-haves
- A5: `all` sub 0 now scrubs, since C made the step tall: the fuse follows p from .08 to .7.
- A6: on desktop, a cut with a lower edge (2:1, 2.39:1, 1.85:1) now ends at the gutter line instead of running through the card; 4:3 is full height.
- A7: the strip caption now reads "47 of 100 moments, the mind is somewhere else", or "47 of 100 moments: mind elsewhere" on phones.
- A8: reduced motion no longer draws hop trails.

### Checks
- `tools/measure.py` passes, `tools/kbd.py` reports 0 problems, and the console is clean in all eight passes.
- Touch swipes scroll in all 9 A steps.
- Render cost at 390x844, median / worst: all/0 0.5 / 6.9 ms, all/1 0.4 / 9.0, tabs 0.5 / 8.2, jump 0.8 / 9.1.

### Screenshots (`shots/r2/a/`)
- `final/<size>-<theme>/`: six passes, each with a sheet. They cover all at p .1, .3 and .7; all/1 at 0.7 s, 1.4 s and 2.8 s; tabs rings, split and gather; jump at p 0, .15, .3, .45, .6, .95 and its quote; rocks after taps; and the rocks quote.
- `final/rm-*`: reduced motion. `final/debug/`: `?debug=stage` at three sizes.
- `jump/`: an engine-p scrub at 1440 light, 390 light and 360 dark; the before shots are in `shots/r1/a/jump/` and `shots/review1/`. `t1/`: the first phone pass of this round.

### Open
- At 360x640 the phone 2 by 2 frames are small (16px names fit, but tight).
- The 4:3 cut on desktop is full height, so its card sits on the field, as before.

## Round 3 summary (Builder A, layout only)
- **A1, the 86px rule:** cards and quotes are placed at `top = max(floor, H - height - 86)` plus the safe-area inset. The value is the larger of C's `--under` (read through the probe) and 86. The gutter to the stage is still 28 / 40px. The stage minimum is now 246px at 360x640, about 370px at 390x844 and 0.49H on desktop, and the card yields before the stage goes below it. Measured under-space is 85.6 to 86.4 at every size, and `measure.py` reports "all measured cards pass".
- **A2:** `CTL` is now an empty rect and `inCTL()` always returns false, so hit, tap and drag no longer skip a corner. `?debug=stage` no longer draws it.
- **A3, rail clearance:** the stage now stays 50px clear of the right edge on desktop and tablet and 26px on phones; scenes follow the stage. Three things still reached the rail and are fixed:
  - Rocks: the pair plus you now fit inside the stage. This was the canvas ink `measure.py` found in the rail strip at 390 and 360.
  - Phone 2 by 2 jump frames: each cell is now at least as wide as its name, so names no longer run together at 360x640 ("MemoriesEveryday life" before).
  - Tabs: labels on the same side of the ellipse are pushed apart and stay inside the stage ("The party" / "A customer's laundry" collided at 360).
- **A4:** the phone frame rows have 8px more between them, and the ratio sits 22px under the name.
- **Checks:** console clean in 8 passes (six sizes and themes, plus reduced motion at 390 light and 1440 dark); touch scroll ok in 9 of 9 steps.
- **Screenshots** (`shots/r3/a/`, with the real arrow and rail from `test.html`):
  - `final2/<size>-<theme>/` (sheets inside) and `final2/rm-*`.
  - `final/debug/` for `?debug=stage` (from the run before the rocks, frame-name and label fixes).
  - Before and after: `final/` (first run), `fix/`, `fix2/`, `fix3/tabs.png`.
- **Open:** at 360x640 the jump and rocks cards (214 to 217px) leave a 247 to 250px stage. Every A scene reads there, but the phone frames are small.

## Round 4 summary (Builder A, REVIEW-3)
- **A1 `all`:** one step. The chips (pills plus dot clusters, 100 dots by largest remainder) drift in from the hero ring like a gas, settle into a loose staggered grid, and keep a little idle motion. They never fuse. One grid cell holds you (tooltip "That's you. More exactly, your attention."). Tapping a chip bounces it, and hover or tap on any of the 11 shows the genre and which sites use it; phones label six chips and the other five answer by tooltip. The fuse, the ring, the legend, the drain, the meditation arc and the drop are deleted, and nothing references `DATA.real.meditation`.
- **A2 `tabs`:** v1's pull is ported. `PULL` drives the yellow dot between the six tasks on springs, a pointer near a task pulls harder, and the trail is back. A quiet 144-dot ring stays in the background. The readout "Longest on one thing" sits inside the ring on a halo, with "average on a screen: 47 s" under it only where it fits (desktop and 390; dropped at 360). Slivers, rings, gather and the timer bar are gone.
  - Task buttons: focus or press makes that task win ("Joy wins the pull."); blur or Escape reports "Longest on one thing: N s." `kbd.py` passes for all six.
  - `PULL` additions: `key` (a forced task) and `labels()`, which pushes overlapping task labels apart and keeps them off the readout. B's `here` gets the label fix for free.
- **A3 `jump`:** static. Four frames with their icons, name in Geist 700 (24 / 20 / 16px) and ratio in Mono 13 grey; phones keep the 2 by 2 grid. The dot hops every 3 s when idle, on a frame tap and on `#jump-btn`. The strip shows 47 of 100. The scene ignores `p`. The push, the per-universe forms, `data-lost` and the phone re-crop are deleted. **`crop()` stays in the engine, unused.**
- **A4 `rocks`:** the eyes pop on as the rocks settle (1.15 s, staggered). A "hahaha" bubble sits over the small rock: rounded box, 2px ink outline, card fill, tail toward the rock, Geist 700 at 17 / 20px. It pops at 2.25 s and wobbles every 3 to 5 s. Under reduced motion both are there from the start. A tap makes a rock hop, and every third hop scoots it. `#rocks-btn` ("Make a rock hop", C's label) alternates rocks and announces "The big rock hops." On the quote step the bubble fades first, then the pull-back to the crowd runs as before.
- **A5 part openers:** the next scene now arrives once an opener's top is above 40% of the screen, so it is at rest when the opener fills the screen. `.on` now marks only the card that has really arrived; before, the engine set it on the next step while the opener was centred, which made the shared arrow skip the card after each opener. Arrow walk on the site build at 1440, 390 and 360: every step and every opener is a stop, in order, with no partial opener on screen at any stop (`shots/r4/a/arrow/`, `notes/n6_*`).
- **A6 engine:**
  - (a) `dither()` quantises `rgb()` keys to steps of 8 per channel and clears the cache past 256 patterns.
  - (b) `EEAAO.perf[scene] = {n, layout, draw, worst}` gives totals in ms, splitting layout from drawing.
  - (c) `scrollToP(scene, p, behavior)` (also `EEAAO.scrollToP`) lands exactly on the requested p (.25, .5 and .8 asked for, the same read back) at all sizes.
- **A7:** dead code removed. The header comment is updated (parts, `scrollToP`, perf, `crop` unused). `framesGeo` is memoised: `restXY` was calling it once per dot, a phone hotspot.
- **Checks:**
  - Console clean in 7 passes (six sizes and themes, plus reduced motion at 390 light).
  - `measure.py`: all cards pass. Touch swipes scroll in all 7 A steps.
  - `tools/perf.py`, 4x throttle at 390x844 on the site build: median frame gap 16.7ms in `all`, `tabs`, `jump` and `rocks`, scrub and rest.
- **Screenshots** (`shots/r4/a/`):
  - `final/<size>-<theme>/` with sheets, and `final/rm-390x844-light/`.
  - `notes/` holds before and after pairs: n2 genres, n3 tabs, n4 jump and n5 rocks at 1440 and 390, n6 part stops at 360.
  - `arrow/` (walks), `fix/tabs_sheet3.png` (labels over time).
  - The round 3 source is kept as `scenes-a.r3.js.txt`.
- **Open / for C:** the jump twin should no longer mention page jumps; the rocks twin should mention the eyes, the bubble and that a tap makes a rock hop. At 360, `tabs` drops the 47 s line from the canvas, so the card carries it alone.

## Round 5 summary (Builder A)
- **Part openers removed from the engine:** the `PARTS` list and its early scene switch are gone. Scenes now change only when the next card crosses 84% of the screen, and `.on` marks that same step, which the shared arrow reads. No scene of mine used the openers otherwise: there was no colour wash and no stage or timing hook.
- **First card:** without "Hi there!" it reads cleanly ("*Everything Everywhere All at Once* is a kung fu comedy... so let's walk through a few of my favorite themes."). The chips and the yellow dot sit above it at every size.
- **Arrow walk on the site build** (`/tmp/assemble_v2.py`) at 1440x900 light, 390x844 dark and 360x640 light: 20 stops, card to card in order, from `all` through `end/1`. There are no gaps and no purple band between cards, and the field only shows on the field scenes. After the last card the arrow hides itself; the walk stops there. No page errors. Screenshots are in `shots/r5/a/arrow/`, with sheets.
- **For C:**
  - At 1440x900, on the first arrow stop (`all`), the hero's "By Aaron Yan" line is still visible at the top of the screen, over the chips (`arrow_00_1440x900_light.png`).
  - The rocks' "hahaha" bubble pops 2.25 s after the scene starts, so an arrow arrival (about 1.7 s) can catch the eyes before the bubble.
