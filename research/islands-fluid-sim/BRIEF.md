# Trade winds over the islands: build brief (round 1)

A real-time fluid simulation, drawn in dots, replaces the static sea in the homepage picture.
Three of us: the director (reviews), the physics engineer (P), the front-end engineer (FE).
Everything happens in `/home/claude/fluid-lab/`. Nobody edits `/home/claude/pkg/aaron-site/`, commits, publishes or touches a remote device.

## 0. Read first (10 minutes)

- `/home/claude/pkg/aaron-site/src/home/index.tpl.html`: `.isles` CSS (lines 81 to 101), the markup and JSON block (line 172), the script (lines 174 to 457).
- `/home/claude/pkg/aaron-site/docs/BUILDING.md`, section "Homepage islands picture". `/home/claude/pkg/aaron-site/DESIGN-SYSTEM.md`.
- Built page: `/home/claude/pkg/aaron-site/site/index.html`. The box is 500 x 486 CSS px at 1440 wide and 358 x 215 at 390 wide.

What Aaron asked for: trade winds over the islands; slight movement of the dots; swirling, wakes, eddies and vortices west of the islands, "some but not a lot of flow separation"; the cursor repels the flow. Read that as: gentle, persistent, readable. Quiet water at a glance, alive when you look. Never chaotic.

## 1. Method (decided)

**D2Q9 lattice Boltzmann, TRT collision (magic parameter 1/4), Float32 typed arrays, two lattices, pull scheme.**
Why: on a 34k cell grid a plain JS kernel measures about 0.9 ms per step here, bounce-back handles the coastlines for free, and vortex shedding comes out of the physics with no vorticity confinement tricks. Stable fluids was rejected: its numerical diffusion kills small wakes at this resolution, and confinement would add the noisy turbulence Aaron does not want. No Web Worker, no WebGL: one inline classic script at ship time.

Decisions:

- **Grid.** Square cells aligned to the screen. Cell size `c = sqrt(W*H / Nvis)` CSS px, rounded to 0.25, with `Nvis` = 15,000 visible cells when the box is 400 px wide or more, 9,000 below that. Desktop comes out near c = 4 (125 x 122 visible), a phone near c = 2.9.
- **Padding.** The simulated domain is bigger than the picture, because the Big Island sits 20 px from the windward edge. Pad the visible box by 40 cells upwind (right), 20 top, 30 left, 30 bottom. Desktop total is about 195 x 172 = 34k cells.
- **Boundaries.** Fully periodic streaming, plus a fringe: in the outer 14 cells of the padded domain, relax every population toward `feq(rho = 1, U_inf)` with a strength that ramps from 0 at the inner edge of the fringe to about 0.3 per step at the outer edge. The fringe drives the wind and erases wakes before they wrap around. No special inlet or outlet code. The fringe is never visible.
- **Wind.** `U_inf` = 0.10 lattice units, pointing along `(-cos 17deg, +sin 17deg)` in screen coordinates (x right, y down): from the east-northeast, bearing about 73 degrees. Let the direction wander slowly by plus or minus 4 degrees and the speed by plus or minus 6 percent (two incommensurate sines, periods around 40 s and 65 s of wall time), applied through the fringe target. The trades are steady but not frozen.
- **Reynolds number.** Set the viscosity from the Big Island: `nu = U_inf * D / Re`, with D its crosswind width in cells (about 26 on desktop) and **Re = 100** to start (tunable 70 to 130). On desktop that is nu near 0.026, tau near 0.58. Maui then lands near Re 55 on its own: a shorter wake that barely sheds. That is the look we want: two or three big slow eddies behind the Big Island, a weaker wobble behind Maui.
- **The inversion (tall islands block, low ones barely do).** All eight islands are impermeable bounce-back land, so no dot can ever cross one. Each island gets `solidity h = clamp((peak - 1000) / 1200, 0, 1)` from its highest peak in the JSON (Hawaii 4207 and Maui 3055 give 1; Kauai 1598 gives 0.5; Molokai 0.43; Oahu 0.18; Lanai, Kahoolawe, Niihau near 0). Around an island with h < 1, raise the local viscosity in a halo: `nu_local = nu * (1 + (1 - h) * B * exp(-(d/L)^2))`, d = distance to that island's coast, L about 0.6 of the island's radius, B about 8 (tune). Local Re drops below 10, so the flow closes behind low islands with no shedding. Kauai keeps a short steady wake. If the halo looks wrong, P may try partial slip instead, and says so in the notes.
- **Channels.** After rasterising, check the nine channels listed in the current script (`chans`): each must keep at least 2 fluid cells open (3 for the Alenuihaha, which is about 10 cells wide on desktop anyway). If not, erode land cells of the lower island there. The channel jets must come from the solver, not be painted on.
- **Safety.** Hard clamp |u| to 0.25 where forcing is applied; if any NaN appears, reset to the warm state. The sim must survive any cursor abuse.

