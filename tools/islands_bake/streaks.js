/* node streaks.js --tag A --run 6000 --snaps 10 --gap 300 --across 135 --h 30
   Load a developed flow, release smoke-wire streams from the upwind edges (one stream every `across` map units,
   a tracer every `h` map units of free stream travel), carry them through the live flow and keep every stream a
   connected line (insert points where it stretches, merge where it bunches, break it where it wraps a coast).
   Then save `snaps` snapshots `gap` steps apart: out/<tag>-s<k>.json with the streams in map units. */
const fs = require('fs'), C = require('./common.js');
const maxAge = C.arg('age', 16000), tag = C.arg('tag', 'A'), run = C.arg('run', 6000), snaps = C.arg('snaps', 10), gap = C.arg('gap', 300), across = C.arg('across', 135), H = C.arg('h', 30), out = C.arg('out', tag);
const meta = JSON.parse(fs.readFileSync(`out/${tag}-state.json`)); if (C.arg('wdeg', null) !== null) meta.wdeg = C.arg('wdeg'); if (C.arg('gust', null) !== null) meta.gust = C.arg('gust');
const sim = C.make({ cell: meta.cell, re: meta.re, windDeg: meta.wind, wanderDeg: meta.wdeg, tDirSteps: meta.tdir, tSpdSteps: meta.tspd, gust: meta.gust || 0, tGust: meta.tgust || 300 });
sim.warm(1e9);
{ const b = fs.readFileSync(`out/${tag}-state.bin`), n = sim.fine.n; const f = []; let o = 0;
  for (let q = 0; q < 9; q++) { f.push(b.subarray(o, o + n * 8)); o += n * 8; }
  const ux = b.subarray(o, o + n * 4); o += n * 4; const uy = b.subarray(o, o + n * 4);
  const al = x => { const c = Buffer.alloc(x.length); x.copy(c); return c; };
  sim.load({ f: f.map(al), ux: al(ux), uy: al(uy), time: meta.time }); }
const G = sim.fine, solid = G.solid, cell = G.c, ox = G.ox, oy = G.oy, W = C.D.x1 - C.D.x0, Hh = C.D.y1 - C.D.y0;
const th = meta.wind * Math.PI / 180, wx = -Math.cos(th), wy = Math.sin(th), nx = Math.sin(th), ny = Math.cos(th);
const isSolid = (x, y) => { const i = Math.floor((x + ox) / cell), j = Math.floor((y + oy) / cell); return i < 0 || j < 0 || i >= G.nx || j >= G.ny ? false : solid[j * G.nx + i] === 1; };
/* streams, in sim px (map minus D.x0, D.y0). Emitter: where the stream's straight line enters the box */
const corners = [[0, 0], [W, 0], [0, Hh], [W, Hh]].map(([x, y]) => [x + C.D.x0, y + C.D.y0]);
const vs = corners.map(([x, y]) => x * nx + y * ny), v0 = Math.floor(Math.min(...vs) / across) - 1, v1 = Math.ceil(Math.max(...vs) / across) + 1;
const streams = [];
for (let j = v0; j <= v1; j++) {
  const v = j * across; let found = null;
  for (let u = -20000; u < 20000; u += 5) {           // walk downwind along the line
    const x = v * nx + u * wx - C.D.x0, y = v * ny + u * wy - C.D.y0;
    if (x >= 2 && x <= W - 2 && y >= 2 && y <= Hh - 2) { found = [x, y]; break; }
  }
  if (found) streams.push({ j, ex: found[0], ey: found[1], xs: [], ys: [], bs: [] });
}
console.log('streams', streams.length, 'j', v0, v1);
const DT = 4, EMIT = Math.round(H / (sim.uInf) ); // steps between releases
const o1 = [0, 0], o2 = [0, 0];
function advect() {
  for (const S of streams) {
    const xs = S.xs, ys = S.ys, bs = S.bs;
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i], y = ys[i]; if (x !== x) continue;
      if (clock - bs[i] > maxAge) { xs[i] = ys[i] = NaN; continue; }
      sim.sample(x, y, o1); const mx = x + o1[0] * DT / 2, my = y + o1[1] * DT / 2;
      sim.sample(mx, my, o2); const X = x + o2[0] * DT, Y = y + o2[1] * DT;
      if (X < -200 || X > W + 200 || Y < -200 || Y > Hh + 200) { xs[i] = ys[i] = NaN; continue; }
      if (!isSolid(X, Y)) { xs[i] = X; ys[i] = Y; }
    }
  }
}
function refine() {
  let total = 0;
  for (const S of streams) {
    const xs = S.xs, ys = S.ys, bs = S.bs, X = [], Y = [], B = [];
    let px = NaN, py = NaN, pb = 0;
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i], y = ys[i];
      if (x !== x) { if (X.length && X[X.length - 1] === X[X.length - 1]) { X.push(NaN); Y.push(NaN); B.push(0); } px = py = NaN; continue; }
      if (px === px) {
        const d = Math.hypot(x - px, y - py);
        if (d > 14 * H) { X.push(NaN); Y.push(NaN); B.push(0); }
        else if (d > 1.6 * H) {
          const m = Math.ceil(d / H); let broke = false;
          for (let k = 1; k < m; k++) { const ix = px + (x - px) * k / m, iy = py + (y - py) * k / m; if (isSolid(ix, iy)) { broke = true; break; } }
          if (broke) { X.push(NaN); Y.push(NaN); B.push(0); }
          else for (let k = 1; k < m; k++) { X.push(px + (x - px) * k / m); Y.push(py + (y - py) * k / m); B.push(pb + (bs[i] - pb) * k / m); }
        } else if (d < 0.35 * H && i < xs.length - 1) continue;   // bunched: drop this one
      }
      X.push(x); Y.push(y); B.push(bs[i]); px = x; py = y; pb = bs[i];
    }
    while (X.length && X[0] !== X[0]) { X.shift(); Y.shift(); B.shift(); }
    S.xs = X; S.ys = Y; S.bs = B; total += X.length;
  }
  return total;
}
function save(k) {
  const res = streams.map(S => {
    const lines = []; let cur = [];
    for (let i = 0; i < S.xs.length; i++) {
      const x = S.xs[i]; if (x !== x) { if (cur.length > 2) lines.push(cur); cur = []; continue; }
      cur.push(Math.round(x + C.D.x0), Math.round(S.ys[i] + C.D.y0));
    }
    if (cur.length > 2) lines.push(cur);
    return { j: S.j, lines };
  });
  fs.writeFileSync(`out/${out}-s${k}.json`, JSON.stringify({ wind: meta.wind, across, h: H, time: sim.time, streams: res }));
}
let t0 = Date.now(), n = 0, clock = 0;
const total = run + snaps * gap;
for (let s = 0, k = 0; s < total; s += DT) {
  sim.step(DT);
  clock = s;
  if (s % EMIT < DT) for (const S of streams) { S.xs.push(S.ex); S.ys.push(S.ey); S.bs.push(s); }
  advect();
  n = refine();
  if (s % 1000 < DT) console.log(s, n, 'points', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  if (s >= run && (s - run) % gap < DT) save(k++);
}
