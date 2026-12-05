# Physics notes, round 1

Files: `../sim.js` (394 lines, one global `IslesFlow`), `lab.html`, `check.js`, `shots.js`, `common.js`, `png.js`, `results.json` (every number below, written by `check.js`), `shots/`.

## API: nothing changed, a few things added

`sim.js` implements the brief's API exactly. Additions, all optional:

- `sim.field('drive')`: the lee drive strength per cell (see below). `sim.field('nu')` still works but the viscosity is now uniform.
- `sim.info`: `{ re, sway, nu, tau, D, u, fails, islands }` for the HUD. `re` is the live Reynolds number, `sway` the live wake amplitude.
- Extra `create` options for the lab and tests: `drive`, `reach`, `u`, `wander` (0 freezes the wind), `adapt` (0 freezes Re), `cell`, `pad`, `open`, `coarse` (0 skips the half grid).

Three things the front end should know:

1. **Do not pass `re`.** It is now only the starting value; the solver holds the wake amplitude itself (see "The wake keeper"). Passing `re: 100` is harmless but pointless.
2. **`create()` is now nearly free (about 2 ms).** All building happens inside `warm()`, in slices. `sample()` returns the free stream until the half grid exists (the first one or two `warm` calls), then the half grid's flow, then the real one. `warm().steps` can be a fraction during the half grid phase (one half grid step is 2.6 real steps of flow).
3. **The soft rock is gentler than the brief's.** `push` clamps the rock to 1.6 U over the ground and through the water (the page clamps at 2.2 U, so the last bit is ignored), to a radius of 10 cells, and limits how fast it can brake the water (full effect of a resting cursor takes about half a second). The direct nudge on the tracers has to carry the instant feel. Reasons under "Stability".

## Numbers against the acceptance list

Measured in node 22 on this box (2 cores, shared with the Playwright runs, so timings are best of several). Grids: desktop 500 x 486 box, cell 4 px, 195 x 172 = 33,540 cells. Phone 358 x 215, cell 3 px, 190 x 122 = 23,180 cells. I also ran the 944 x 410 band (cell 5, 259 x 132) and a 300 x 600 column (cell 4.5, 137 x 184).

### 1. Stability, 100,000 steps

| run | NaN | resets | max u | density range | verdict |
|---|---|---|---|---|---|
| desktop, no push | no | 0 | 0.199 | 0.949 to 1.050 | pass |
| phone, no push | no | 0 | 0.184 | 0.955 to 1.033 | pass |
| desktop, pointer abuse | no | 0 | 0.219 | 0.903 to 1.093 | pass |
| phone, pointer abuse | no | 0 | 0.199 | 0.909 to 1.079 | pass |
| desktop, wild abuse | no | 0 | 0.217 | 0.923 to 1.109 | **miss by 0.009** |
| phone, wild abuse | no | 0 | 0.197 | 0.925 to 1.090 | pass |

"Pointer abuse" is the worst the page can send: r 22 px, k 0.25, up to 2.2 U, with random jumps, sweeps, trips off the picture and NaN or Infinity velocities, a new one every 1 to 60 steps. "Wild abuse" also sends radii up to 400 px, k up to 5 and speeds up to 6 U. The one miss is a single moment in the desktop wild run where density touched 1.109. I chased it through four rounds of limits and stopped; it never comes near a reset. The kernel also refuses to relax toward anything faster than 0.29, and a step whose total mass is off by 10 percent (which is what a NaN does) restores the warm state.

### 2. Shedding

| | desktop | phone |
|---|---|---|
| Big Island probe (crosswind speed 1.5 D downwind), amplitude | 0.39 U | 0.33 U |
| same, rms | 0.22 U | 0.19 U |
| period | 1,174 steps, sd 80 (18.1 s) | 770 steps, sd 44 (11.5 s) |
| Strouhal, D = full crosswind width (30.5 and 19.7 cells) | **0.26** | **0.256** |
| Strouhal, D scaled to the brief's 26 cells | 0.222 | 0.218 |
| Maui amplitude over the Big Island's | 0.10 | 0.11 |
| live Reynolds number the keeper settled on | 116 | 134 |

**Strouhal is a miss against 0.12 to 0.22** if D is the island's real width across the wind (30.5 cells on desktop, not the brief's 26): 0.26 on both grids. With the brief's D it is 0.22, on the edge. The cause is the neighbours: the flow squeezing past the Big Island runs at 1.4 to 1.6 U, and on that speed the number is about 0.17. The period is 18 s on desktop where the brief guessed 22. The period wobbles by about 7 percent because the wind wanders; with `wander: 0` the sd drops to 1 step.