**Time scale.** Free stream dots move about **26 CSS px per second** on desktop (about 20 px/s on a phone): a dot crosses the picture in about 20 s. So the solver runs `stepsPerSec = v / (U_inf * c)`, about 65 steps/s: **2 steps per 30 fps frame**. The Big Island sheds one eddy about every 10 s (full period near 22 s). Slow on purpose.

**Warm-up.** The first sea frame must already show developed wakes. The grid depends on the layout, so we cannot bake a state. Instead:
1. Land paints at once (FE).
2. P warms up on a half resolution grid (a quarter of the cells, twice the time per step, same Re): about 1,000 coarse steps, started from uniform flow plus a small asymmetric kick behind the Big Island and Maui so shedding starts in the first period.
3. Upsample u and rho to the full grid as equilibrium, then run about 100 full steps to settle.
4. All of this is sliced: `warm(budgetMs)` does at most that much work and returns. FE calls it from idle callbacks or timeouts in slices of 8 ms or less, advecting the tracers along as it goes so the streams are already rolled up, then fades the sea in over 300 ms.
Budget: 500 ms of total CPU on desktop without throttling, no task longer than 50 ms, ever.

## 2. The dots

Passive tracers. The picture keeps its idea: the sea is traffic, every mark a visitor riding the trade wind in.

- **Streaklines, not a random scatter.** Uniform random tracers in an incompressible flow stay uniform and show nothing in a still. So tracers are released from fixed emitters along the windward sides, one emitter per stream, like smoke wires. Streams roll up in the wakes and the eddies read at a glance, even in a screenshot.
- **Streams.** As now: parallel streams `across` = 13z px apart, alternating control and variant, marks `along` = 7z px apart at free stream speed (`z` is the existing small-map scale factor). An emitter sits where its stream's straight line enters the box grown by 12 px. About half the streams run full and the rest are a trickle, dithered with the existing `B1` order so a thin stream reads as dashes. Add a little jitter (plus or minus 15 percent in time, 1 px across).
- **A/B.** Control: small squares, `--muted`. Variant: small dots, `--impact-shade`, emitting at **1.12 times** the control rate. Same sizes as now (half side 1.3z, radius 1.5z).
- **Advection.** RK2 midpoint through `sim.sample`, once per frame with the frame's step count. Positions in CSS px, Float32Arrays, a fixed pool with a free list. No allocation per frame.
- **Never on land.** FE bakes a coast distance grid at layout (signed distance from the existing `coast()`, 2 px resolution, bilinear lookup). After each move, a tracer closer than 2.5 px to a coast (or inside) is moved straight out along the gradient to 2.5 px. Check with the exact polygon test in the verification script, not the grid.
- **Life.** A tracer dies when it leaves the box grown by 12 px, or at 75 s of age (dots stuck in a stagnation point must not pile up forever). Birth and death are a size ease over 400 ms, not a pop.
- **The lee is never empty.** Count tracers on a coarse grid (20 px bins). Each frame, try a few spawns in sea bins holding fewer than 1 tracer where the eight neighbours average under a floor (start with a quarter of the open sea mean). These drifters are what you watch circling in an eddy. Keep them to about 10 percent of the pool.
- **Counts.** About one sea mark per 150 px squared of sea. Targets: 1,400 to 1,800 at 1440 wide, 700 to 900 on a phone, hard cap 2,400 (the wide band at 1024).
- **You.** Exactly one yellow dot, `--you` with the `--ink` ring, radius 2.6 max(0.9, z), drawn last. It is a variant tracer. It starts at map point (4420, 1080), upwind of Maui, rides the flow, and when it leaves the box, ages out or sits nearly still for 12 s, it eases out and starts again there (plus or minus 10 px across the wind). In the warm state it should be in view and in open water.

