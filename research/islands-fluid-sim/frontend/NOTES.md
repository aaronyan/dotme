# Front end, round 1

Files: `picture.js` (542 lines), `sim-stub.js` (91), `site/` (copy of the built site: index.html, aaron.jpg, icons), `frontend/verify.py` (the checks), `frontend/touch.py` (touch checks), `frontend/shots/` (every screenshot and `results*.json`). Helper scripts I used while tuning: `frontend/smoke.py`, `split.py`, `taskcost.py`, `vortseq.py`. `frontend/tmp/` is scratch.

Run everything: `python3 frontend/verify.py` (about 4 minutes), or a part with `--only shots,seq,cursor,perf,warm,idle,reduced,land,layout,errors,resize,theme,grep`. Add `--sim stub` to run against the stub.

All numbers below are against the real `sim.js` as of 14:22 unless marked stub.

## A big caveat on the timing numbers

This box has 2 cores and the physics engineer was running node benchmarks and browsers at the same time (load average 5 to 6 during most of my runs). Frame times swing by 2x or more from run to run because of that. I give the cleanest run I got (load about 2) and the latest contaminated run side by side. Please rerun `verify.py --only perf,warm` on a quiet machine before judging the budgets.

## Against the acceptance list

| # | Criterion | Result |
|---|---|---|
| 1 | Screenshots light and dark at 1440 (2x), 1100, 1024, 390 | Done. `shots/fold-{w}-{light,dark}.png` (viewport) and `shots/isles-{w}-{light,dark}.png` (element) |
| 2 | 8 element shots over 12 s at 1440 and 390 | Done. `shots/seq-1440-0..7.png`, `shots/seq-390-0..7.png`. Frame 0 is caught mid fade in |
| 3 | Cursor sweep across the lee of Maui over 1.5 s, shots during and 1, 3, 10 s after, resting cursor after 5 s | Done. `shots/cursor-during-1.png`, `cursor-during-2.png` (and `-marked` with the sweep line), `cursor-after-1s/3s/10s.png`, `cursor-rest-5s.png` (and `-marked` with the 22 px rock). Measured: after 2 s of rest no tracer is within 21 px of the pointer (9 were within 20 px before). Fastest mark during cursor play: 3.55 x free stream (cap is 4) |
| 4 | Frame time, median and p95 over 300 frames (picture.js frame: sim steps + advection + draw) | Clean run: 1440 1x **3.9 / 5.5 ms**, 1440 4x **11.8 / 21.4 ms** (adaptive step cut kicked in, 1.62 steps per frame), 390 1x **2.5 / 4.1**, 390 4x **8.2 / 13.9**. Latest loaded run: 1440 1x 3.6 / 7.8, 1440 4x 11.7 / 44.9 (cut and half), 390 1x 2.1 / 3.5, 390 4x 13.1 / 27.5. Budget 4 / 8 and 14 / 24: inside on the clean run, 1440 4x p95 misses under load. My share is small: tracers 0.6 ms + draw 0.6 ms at 1440 1x (1.9 + 1.4 at 4x); the solver is 75 to 85 percent of every frame |
| 5 | Idle: off screen and hidden tab, 0 frames in 2 s, then resumes | rAF callbacks in 2 s: on screen 114, scrolled off **0**, scrolled back 76, hidden **0**, shown again 121 (61 drawn frames, 30 fps). Hidden is simulated by overriding `document.hidden` and firing `visibilitychange`, since headless tabs never hide |
| 6 | Reduced motion: one still with developed wakes, 0 frames | 1440 and 390: 0 rAF callbacks in total, 0 frames, element screenshot byte identical after 2 s, 1795 and 1003 marks in the still. `shots/reduced-1440.png`, `reduced-390.png` |
| 7 | No tracer in land or within 1.5 px of a coast, 20 samples, exact polygons; one yellow dot | 1440: closest **2.34 px**, 0 within 1.5 px, 0 inside. 390: closest **2.32 px**, 0, 0. Exactly 1 you dot in every sample |
| 8 | Variant over control, mean over 10 s, 1.06 to 1.18 | 1440 **1.117** (range 1.085 to 1.143), 390 **1.110** (1.059 to 1.163) |
| 9 | No horizontal scroll 320 to 1460 by 20; `.isles` box identical | 0 widths overflow. `.isles` box identical to the current site at every one of those 58 widths, including 1440 (500 x 486.33), 1100 (280 x 448.73), 1024 (921.63 x 410), 390 (358 x 214.8) |
| 10 | No page or console errors; no long task over 50 ms after load | 0 errors in the default page, `?sim=stub`, `?trail=1`, `?debug=1`, `?debug=vort`, and through a cursor, a theme flip and two resizes. Long tasks after load at 1x: **none** (1440 and 390). At 4x throttle there are some: see below |
| 11 | grep: no dashes, no `light-dark(`, no hex | `picture.js`, `sim-stub.js`, `sim.js`, the changed lines of `site/index.html`: 0, 0, 0 |

Other numbers:

- Marks in the box: 1440 about 1,660 visible (1,800 in the pool, counting the 12 px margin), 390 about 830, 1024 about 2,230 (thinned to stay under the 2,400 cap).
- Warm up (clean run): 1440 434 ms CPU over 628 ms wall, 390 331 ms CPU over 475 ms. Loaded run: 1149 and 819. Of that, the tracers riding along cost about 100 ms at 1440; the rest is `sim.warm`.
- Layout is split into three tasks so none is long: land 11 to 13 ms (paints at once), coast grid plus streams 18 ms, `IslesFlow.create` under 1 ms (the latest sim defers its setup into `warm`). The one long task before `load` at 1x (53 to 120 ms depending on the run) is the page's own script and style work plus my land task, before `load`.
- Free stream speed: `uInf x stepsPerSec` is exactly 26 px/s (desktop) and 20 (phone), but sampled inside the box at the windward corner it is **21 px/s** at 1440 and 16.6 at 390, and 35 to 40 px/s along the bottom and left edges. The island chain blocks a lot of the padded domain, so the water slows on the way in and speeds up around it. That is the physics engineer's call; I only report it.
- Touch (`frontend/touch.py`, `shots/results-touch.json`, mobile emulation at 390): a tap holds the rock at k = 0.25 for 0.6 s, eased to 0 by 0.9 s; a sideways drag moves the rock with the finger (velocity capped at 2.2 U) and does not scroll; a vertical drag starting on the picture scrolls the page by 135 px. `touch-action: pan-y pinch-zoom`, so pinch zoom still works over the picture.
- Theme: the canvas repaints on `themechange` while the loop is paused (pixel colours change with no frame running).
- Resize 1440 to 1100 to 390: one rebuild each, the land is on screen 250 ms after the resize while the sea warms (`shots/resize-1100-during-warm.png`, `resize-1100-after.png`).

### Long tasks under 4x throttling