Maui is well under half, but it is a weak wobble indeed (0.04 U): its wake is a long steady shadow that sways with the Big Island's beat. If the director wants more life there, that is a round 2 item.

Low islands, measured two ways:

- In the full picture their probes read 3 to 19 percent of the Big Island's amplitude (Niihau 0.18, Kauai 0.03, Oahu 0.17, Molokai 0.10, Lanai 0.10, Kahoolawe 0.05 on desktop). **Niihau and Oahu are over the 10 percent line**, but that motion is the Big Island's beat and the wind wander arriving from outside, not their own.
- Each one alone, same water (`check.js solo`): amplitude 0.000 and no recirculation at all, for all six, on both grids. So none sheds by itself.
- Recirculation in the full picture: 0 D behind Niihau, Kauai, Oahu, Molokai and Kahoolawe on both grids. Lanai reads 2.75 D on desktop only because it sits inside Maui's wind shadow; that reversed flow is Maui's.
- Still true and worth knowing: the low islands keep a slow streak behind them (under half speed for about 1.5 to 2 D), with no eddy in it. See `speed_desktop.png`.

### 3. Channel and wake

| | desktop | phone | target |
|---|---|---|---|
| Alenuihaha mean speed | 1.57 U | 1.35 U | at least 1.25 |
| Big Island wake 1 D behind, mean velocity | 0.36 U | 0.11 U | under 0.4 |
| same, mean of the speed | 0.41 U | 0.25 U | under 0.4 |

Desktop passes on the mean velocity and is a hair over on mean speed (the eddies passing through are fast even where the average flow is slow).

No flow through land: the stored velocity on every land cell is exactly 0, and sampling well inside any island returns 0. All nine channels are open on all four layouts (table in `results.json`, key `mask`); the tightest are Pailolo at 2.09 cells and Auau at 2.12, and the Alenuihaha is 8.0 cells on desktop and 6.0 on the phone. The sea is one connected body apart from 2 single cells on desktop (1 on the band) that touch it only diagonally.

One thing for the front end: the land is cells and the picture's coast is a polygon, so they differ by up to a cell. Of about 3,800 test tracers ridden for 6,000 steps with no coast rule, 12 (desktop) and 17 (phone) ended inside an outline, at most 3.0 px and 2.1 px deep. The brief's 2.5 px coast rule on the tracers covers that.

### 4. Pictures

In `shots/`, each for `desktop`, `phone`, `band` and `column`:

- `warm_*.png`: the wake developing. Three moments of the warm-up on the half grid, the warm state, then 0.5, 1, 2 and 4 periods later.
- `vort_*.png`: eight frames across one shedding period.
- `speed_*.png`: speed now, and averaged over a period. The channel jets are the red and orange.
- `mask_*.png`: land cells, lee drive halos in orange, the picture box in grey.
- `streaks_*.png`: smoke wire tracers at four moments, the closest thing here to what the page will show.
- `push_streaks_*.png` and `push_vort_*.png`: the cursor resting in the lee of Maui for 5 s, sweeping across in 1.5 s, then 1, 3 and 10 s after it left.

The vorticity is smooth on both grids, with no grid noise, and the warm state already shows a rolled up wake.

### 5. Cost

| | desktop | phone | band | column | budget |
|---|---|---|---|---|---|
| ms per step (two runs) | **0.82 to 0.86** | **0.58 to 0.62** | 0.85 to 0.87 | 0.66 | 1.1 and 0.7 |
| steps per second | 65 | 66.7 | 52 | 53.3 | |
| solver ms per second of animation | 56 | 39 | 45 | 35 | |
| warm-up, total ms | **340** | **278** | 312 | 290 | 500 |
| warm-up, slices of 8 ms | 43 | 36 | 39 | 37 | |
| worst slice, ms | 9 to 13 | 8 to 10 | 9 | 9 | 50 |

At 4x throttle, by plain multiplication (I cannot throttle node): about 3.4 ms per step on desktop, so 6.9 ms for the two steps in a 30 fps frame, inside the 14 ms frame budget with room for tracers and drawing. The warm-up would take about 1.4 s of wall time in the same 8 ms slices, each about 35 to 50 ms long. **That last number sits right at the 50 ms long task line under throttling**; calling `warm(2)` instead of `warm(8)` when the device is slow would fix it, since a slice overshoots its budget by at most one step.

Memory: about 5 MB on desktop while running (populations in Float64, see below), plus 2.4 MB for the warm state copy.

## What I changed from the brief, and why