## 3. Interaction

One mechanism, two layers, so it is both instant and physical.

- **In the solver: a soft rock that moves with the pointer.** `sim.push(x, y, vx, vy, r, k)` relaxes the fluid inside a Gaussian of radius r toward the velocity (vx, vy), with strength k per step at the centre (Brinkman penalty). FE calls it every frame while the pointer is over the picture: r = 22 px, k = 0.25, target velocity = the pointer's velocity clamped to 2.2 U_inf (so 0 when it rests). A resting cursor is a small round island: the streams split around it and a little wake forms downwind. A moving cursor drags water with it and sheds a vortex pair that drifts off west. When the pointer leaves, k eases to 0 over 300 ms.
- **On the tracers: a direct nudge.** The flow moves at 26 px/s, so the solver alone feels laggy. Tracers within 26 px of the pointer also get an outward radial velocity, up to 60 px/s at the centre, falling as (1 - d/26) squared. Dots never sit under the pointer. Land rule still applies.
- **Touch.** A tap is the same soft rock held for 600 ms, then eased out. A horizontal drag stirs. Use passive listeners only, never `preventDefault`. For coarse pointers the canvas may take `pointer-events:auto` with `touch-action:pan-y` so a sideways drag reaches us and vertical scrolling stays the browser's. Scrolling is never hijacked.
- **Feel.** Felt, not violent. The picture is back to normal within about 10 s of the pointer leaving. No tracer ever moves faster than 4 times the free stream.
- The yellow dot gets pushed like any other. That is the point.

## 4. Performance and lifecycle

- **30 fps** sim and render, driven by `requestAnimationFrame` with a time accumulator (skip alternate frames on 60 Hz, steps owed = elapsed x stepsPerSec, capped at 4 per frame, no spiral).
- **Frame budget** (sim steps + advection + draw, median over 300 frames): **under 4 ms** on desktop at 1440, **under 14 ms with 4x CPU throttling**, p95 under 8 ms and 24 ms. Same limits at 390.
- **Adaptive.** If the moving average passes 10 ms for 30 frames, cut stepsPerSec by a quarter (floor: 1 step per frame). If it still passes 16 ms, halve the tracer pool. Never raise quality again in the same page view.
- **Pause.** No frames at all when the picture is off screen (IntersectionObserver), the tab is hidden (`visibilitychange`), or the box has no size. Resume without a time jump.
- **Reduced motion.** Warm up, draw one still frame, stop. No rAF, no pointer listeners. Follow changes to the media query live, like the current script.
- **Memory.** Typed arrays allocated at layout only. No allocations in the frame loop (no closures, arrays or objects created per frame; reuse Path2D only if measured cheaper than direct `rect`/`arc` batches).
- **Resize.** Rebuild only when the box size or DPR actually changes (the existing `queue()` test), debounced 150 ms, with the land staying on screen while the sea warms again.
- **Size.** `sim.js` under 450 lines, `picture.js` under 600. Plain ES2017, no modules, no dependencies.

## 5. The look

- At a glance it is the current picture: the same eight green islands, the same A/B streams. Then you notice it is moving.
- **Land** is unchanged from round 2: coast dots, uniform stipple, contour gaps, deeper tone above the second contour, `--money-shade` at alpha 0.7 and 1. Render it once per layout or theme change into an offscreen canvas and `drawImage` it each frame.
- **Sea marks**: control at alpha 0.4, variant at 0.5, as now. One fill per kind per frame. Fades (edges within 30 px, birth, death) are done by shrinking the mark, not by alpha, so batching holds. Nothing smaller than 0.35 of full size is drawn.
- **No trails in the default look.** Marks stay crisp bits. FE also builds a `?trail=1` variant (each sea mark followed by two smaller marks at its positions 2 and 4 frames back) so the director can compare. Default off.
- **How wakes read**: streams bend around every coast; behind the Big Island and Maui the streams thin out and roll up into slow eddies, with sparse drifters circling inside; streams bunch and run faster through the channels, most of all the Alenuihaha; low islands just bend the streams and let them close.
- No frame, no background, no new colours. Tokens only (`--muted`, `--impact-shade`, `--money-shade`, `--you`, `--ink`), read at paint time; repaint on `themechange` and on `prefers-color-scheme` change. Never `light-dark()`. Yellow is only the one "you" dot.
- Keep `role="img"`. New label: "The Hawaiian islands drawn in dots, with the trade wind flowing past them and curling into slow eddies in their lee. The sea is an A/B test: small squares for control, small dots for the variant, and one yellow dot for you."
- Hidden in print and forced colours (CSS unchanged). No em or en dashes anywhere, comments included.