Warm up at 4x: 1440 3.2 s CPU over 9.5 s wall, 390 1.4 s over 2.5 s (loaded machine). Some single warm slices pass 50 ms (57 to 284 ms). My slice asks `sim.warm(5)` and then advects for at most 7 ms, so the overshoots come from inside `sim.warm` (most likely its upsample and setup steps, which are not sliced). Flagged for the physics engineer. Once running, at 4x the whole frame task (my frame plus the browser's paint and composite) is 30 to 100 ms, so it shows up as long tasks; the page's other rAF loop (the story card previews already run at 60 Hz on the current site) is part of that.

## What I built, and choices that differ from the brief

- **Loading.** `site/index.html` loads `../sim.js`, `../sim-stub.js`, `../picture.js`. The stub only defines `window.IslesFlowStub`; `picture.js` uses it when the URL has `?sim=stub` (or when there is no `IslesFlow` at all). This avoids `document.write` for the switch. At ship time only `sim.js` and `picture.js` get inlined.
- **Layout and land** are the old code, line for line, rendered once into an offscreen canvas and `drawImage`d each frame over the sea, then you on top (the old draw order).
- **Tracer pool**: fixed typed arrays, dense with swap removal instead of a free list. No allocation per frame either way, and the loops stay tight.
- **Drawing**: direct `rect` and `arc` into one path per kind (two fills a frame, plus you). No Path2D per frame. Fades shrink the mark; under 0.35 of full size it is not drawn. The 300 ms sea fade in is a `globalAlpha` multiplier on the two fills, so batching holds.
- **Streams**: emitters where each straight stream line enters the box grown by 12 px. Emission counts distance at the local flow speed at the emitter, so marks are `along` apart in the free stream; plus or minus 15 percent in time, 1 px across. B1 dither for the thin streams.
- **Full or trickle by pairs.** Brief says about half the streams run full. I pick full or trickle per control and variant pair, not per stream, so both arms get the same share of full streams. Without that the 390 ratio wandered to 1.24.
- **Shear layer streams run full.** Any pair whose line passes the flank of the Big Island or Maui (0.5 to 1.4 radii off centre) runs full, because those are the streams that roll up into the eddies, and a dashed trickle there reads as noise. That adds about 8 full streams at 1440.
- **Density.** About one mark per 150 px squared of sea, scaled by z squared on small maps (that is what hits 700 to 900 on a phone), and never past 85 percent of the 2,400 cap. To get there with half the streams full, the full streams are dithered down a little (p about 0.75 at 1440) and the trickles sit at about 0.1.
- **Drifters.** Floor raised from a quarter to 0.4 of the open sea bin mean, capped at 10 percent of the expected count. In practice 25 to 40 drifters at 1440; they leave the lee fairly fast.
- **The yellow dot** is a single object outside the pool (not a pool slot), so there is always exactly one. It restarts at map (4420, 1080) plus or minus 10 px across the wind when warm up ends, when it leaves the box, ages out, or sits nearly still for 12 s.
- **Pointer**: listeners on `window`, passive. Rock velocity = pointer displacement per solver step, smoothed, capped at 2.2 U. k = 0.25 while over the picture, eased to 0 over 300 ms after it leaves, then one `push(..., 0)` to clear. The outward nudge on marks scales with k.
- **Adaptive**: EMA of frame cost over 10 frames; over 10 ms for 30 frames cuts steps per second by a quarter (floor 30, one per frame), then over 16 ms for 30 frames halves the pool and thins the streams by half. Never back up.
- **Hooks**: `window.__isles.perf()`, `.split()`, `.resetPerf()`, `.tracers()`, `.polys()`, `.sim()`. They are always present (cheap); the HUD shows only with `?debug=1`. `?debug=vort` draws the solver's vorticity under the marks.

## What still bothers me

1. **The lee does not yet read as eddies in a still, most of the time.** Against the stub (smooth analytic flow) the streams are clean and the wake reads at once (`frontend/tmp/smoke_simstub1440.png`). Against the current `sim.js` the upwind third is clean, the Big Island leaves a clear empty bay, and in some frames the lower left shows two big round eddies drawn by the streams (`shots/variant-trail-1440.png`, `shots/seq-1440-*.png`). But much of the time the water south and west of the Big Island looks like a busy scatter rather than slow rolls. My tracers follow the field faithfully, so I think this is the flow: small scale unsteadiness in the long shear layers. The vorticity view (`?debug=vort`) shows long straight shear layers off both flanks of the Big Island and little shedding inside the box. I would rather not hide it with tracer tricks. Once the solver settles I will retune: trickle level, jitter (15 percent makes the windward streams look ragged next to the old picture), drifter floor.
2. **The solver dominates the frame** (2.8 to 3.4 ms of a 3.6 to 3.9 ms desktop frame), and its warm up has unsliced chunks over 50 ms under throttling.
3. **Free stream inside the box is 21 px/s, not 26**, and edges run up to 40 px/s. Reads fine, but it is not the brief's number.
4. The whole frame task at 4x throttle is long because of the browser's paint and the page's other rAF loop, which my 14 ms budget does not count.
5. The resting cursor makes a clean 22 px hole, but the little wake behind it is faint.

## Draft for BUILDING.md, "Homepage islands picture"

Beside the bio on the homepage is a small live picture of Hawaii in an A/B test, drawn in bits on one canvas. The sea is traffic: every mark is a visitor riding the trade wind in from the east northeast. Streams alternate between control (small squares) and the variant (small dots, a few more of them, since it converts a little better). The eight islands are stippled from real coastlines in green (`--money-shade`), every dot the same size, with a thin gap at each contour line and a deeper tone above 900 m, so the volcanoes show as rings. One yellow dot is you, in the variant, on your way in.

The water is a real fluid simulation, small enough to run in the page. It's a lattice Boltzmann solver (`sim.js`): the wind blows in from the right, bends around every coast, speeds up through the channels, and curls into slow eddies behind the Big Island and Maui. Tall islands block the wind and low ones barely do, like the real trade wind inversion around 2,000 m (sources: NASA Earth Observatory, "Little Islands, Big Wake"; University of Hawaii Geography 101 on local winds; NOAA National Weather Service Honolulu). The marks are released from fixed spots along the windward edges, like smoke from a wire in a wind tunnel, so the streams roll up wherever the water does. A dot takes about 20 seconds to cross the picture. It's meant to look calm at a glance and alive when you look.

Move a cursor through it and it acts like a hand in the water: the streams part around it, and a moving cursor drags some water along and leaves a little swirl behind. On a phone, a tap does the same for half a second, and a sideways drag stirs. Scrolling always stays yours. With reduced motion on it is a still picture.

How it's built:

- `tools/home_islands.py` holds the island outlines (Natural Earth 1:10m, public domain) and the high points, and writes the canvas and a small block of JSON between the `<!--ISLES-->` markers in `src/home/index.tpl.html`. Nothing is fetched when the page loads.
- Two scripts follow the intro: the solver (`IslesFlow`) and the picture (layout, land, the marks, the cursor, the lifecycle). The numbers at the top of each set the look and feel.
- When the page loads, the land paints at once, the solver warms up in small slices so the page never stalls, and the sea fades in with its wakes already formed.
- It runs at 30 frames a second, only while the picture is on screen and the tab is visible. A slow machine first gets fewer solver steps, then fewer marks.
- Layout: from 1100px wide it is the intro's second column, from the top of the heading to the last line of the bio. Narrower, it is a 5:3 band (at most 410px tall) under the bio.
- Colours come from theme tokens only (`--muted`, `--impact-shade`, `--money-shade`, `--you`, `--ink`), read at paint time, and it repaints on `themechange` and when the system colour scheme changes.
- The wrapper has `role="img"` and a one sentence label; the canvas is hidden from assistive tech. It's hidden in print and in forced colours. Without JavaScript the space is simply empty.
- For checking: `?debug=1` shows frame times and counts, `?debug=vort` shows the swirl in the water, `?trail=1` gives each mark a short tail, `?sim=stub` swaps in a fake flow.