1. **Float64 for the populations, not Float32.** Measured 25 percent faster in V8 (0.77 against 1.0 ms per step at the time), because the kernel no longer converts on every read and write. Costs 2.4 MB more. Velocity fields stay Float32.
2. **No viscosity halo. A lee drive instead.** I built the halo first (`B` = 8): it made things worse. The thick water acts as a bigger, softer island and leaves a dead wake several diameters long. I then tried partial slip coasts, as the brief allowed: on staircase coasts it changed the wake lengths by under 5 percent. What works: around each low island the water is eased back toward the free stream, with strength `(1 - h) * 0.03` per step falling off as a Gaussian of the distance to the coast (length 0.6 island radii). Think of it as the wind that went over the top coming down again. It only adds momentum, never mass, so nothing flows through land. Recirculation behind Oahu went from 1.4 D to 0. Lanai and Kahoolawe get no drive because they sit in Maui's wind shadow (a simple shelter test), so they do not fill in Maui's wake.
3. **The side fringes pin pressure only.** With all four fringes pulling to the free stream, the box acts like a tunnel: water pushed aside by the chain had nowhere to go, speeds past the Big Island reached 1.8 U and Strouhal read 0.27 to 0.30. Now the upwind and downwind fringes take the full pull and the top and bottom ones relax only the symmetric part of each population pair, which pins density and leaves momentum alone. Streaming is plain (the outer rows are held at the free stream), not periodic: with a fringe all round, wrapping bought nothing.
4. **Re is not fixed. A wake keeper holds the amplitude.** This is the big one. The Reynolds number at which the Big Island starts to shed is about 105 on the desktop box and about 130 on the phone box, same solver, same island. It moves with how close the fringes are, not with resolution (I checked: the desktop geometry at 6 px cells behaves like at 4 px). So any fixed Re is lively in one layout and flat in another: at Re 100 nothing sheds on desktop; at Re 120 desktop is good and the phone is dead; at Re 150 the phone is good and desktop is a mess. Instead the solver watches the crosswind speed 1.5 D behind the Big Island and lets Re drift between 90 and 200 so its rms holds near 0.2 U. In 60,000 step runs it settles smoothly (desktop 116, phone 134, column 118, band 127) with no hunting. `adapt: 0` turns it off.
5. **Warm-up: a paddle, not a kick.** The half grid cannot be trusted to shed by itself in the smaller layouts (it needs more viscosity to stay stable than shedding allows). So it starts from still water, the wind rises over 150 steps (an abrupt start sent a shock off every coast), and a small sideways push behind each tall island swings at that island's shedding beat. The half grid runs at 0.13 lattice speed, so one of its steps is worth 2.6 real ones. The real grid then inherits rolled up eddies at about the target amplitude: first 4,000 steps after warm-up read rms 0.29 on desktop, 0.19 phone, 0.20 column, 0.24 band. If the half grid ever blows up, the solver starts again on the real grid (tested with `coarse: 0`).
6. **Channel rule: small islands keep half of themselves.** On the phone the plain rule erased Kahoolawe altogether (it is 2 cells). Now an island never gives up more than half its cells; after that the cells come off the other shore.
7. **Soft rock limits**, as in the API section. A rock that appears at once in a 0.1 flow is a water hammer worth 17 percent in density, which is a property of the method, so the rock brakes slowly, lets go where the water is already squeezed, and is capped at 1.6 U.

## Values chosen

`U` 0.10. Pads 30, 40, 20, 30 cells (left, right, top, bottom). Fringe 14 cells, strength 0.3 at the edge with a squared ramp. Wind wander 4 degrees over 41 s and 6 percent over 67 s. Re starts at 125, range 90 to 200, target sway 0.2 U, gains 2.5 and 0.35. Lee drive 0.03 per step, reach 0.6 radii. Viscosity floor 0.01 (tau 0.53). Warm-up 9 million cell steps on the half grid, then 100 real steps. Rock: 1.6 U, 10 cells, braking 0.012 per step over its radius in cells.

## What still bothers me

- Strouhal 0.26 on the real width, above the range.
- The desktop wild abuse run touching 1.109.
- The low islands' slow streaks. No eddies, but the streams behind Kauai and Oahu do run slow for a couple of diameters.
- Maui's wobble is faint.
- The keeper reads one probe. Heavy stirring by the cursor near it reads as a wild wake and Re drifts down toward 90 for a while (it did in every abuse run). It recovers, slowly.
- Timings were taken on a busy 2 core box. Worth one more look in a real browser.
- I have not opened `lab.html` in a browser here; the solver it loads is the tested one, but the page itself is unverified.

## How to rerun

`node check.js bench | mask | wake [size] | solo [size] | stable [size] [abuse|pointer] | land [size]` and `node shots.js [sizes]`. The stability runs take about two minutes each.