## 6. Files, owners, interface

```
/home/claude/fluid-lab/
  BRIEF.md              director
  sim.js                P   the solver, one global: IslesFlow
  physics/              P   lab.html (diagnostic views), check.js (node tests and bench), shots/, NOTES.md
  picture.js            FE  layout, land, tracers, pointer, theme, lifecycle
  sim-stub.js           FE  same API as sim.js, analytic flow, for working before sim.js lands
  site/                 FE  a copy of /home/claude/pkg/aaron-site/site/ ; site/index.html loads ../sim.js and ../picture.js
  frontend/             FE  verify.py (Playwright), shots/, NOTES.md
```

Only the owner writes a file. `site/index.html` keeps the page as built except: the old inline isles script is replaced by `<script src="../sim.js"></script><script src="../picture.js"></script>`, the aria-label changes, and any small `.isles` CSS addition. `?sim=stub` loads `sim-stub.js` instead; `?debug=1` shows a HUD (frame ms median and p95, steps per frame, tracer count) and can overlay vorticity; `?trail=1` as above. Both scripts are classic scripts wrapped in IIFEs so they can be inlined into the template later.

**Coordinates and units.** Everything across the interface is in **picture space**: CSS px, origin at the top left of the `.isles` box, x right, y down. Time across the interface is counted in **solver steps**. Velocities are **px per step** (lattice velocity times the cell size). The solver keeps its own grid transform: node (i, j) sits at `((i + 0.5) * c - padL, (j + 0.5) * c - padT)`.

**Mask.** FE passes the island polygons already laid out in picture space (the existing `isles[k].p` Float32Arrays, same `fit` transform as now) plus each island's highest peak in metres (the existing `tall[k]`). P rasterises: a cell is land when its centre is inside a polygon (even-odd), then applies the channel rule and builds the viscosity halos.

**API** (`sim.js` and `sim-stub.js` both implement it exactly):

```js
const sim = IslesFlow.create({
  width, height,            // the box, CSS px
  islands: [{ p: Float32Array /* x,y,x,y px */, peak: Number /* m */ }, ...],   // in MAP.isles order
  windDeg: 17,              // flow heads left and this many degrees down
  speed: 26,                // free stream, px per second (sim derives stepsPerSec)
  re: 100, seed: 1          // optional
});
sim.cell            // px per cell
sim.stepsPerSec     // how many steps FE should run per second of wall time
sim.uInf            // free stream speed, px per step
sim.warm(budgetMs)  // -> { done: Boolean, steps: Number }  steps = full-grid step equivalents advanced in this call
sim.step(n)         // advance n steps
sim.sample(x, y, out)   // out[0], out[1] = velocity in px per step, bilinear; 0 on land; valid during warm-up too
sim.push(x, y, vx, vy, r, k)   // soft rock for the coming steps; vx, vy in px per step, r in px, k in 0..1; call each frame, k = 0 clears
sim.time            // steps since creation (drives the slow wind wander)
sim.reset()         // back to the warm state
// diagnostics, used by ?debug and tests, not by the shipped loop
sim.grid            // { nx, ny, padL, padT, cell }
sim.field(name)     // 'ux' | 'uy' | 'vort' | 'solid' | 'nu' -> Float32Array or Uint8Array, nx * ny, a live view
sim.stats()         // { maxU, minRho, maxRho, nan: Boolean }
```

`sample` outside the padded domain returns the free stream. The stub returns uniform wind plus the cylinder bends of the current script and a fake wobbling wake, so FE can build everything on day one.

