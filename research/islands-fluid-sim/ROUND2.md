# Round 2: verdict and instructions

Read this with `BRIEF.md`. Where the two disagree, this file wins. Same owners, same files, same rules (nobody touches the live site).

## Verdict on round 1

**Works, keep as is**
- The engineering base. Layout identical at 58 widths, land pixel for pixel, theme repaint, pause off screen, reduced motion still, no tracer on land, one yellow dot, A/B ratio 1.117, touch that never steals a scroll, no errors. Solver stable for 100,000 steps under abuse, 0.85 ms per step, warm-up 340 ms.
- The upwind third of the picture: clean parallel streams, and the Big Island's empty bay (`frontend/shots/isles-1440-light.png`, right half).
- The channel jets come from the solver (`physics/shots/speed_desktop.png`, Alenuihaha 1.57 U).
- The cursor hole and the direct nudge (`frontend/shots/cursor-rest-5s-marked.png`).
- P's judgement calls: the wake keeper, pressure-only side fringes, the paddle warm-up, Float64. All accepted.

**Does not work yet**
1. **The lee reads as scatter, not water.** `frontend/shots/isles-1440-light.png`, `cursor-after-1s.png`, `seq-390-4.png`: the whole left and lower half is loose marks with a few stray arcs. Nobody would say "eddies" without being told. This is the one thing that decides whether the piece ships.
2. **Half of that is the drawing.** P's own smoke test of the same flow, `physics/shots/streaks_desktop.png`, reads well: continuous dotted curves that fold and spiral. The page breaks those curves up: trickle streams, the B1 dither, 15 percent jitter, drifters, and above all stretching (in the wake two neighbours on a stream drift 30 px apart and the line dissolves).
3. **Half is the flow.** `physics/shots/speed_desktop.png`: every island, low ones included, drags a dead wake 2 to 4 diameters long. Kauai's is as long as Maui's. The lee half of the box is one big separated region, which is the opposite of "not a lot of flow separation" and of "low islands barely split the flow". And `physics/shots/vort_desktop.png` plus `frontend/shots/variant-vort-1440.png`: the Big Island's shear layers run straight for about 2.5 D and only wave; the roll-up into round eddies happens at the left and bottom edges or outside.
4. Smaller: warm slices over 50 ms under throttling; the keeper drifts when the cursor stirs near its probe; the resting cursor's wake is faint.

**Decisions**
- Trails: no. `variant-trail-1440.png` is busier and less like bits. FE removes `?trail` and its code.
- Drifters: off. They are most of the scatter.
- Strouhal as a criterion is dropped; it is replaced by period and placement targets below.
- In-box free stream of 21 px/s instead of 26, and faster water round the outside of the chain: accepted. Slow is fine. No change.
- The single "wild abuse" density of 1.109: accepted, the page cannot send it.

The composition we are aiming for: **calm, straight streams across the top and through the upper left (past Kauai, Oahu, Molokai, which only bend them), and one region of slow swirling in the lower left, behind the Big Island and Maui.** Quiet water with one place where it curls.

## Physics engineer

Priority order. Stop and report if P1 or P2 cannot be met; do not trade them for the smaller items.

**P1. Low islands must really close.** Niihau, Kauai, Oahu, Molokai: time-mean speed on the wake axis at least **0.75 U at 1 D** downwind of the lee coast and at least **0.9 U at 2 D**, on desktop and phone, in the full picture (not solo). Kauai may keep a slightly slower streak (0.6 U at 1 D). No reversed flow behind any of them. The streams must still visibly bend round each coast. How is your call: a longer, downwind-stretched lee drive (say 0.6 radii to the sides, 2 radii downwind) is the obvious first try. Lanai and Kahoolawe stay sheltered as now.

**P2. Bring the Big Island's eddies into the picture.** On desktop, band and column: at every phase of the cycle there are **at least two closed eddies of opposite sign inside the visible box** west of the Big Island, and the first roll-up is complete **within 2 D of the lee coast** (it is about 2.5 D of straight shear layer now). On the phone box: at least one, usually two. Period **11 to 15 s on desktop** (18 s now), 9 to 13 s on the phone, standard deviation under 10 percent. Eddies stay smooth and large (roughly island sized); no small-scale breakup of the shear layers. Levers, your choice, in the order I would try them:
   - keep the warm-up paddle running at a small amplitude at about 1.15 times the natural frequency (lock-in shortens the formation region and steadies the beat); this is allowed, it is a stand-in for the gusty real wind;
   - raise the keeper's target sway toward 0.3 U;
   - a larger, faster wind wander in direction.
   Define "closed eddy" in `check.js` however is honest (for example a connected patch of vorticity above a threshold whose circulation and roundness pass a test) and print the count per phase.

