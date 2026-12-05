/* Renders the pictures in shots/ from node:  node shots.js [desktop|phone|band|column ...]
   vort_*    eight frames across one shedding period (red and blue are the two senses of spin)
   warm_*    the wake developing: three moments of the warm-up, the warm state, then 0.5, 1, 2 and 4 periods on
   speed_*   speed over free stream (dark blue under 0.4, yellow near 1, red toward 1.8), instant and averaged over a period
   mask_*    the land cells, the lee drive halos in orange, the picture box in grey
   streaks_* smoke wire tracers at four moments, the way the picture will show the flow
   push_*    the soft rock at work: streaks and vorticity while the cursor rests, sweeps and after it leaves */
const path = require('path'), C = require('./common.js'), P = require('./png.js');
C.SIZES.column = [300, 600, 24];
const out = n => path.join(__dirname, 'shots', n + '.png');
for (const sz of (process.argv.length > 2 ? process.argv.slice(2) : ['desktop', 'phone'])) {
  const z = sz === 'phone' ? 3 : 2;
  /* the wake developing */
  let m = C.make(sz), sim = m.sim, W = m.W, H = m.H, tiles = [], calls = 0, r;
  const total = (() => { const t = C.make(sz).sim; let n = 0; while (!t.warm(4).done) n++; return n; })();
  do { r = sim.warm(4); calls++; if (!r.done && (calls === Math.round(total * 0.25) || calls === Math.round(total * 0.5) || calls === Math.round(total * 0.72))) tiles.push(P.tile(sim, 'vort', z * 2, W, H)); } while (!r.done);
  const F = C.frame(m.L), period = Math.round(F[7].D / sim.cell / (0.26 * 0.1));
  tiles.push(P.tile(sim, 'vort', z, W, H)); P.write(out('mask_' + sz), ...Object.values(P.tile(sim, 'mask', z + 1, W, H)));
  for (const p of [0.5, 0.5, 1, 2]) { sim.step(Math.round(p * period)); tiles.push(P.tile(sim, 'vort', z, W, H)); }
  for (let q = 0; q < 3; q++) { const t = tiles[q]; if (t.w !== tiles[3].w || t.h !== tiles[3].h) tiles[q] = fit(t, tiles[3]); }
  let s = P.sheet(tiles, 4); P.write(out('warm_' + sz), s.w, s.h, s.rgb);
  /* one period in eight frames */
  tiles = []; for (let q = 0; q < 8; q++) { sim.step(Math.round(period / 8)); tiles.push(P.tile(sim, 'vort', z, W, H)); }
  s = P.sheet(tiles, 4); P.write(out('vort_' + sz), s.w, s.h, s.rgb);
  /* speed: now, and averaged over a period */
  const g = sim.grid, ax = new Float32Array(g.nx * g.ny), ay = new Float32Array(g.nx * g.ny), now = P.tile(sim, 'speed', z, W, H); let n = 0;
  for (let t = 0; t < period; t += 10) { sim.step(10); n++; const ux = sim.field('ux'), uy = sim.field('uy'); for (let k = 0; k < ax.length; k++) { ax[k] += ux[k]; ay[k] += uy[k]; } }
  const mean = { uInf: sim.uInf, cell: sim.cell, grid: g, field: name => name === 'ux' ? ax.map(v => v / n) : name === 'uy' ? ay.map(v => v / n) : sim.field(name) };
  s = P.sheet([now, P.tile(mean, 'speed', z, W, H)], 2); P.write(out('speed_' + sz), s.w, s.h, s.rgb);
  /* smoke wires */
  m = C.make(sz); const st = P.streaks(m.sim, W, H, 13, 7); st.run(Math.round(2.5 * period)); tiles = [];
  for (let q = 0; q < 4; q++) { st.run(Math.round(period / 4)); tiles.push(st.paint(sz === 'phone' ? 2 : 1.5)); }
  s = P.sheet(tiles, 2); P.write(out('streaks_' + sz), s.w, s.h, s.rgb);
  /* the soft rock: the cursor rests in the lee of Maui for 5 s, sweeps across it in 1.5 s, then leaves.
     Frames: resting, mid sweep, then 1, 3 and 10 s after it left (streaks first, vorticity under them). */
  const sps = m.sim.stepsPerSec, lee = C.frame(m.L)[6], a = lee.at(lee.lee + 0.6 * lee.D, -0.2 * lee.D), b = lee.at(lee.lee + 0.9 * lee.D, 1.6 * lee.D), top = [], bot = [];
  const snap = () => { top.push(st.paint(sz === 'phone' ? 2 : 1.5)); bot.push(P.tile(m.sim, 'vort', z, W, H)); };
  const hold = (n, x, y, vx, vy, k) => { for (let t = 0; t < n; t += 2) { m.sim.push(x(t), y(t), vx, vy, 22, k); st.run(2); } };
  hold(Math.round(5 * sps), () => a[0], () => a[1], 0, 0, 0.25); snap();
  const ns = Math.round(1.5 * sps), vx = (b[0] - a[0]) / ns, vy = (b[1] - a[1]) / ns;
  hold(ns / 2, t => a[0] + vx * t, t => a[1] + vy * t, vx, vy, 0.25); snap();
  hold(ns / 2, t => a[0] + vx * (t + ns / 2), t => a[1] + vy * (t + ns / 2), vx, vy, 0.25); m.sim.push(0, 0, 0, 0, 22, 0);
  st.run(Math.round(sps)); snap(); st.run(Math.round(2 * sps)); snap(); st.run(Math.round(7 * sps)); snap();
  s = P.sheet(top, 5); P.write(out('push_streaks_' + sz), s.w, s.h, s.rgb); s = P.sheet(bot, 5); P.write(out('push_vort_' + sz), s.w, s.h, s.rgb);
  console.log(sz, 'period', period, 'steps');
}
/* centre a tile on a canvas the size of another (the warm-up grid can come out a cell larger or smaller) */
function fit(t, like) {
  const rgb = new Uint8Array(like.w * like.h * 3).fill(255);
  for (let y = 0; y < Math.min(t.h, like.h); y++) rgb.set(t.rgb.subarray(y * t.w * 3, y * t.w * 3 + Math.min(t.w, like.w) * 3), y * like.w * 3);
  return { w: like.w, h: like.h, rgb };
}