## 7. Acceptance, and how it is checked

Physics (P, in `physics/check.js` with node, and `physics/lab.html` screenshots):
1. Stable for 100,000 steps on the desktop and phone grids, with and without random `push` abuse: no NaN, maxU under 0.3, rho within 0.9 to 1.1.
2. Big Island: lift-like signal (crosswind velocity at a probe 1.5 D downwind) oscillates with a steady period, Strouhal 0.12 to 0.22. Maui: weaker oscillation, amplitude under half the Big Island's. Low islands: no oscillation of their own (probe amplitude under 10 percent of the Big Island's), recirculation shorter than half a diameter.
3. Alenuihaha channel: mean speed at least 1.25 U_inf. Mean wake speed 1 D behind the Big Island under 0.4 U_inf.
4. Vorticity image sequence (8 frames across one period, desktop and phone grids) showing smooth alternating eddies and no grid noise. Warm state already shows them.
5. Step cost: under 1.1 ms per step on the desktop grid, under 0.7 ms on the phone grid, measured in node here. Warm-up under 500 ms total.

Picture (FE, `frontend/verify.py`, Playwright, chromium, `file://`):
1. Screenshots light and dark at 1440 at 2x, 1100, 1024, 390: full page above the fold and the `.isles` element alone.
2. A frame sequence: 8 element shots over 12 s at 1440 and 390, showing the eddies move.
3. A cursor sweep: move the mouse across the lee of Maui over 1.5 s, shots during and at 1, 3 and 10 s after. A resting cursor shot after 5 s.
4. Frame time from the HUD numbers (`window.__isles.perf()`): median and p95, at 1440 and 390, with and without `Emulation.setCPUThrottlingRate` 4.
5. Idle: scrolled off screen and with the tab hidden, the frame counter stops (0 frames in 2 s). Scroll back: it resumes.
6. Reduced motion (`reduced_motion='reduce'`): one still, developed wakes, 0 frames in 2 s.
7. No tracer inside land or within 1.5 px of a coast: sampled at 20 moments, tested against the exact polygons through `window.__isles.tracers()`. Exactly one yellow dot, always.
8. Variant count over control count between 1.06 and 1.18, averaged over 10 s.
9. No horizontal scroll at every width from 320 to 1460 in steps of 20. Layout box of `.isles` identical to the current site at 1440, 1100, 1024, 390.
10. No page errors or console errors. No long task over 50 ms after load (PerformanceObserver `longtask`).
11. `grep` finds no em or en dash, no `light-dark(`, no hex colour in `picture.js`, `sim.js` or the changed parts of `site/index.html`.

## 8. Round 1

**Physics engineer.** Build `sim.js` to the API above, plus `physics/lab.html` (canvas views of vorticity, speed, the mask and halos; keys or query flags to change Re, B and U) and `physics/check.js`. Tune Re, the halo and the fringe until criteria 1 to 5 pass. Deliver: the files, `physics/shots/` (the vorticity sequences on both grids, a speed map with the channel jet, a mask image at desktop and phone sizes with the channels open), and `physics/NOTES.md` with the numbers against each criterion, the values chosen, anything you changed from this brief and why. Land a first working `sim.js` early (even untuned) so FE can switch off the stub, and do not change the API without writing it at the top of your notes.

**Front-end engineer.** Copy the built site to `site/`, write `sim-stub.js` first, then `picture.js`: layout and land carried over from the current script (same look, pixel for pixel, for the land), the streakline tracers, the yellow dot, pointer and touch, theme repaint, lifecycle, the debug HUD and `window.__isles` hooks, `?trail=1`. Switch to the real `sim.js` as soon as it exists and tune the tracer rules against it. Deliver: the files, `frontend/shots/` for every item in the picture list, `frontend/NOTES.md` with the numbers against each criterion, what you tuned, what still bothers you, and a draft of the replacement text for the BUILDING.md section (Aaron's voice: warm, plain, first person where it fits, no dashes).

**What the director will judge.** Does a still screenshot show wakes and eddies behind the Big Island and Maui without being told where to look? Is it calm? Does the cursor feel like a hand in water? Is the land untouched? Are the numbers inside the budgets? Report honestly where something misses; a known miss with a number beats a claimed pass.