**P3. Maui.** Keep it weaker than the Big Island but visible: one slow sway, amplitude 0.08 to 0.2 U at its probe (0.04 now). If P2's forcing gives this for free, fine. Lowest of the three.

**P4. Warm-up slicing.** No single `warm()` call may run longer than its budget plus one step, including the grid build and the upsample (slice or chunk them). Target: at an emulated 4x slowdown (multiply), every slice under 40 ms when called with `warm(3)`.

**P5. Keeper and cursor.** Freeze the keeper's Re while a push is active and for 5 s after. Make the resting rock read: within 1 s of rest, speed at its centre under 0.25 of the local stream and a visible deficit two radii downwind, without the water hammer (ramp as slowly as that needs; a radius of up to 26 px is fine).

**P6. Cost.** Do not get slower. If any of the above adds cost, win it back; 0.75 ms per step on desktop would be welcome but is not required.

Deliver: updated `sim.js` (same API; list any addition at the top of the notes), `physics/shots/` regenerated (speed, vort, streaks, push, for desktop and phone at least), `NOTES.md` round 2 section with a table of P1 to P6 numbers before and after. Tell FE the moment a `sim.js` with P1 and P2 lands.

## Front-end engineer

**F1. Streams become continuous curves (the main job).**
- Every stream runs full. Remove trickles, the B1 dither, full-or-trickle pairs and the shear layer special case.
- Emission is regular: no time jitter, no across jitter.
- Spacing: `along` = 8z px for control and 8z / 1.12 for the variant (that is where the A/B ratio now comes from), `across` = 15z px. Tune within plus or minus 15 percent for the look.
- Each emitter's tracers form an ordered chain (prev and next indices in typed arrays). Every frame (or every other), walk the chains: where two neighbours are further apart than **1.5 x** their spacing, insert a tracer at the midpoint (if the midpoint passes the coast rule); where they are closer than **0.5 x**, remove one. A gap over 6 x spacing, or one whose midpoint is on land, is a break: leave it. New marks ease in by size over 200 ms. The yellow dot is exempt from removal.
- Caps: 3,000 marks at 1440, 1,500 on a phone, 3,400 on the band. At the cap, stop inserting (oldest lee marks may be retired first if that looks better).
- The result should look like `physics/shots/streaks_desktop.png` drawn with our marks: lines you can follow with your eye through every fold.

**F2. Drifters off.** Remove the lee refill. The calm bays stay nearly empty; that is how a wake reads.

**F3. Remove `?trail`** and its code. Keep `?debug=1`, `?debug=vort`, `?sim=stub`.

**F4. Warm slices.** Call `sim.warm` with a budget that adapts: start at 4 ms, halve it (floor 1) whenever a slice takes over 16 ms of wall time.

**F5. Cursor.** Keep the nudge. Once P5 lands, retune the rock radius (up to 26 px) so a resting cursor shows a short wake in the streams within 3 s.

**F6. Budgets.** Tracers plus draw at most 1.8 ms median at 1440 1x with the new counts. Frame budget unchanged at 1x (4 ms median, 8 ms p95). At 4x: 14 ms median stays, p95 relaxed to 30 ms. Rerun perf when the box is quiet (check the load average first and print it in the results).

**F7. New checks in `verify.py`.**
- Chain continuity: over 10 samples, at least 90 percent of chain links are between 0.4 x and 1.7 x spacing.
- A contact sheet for the director: 9 stills of `.isles` at 1440 light taken 7 s apart, and 9 at 390, each sheet one PNG (`shots/sheet-1440.png`, `shots/sheet-390.png`), plus one dark sheet at 1440.
- Keep every round 1 check passing; A/B ratio still 1.06 to 1.18.

Work against the current `sim.js` at once (F1 to F4 do not depend on P), then retune and reshoot when P's round 2 solver lands. Deliver: updated files, the shots, `NOTES.md` round 2 section with the numbers and what still bothers you.

## What I will judge in round 2

1. In at least 7 of the 9 stills on each contact sheet, can a stranger point at the eddies behind the Big Island? 
2. Are the top and upper left calm, with streams closing behind Kauai, Oahu and Molokai?
3. Is it quiet at a glance (no ragged streams, no scatter)?
4. Do the budgets hold?
