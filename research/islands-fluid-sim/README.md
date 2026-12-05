# Islands fluid simulation (research, not in use)

A prototype of the homepage's Hawaii picture as a real fluid simulation: trade winds over the islands, with wakes and eddies forming in the lee and a cursor that pushes the flow. Every dot is a tracer riding the flow, still split into the A/B test's control squares and variant dots, with one yellow dot for you.

It's here to keep, not to ship. The live homepage still uses the static picture from `tools/home_islands.py`. Nothing in this folder is built or deployed (only `site/` is).

## What's here

- `demo/`: the version I previewed. Open `demo/index.html` in a browser (it's a snapshot of the homepage with the simulation in place of the islands picture; the page's links don't go anywhere from here).
  - `sim.js`: a D2Q9 lattice Boltzmann solver (TRT collision) on a coarse grid, islands as solid obstacles, an adaptive Reynolds number that keeps the Big Island's wake swaying gently, a warm-up so wakes have already formed on the first frame, and a soft moving rock for the cursor.
  - `picture.js`: the drawing. Tracers released as streams from the windward side, the land stipple, the cursor and touch handling, a 30 fps loop that pauses when the picture is off screen or the tab is hidden, and a still frame for reduced motion.
- `BRIEF.md`: the director's plan (method, units, budgets, acceptance criteria).
- `ROUND2.md`: the director's review of round 1 and the plan for round 2.
- `physics/` and `frontend/`: each engineer's notes with the numbers, and their test tools.
- `preview.png`: the picture at 1440px wide.

## Where it stopped

Round 1 was reviewed; round 2 was partway done when I paused it. The open items, from `ROUND2.md`: the low islands should close their wakes behind them, the Big Island should show at least two clear eddies inside the picture at every moment, Maui should sway a little, the streams should stay connected as they stretch, and warm-up should never stall a slow phone.

To pick it up again, start from `BRIEF.md` and `ROUND2.md`. The tools expect `sim.js` and `picture.js` one folder up from `physics/` and `frontend/`, the way the original lab was laid out.
