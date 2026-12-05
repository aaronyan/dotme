/* Physics checks for sim.js, run with node. Each prints numbers against the brief's criteria and adds them to results.json.
     node check.js bench                 step cost and warm-up cost
     node check.js mask                  channels open, one connected sea, no velocity on land
     node check.js wake [size]           shedding period, Strouhal, amplitudes, channel jet, wake speed
     node check.js solo [size]           each low island alone: does it shed by itself?
     node check.js stable [size] [abuse|pointer]  100,000 steps: plain, under wild push abuse, or under the worst the page itself can send
     node check.js land [size]           tracers ridden for 6,000 steps: how many end up inside an outline
     node check.js lee [size]            round 2: mean speed 1 and 2 widths behind each island, reversed flow
     node check.js eddies [size]         round 2: closed eddies behind the Big Island per phase, period, Maui's sway
   size: desktop (500 x 486), phone (358 x 215), band (944 x 410) or column (300 x 600). */
const fs = require('fs'), path = require('path');
const C = require('./common.js');
C.SIZES.column = [300, 600, 24];
const what = process.argv[2] || 'bench', size = process.argv[3] || 'desktop', OUT = path.join(__dirname, 'results.json');
const CH = [['Kaulakahi', 0, 1], ['Kauai', 1, 2], ['Kaiwi', 2, 3], ['Pailolo', 3, 6], ['Kalohi', 3, 4], ['Auau', 4, 6], ['Kealaikahiki', 4, 5], ['Alalakeiki', 5, 6], ['Alenuihaha', 6, 7]];
function save(key, val) {
  let all = {}; try { all = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { /* first run */ }
  all[key] = val; fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
}
const f2 = v => +v.toFixed(3);
const OPTS = process.env.OPTS ? JSON.parse(process.env.OPTS) : null;
function ready(size, extra) { const m = C.make(size, Object.assign({}, OPTS, extra)); while (!m.sim.warm(50).done); return m; }
function crossing(L, a, b) {
  const P = L.islands[a].p, Q = L.islands[b].p; let best = 1e9, r = null;
  for (let i = 0; i < P.length; i += 2) for (let j = 0; j < Q.length; j += 2) { const d = Math.hypot(P[i] - Q[j], P[i + 1] - Q[j + 1]); if (d < best) { best = d; r = [P[i], P[i + 1], Q[j], Q[j + 1]]; } }
  return { x1: r[0], y1: r[1], x2: r[2], y2: r[3], len: best, mx: (r[0] + r[2]) / 2, my: (r[1] + r[3]) / 2 };
}

function bench() {
  const res = {};
  for (const sz of ['desktop', 'phone', 'band', 'column']) {
    let warmBest = 1e9, slice = 0, sim, calls = 0;
    for (let rep = 0; rep < 3; rep++) {
      const t0 = performance.now(); sim = C.make(sz).sim; let w = performance.now() - t0, worst = w, n = 1, r;
      do { const a = performance.now(); r = sim.warm(8); const d = performance.now() - a; w += d; worst = Math.max(worst, d); n++; } while (!r.done);
      if (w < warmBest) { warmBest = w; slice = worst; calls = n; }
    }
    let best = 1e9; sim.step(300);
    for (let rep = 0; rep < 7; rep++) { const t0 = performance.now(); sim.step(1000); best = Math.min(best, (performance.now() - t0) / 1000); }
    const g = sim.grid;
    res[sz] = { grid: g.nx + ' x ' + g.ny, cells: g.nx * g.ny, cell: g.cell, msPerStep: f2(best), stepsPerSec: f2(sim.stepsPerSec), msPerSecondOfFlow: f2(best * sim.stepsPerSec),
      warmMs: Math.round(warmBest), warmCalls: calls, worstWarmSliceMs: f2(slice), warmSteps: sim.time - 7300 };
    console.log(sz, JSON.stringify(res[sz]));
  }
  save('bench', res);
}

function mask() {
  const res = {};
  for (const sz of ['desktop', 'phone', 'band', 'column']) {
    const { sim, L } = ready(sz), g = sim.grid, solid = sim.field('solid'), ux = sim.field('ux'), uy = sim.field('uy'), o = [0, 0];
    const cellAt = (x, y) => Math.floor((y + g.padT) / g.cell) * g.nx + Math.floor((x + g.padL) / g.cell);
    const chans = CH.map(([name, a, b]) => {
      const c = crossing(L, a, b), dx = (c.x2 - c.x1) / c.len, dy = (c.y2 - c.y1) / c.len, dom = Math.max(Math.abs(dx), Math.abs(dy));
      /* water cells along the crossing through its middle, the way the solver counts them */
      let open = solid[cellAt(c.mx, c.my)] ? 0 : 0.25;
      for (let sgn = -1; sgn <= 1 && open > 0; sgn += 2) for (let t = 0.25; t < c.len / g.cell / 2 + 3; t += 0.25) { if (solid[cellAt(c.mx + sgn * dx * t * g.cell, c.my + sgn * dy * t * g.cell)]) break; open += 0.25; }
      return { name, gapPx: f2(c.len), gapCells: f2(c.len / g.cell), openCells: f2(open * dom), need: name === 'Alenuihaha' ? 3 : 2 };
    });
    /* one sea: flood the water from a corner through the four straight neighbours and count what is left dry */
    const seen = new Uint8Array(g.nx * g.ny), stack = [0]; seen[0] = 1; let wet = 0, total = 0;
    while (stack.length) { const k = stack.pop(), i = k % g.nx, j = (k - i) / g.nx; wet++;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= g.nx || y >= g.ny) continue; const q = y * g.nx + x; if (!seen[q] && !solid[q]) { seen[q] = 1; stack.push(q); } } }
    for (let k = 0; k < solid.length; k++) if (!solid[k]) total++;
    /* no velocity stored on land, and sampling well inside an island gives zero */
    sim.step(500); let landU = 0, deep = 0;
    for (let k = 0; k < solid.length; k++) if (solid[k]) landU = Math.max(landU, Math.abs(ux[k]), Math.abs(uy[k]));
    for (let k = 0; k < solid.length; k++) { const i = k % g.nx; if (solid[k] && solid[k - 1] && solid[k + 1] && solid[k - g.nx] && solid[k + g.nx] && solid[k - g.nx - 1] && solid[k + g.nx + 1] && solid[k - g.nx + 1] && solid[k + g.nx - 1]) { sim.sample((i + 0.5) * g.cell - g.padL, (Math.floor(k / g.nx) + 0.5) * g.cell - g.padT, o); deep = Math.max(deep, Math.hypot(o[0], o[1])); } }
    /* how much of each island survived the channel rule: land cells against outline area */
    const own = L.islands.map((I, q) => { let area = 0, cells = 0; const p = I.p; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) area += p[b] * p[a + 1] - p[a] * p[b + 1];
      for (let k = 0; k < solid.length; k++) if (solid[k] && C.inside(p, (k % g.nx + 0.5) * g.cell - g.padL, (Math.floor(k / g.nx) + 0.5) * g.cell - g.padT)) cells++;
      return C.NAMES[q] + ' ' + cells + '/' + f2(Math.abs(area) / 2 / g.cell / g.cell); });
    console.log('  land cells kept / outline area in cells:', own.join(', '));
    res[sz] = { landCells: own, channels: chans, allOpen: chans.every(c => c.openCells >= c.need), waterCells: total, cutOffWaterCells: total - wet, maxSpeedStoredOnLand: landU, maxSampleDeepInLand: deep };
    console.log(sz, 'all channels open:', res[sz].allOpen, ' cut off water cells:', total - wet, ' speed on land:', landU, deep);
    for (const c of chans) console.log('  ', c.name.padEnd(13), 'gap', String(c.gapPx).padStart(6), 'px =', String(c.gapCells).padStart(5), 'cells, open', c.openCells, 'need', c.need);
  }
  save('mask', res);
}

function wake(sz) {
  const { sim, L } = ready(sz), F = C.frame(L), o = [0, 0], u0 = sim.uInf, N = 30000, big = F[7], ale = crossing(L, 6, 7);
  const sig = F.map(() => []), M = 60, acc = F.map(() => new Float64Array(M)); let n = 0, ch = 0, wkS = 0, wkX = 0, wkY = 0, reSum = 0;
  sim.step(6000);                                           // let the wake keeper settle first
  for (let t = 0; t < N; t += 20) {
    sim.step(20); n++; reSum += sim.info.re;
    F.forEach((f, k) => {
      const p = f.at(f.D * 1.5, 0); sim.sample(p[0], p[1], o); sig[k].push((o[0] * f.nx + o[1] * f.ny) / u0);
      for (let m = 0; m < M; m++) { const q = f.at(f.lee + (m + 0.5) * f.D * 3 / M, 0); sim.sample(q[0], q[1], o); acc[k][m] += (o[0] * f.wx + o[1] * f.wy) / u0; }
    });
    sim.sample(ale.mx, ale.my, o); ch += Math.hypot(o[0], o[1]) / u0;
    const p = big.at(big.lee + big.D, 0); sim.sample(p[0], p[1], o); wkS += Math.hypot(o[0], o[1]) / u0; wkX += o[0] / u0; wkY += o[1] / u0;
  }
  const W = sig.map(s => C.wave(s, 20)), b = W[7], Dc = big.D / sim.cell;
  const res = { cell: sim.cell, bigIslandWidthCells: f2(Dc), meanRe: f2(reSum / n), islands: {} };
  F.forEach((f, k) => {
    let rec = 0, slow = 0; for (let m = 0; m < M; m++) { const v = acc[k][m] / n; if (v < 0 && rec === m) rec = m + 1; if (v < 0.5 && slow === m) slow = m + 1; }
    res.islands[C.NAMES[k]] = { widthCells: f2(f.D / sim.cell), probeAmp: f2(W[k].amp), probeRms: f2(W[k].rms), ampOverBigIsland: f2(W[k].amp / b.amp), rmsOverBigIsland: f2(W[k].rms / b.rms),
      recirculationOverD: f2(rec * 3 / M), slowWakeOverD: f2(slow * 3 / M) };
  });
  Object.assign(res, { periodSteps: f2(b.period), periodSd: f2(b.sd), cycles: b.cycles, periodSeconds: f2(b.period / sim.stepsPerSec),
    strouhalFullWidth: f2(Dc / (b.period * 0.1)), strouhalBriefWidth: f2(Dc * 26 / 30.54 / (b.period * 0.1)),
    alenuihahaMeanSpeed: f2(ch / n), wakeMeanSpeedAt1D: f2(wkS / n), wakeMeanVelocityAt1D: f2(Math.hypot(wkX, wkY) / n) });
  console.log(sz, JSON.stringify(res, null, 1)); save('wake_' + sz, res);
}

function solo(sz) {
  const base = ready(sz), Fall = C.frame(base.L), res = {}, o = [0, 0];
  for (let k = 0; k < 6; k++) {
    /* the same water (same viscosity), this island alone, the wake keeper off */
    const [W, H, speed] = C.SIZES[sz], L = C.layout(W, H), one = [L.islands[k]], f = Fall[k];
    const sim = IslesFlow.create({ width: W, height: H, islands: one, windDeg: 17, speed, cell: base.sim.cell, adapt: 0, wander: 0, re: 125 * f.D / Fall[7].D });
    const sig = [], M = 40, acc = new Float64Array(M); let n = 0;
    sim.step(5000);
    for (let t = 0; t < 8000; t += 20) { sim.step(20); n++; const p = f.at(f.D * 1.5, 0); sim.sample(p[0], p[1], o); sig.push((o[0] * f.nx + o[1] * f.ny) / sim.uInf);
      for (let m = 0; m < M; m++) { const q = f.at(f.lee + (m + 0.5) * f.D * 2 / M, 0); sim.sample(q[0], q[1], o); acc[m] += (o[0] * f.wx + o[1] * f.wy) / sim.uInf; } }
    let rec = 0; for (let m = 0; m < M; m++) if (acc[m] / n < 0 && rec === m) rec = m + 1;
    const w = C.wave(sig, 20);
    res[C.NAMES[k]] = { ownRe: f2(sim.info.re), probeAmp: +w.amp.toFixed(4), recirculationOverD: f2(rec * 2 / M) };
    console.log(sz, C.NAMES[k].padEnd(10), JSON.stringify(res[C.NAMES[k]]));
  }
  save('solo_' + sz, res);
}

function stable(sz, abuse) {
  const { sim, W, H } = ready(sz), N = +process.env.STEPS || 100000, mild = abuse === 'pointer'; let seed = 12345, resets = 0, prev = sim.time, hold = 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const worst = { maxU: 0, minRho: 9, maxRho: 0, nan: false }; let x = W / 2, y = H / 2, vx = 0, vy = 0;
  const t0 = performance.now();
  for (let t = 0; t < N; t += 2) {
    if (abuse) {
      if (hold-- <= 0) {                                   // a new kind of abuse every so often
        hold = 1 + Math.floor(rnd() * 60); const kind = rnd();
        if (kind < 0.5) { vx = (rnd() - 0.5) * 12 * sim.uInf; vy = (rnd() - 0.5) * 12 * sim.uInf; }       // a fast sweep, far over the cap
        else if (kind < 0.7) { x = rnd() * W; y = rnd() * H; vx = vy = 0; }                                // a jump
        else if (kind < 0.8) { x = (rnd() - 0.5) * 4 * W; y = (rnd() - 0.5) * 4 * H; }                      // off the picture
        else if (kind < 0.85) { vx = rnd() < 0.5 ? NaN : Infinity; vy = -Infinity; }                         // garbage in
        else { vx = (rnd() - 0.5) * 2 * sim.uInf; vy = (rnd() - 0.5) * 2 * sim.uInf; }
      }
      x += vx * 2; y += vy * 2; if (x < -50 || x > W + 50) vx = -vx; if (y < -50 || y > H + 50) vy = -vy;
      const k = rnd() < 0.02 ? 0 : rnd() < 0.1 ? 5 : rnd(), r = rnd() < 0.05 ? 400 : 4 + rnd() * 60;
      if (mild) { const sp = Math.hypot(vx, vy) / (2.2 * sim.uInf); sim.push(x, y, sp > 1 ? vx / sp : vx || 0, sp > 1 ? vy / sp : vy || 0, 22, 0.25); } else sim.push(x, y, vx, vy, r, k);
      if (!(x === x) || Math.abs(x) > 1e6) { x = W / 2; y = H / 2; }
    }
    sim.step(2);
    if (sim.time < prev) resets++; prev = sim.time;
    if (t % 200 === 0) { const s = sim.stats(); worst.maxU = Math.max(worst.maxU, s.maxU); worst.minRho = Math.min(worst.minRho, s.minRho); worst.maxRho = Math.max(worst.maxRho, s.maxRho); worst.nan = worst.nan || s.nan; }
  }
  const res = { steps: N, abuse: abuse || 'none', resetsToWarmState: resets, maxU: f2(worst.maxU), minRho: f2(worst.minRho), maxRho: f2(worst.maxRho), nan: worst.nan, finalRe: f2(sim.info.re), seconds: Math.round((performance.now() - t0) / 1000) };
  res.pass = !res.nan && res.maxU < 0.3 && res.minRho > 0.9 && res.maxRho < 1.1 && resets === 0;
  console.log(sz, JSON.stringify(res)); save('stable_' + sz + (abuse ? '_' + abuse : ''), res);
}

function land(sz) {
  const { sim, W, H, L } = ready(sz), o = [0, 0], X = [], Y = [];
  for (let i = 0; i < 4000; i++) { const x = (i * 0.618034 % 1) * W, y = (i * 0.754877 % 1) * H; if (!L.islands.some(I => C.inside(I.p, x, y))) { X.push(x); Y.push(y); } }
  const start = X.length; let entered = 0;
  for (let t = 0; t < 6000; t += 2) {
    sim.step(2);
    for (let i = 0; i < X.length; i++) { sim.sample(X[i], Y[i], o); sim.sample(X[i] + o[0], Y[i] + o[1], o); X[i] += 2 * o[0]; Y[i] += 2 * o[1]; }
  }
  let deepest = 0;
  for (let i = 0; i < X.length; i++) for (const I of L.islands) if (C.inside(I.p, X[i], Y[i])) {
    entered++; let d = 1e9; const p = I.p;                  // how far in: distance to the nearest edge of the outline
    for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) { const ex = p[a] - p[b], ey = p[a + 1] - p[b + 1]; let t = ((X[i] - p[b]) * ex + (Y[i] - p[b + 1]) * ey) / (ex * ex + ey * ey || 1); t = Math.max(0, Math.min(1, t)); d = Math.min(d, Math.hypot(X[i] - p[b] - t * ex, Y[i] - p[b + 1] - t * ey)); }
    deepest = Math.max(deepest, d);
  }
  const res = { tracers: start, insideAnOutlineAfter6000Steps: entered, deepestPx: f2(deepest), cellPx: sim.cell };
  console.log(sz, JSON.stringify(res)); save('land_' + sz, res);
}


/* Round 2, P1: do the low islands close? Time-mean speed on each wake axis, 1 and 2 widths downwind of the lee coast,
   in the full picture. The axis follows the mean wind (17 degrees); "reversed" is any mean velocity against the wind there. */
function lee(sz) {
  const { sim, L } = ready(sz), F = C.frame(L), o = [0, 0], u0 = sim.uInf, N = +process.env.STEPS || 20000, M = 50, R = 2.5;
  const acc = F.map(() => new Float64Array(M)), spd = F.map(() => new Float64Array(M)), sig = F.map(() => []); let n = 0;
  sim.step(6000);
  for (let t = 0; t < N; t += 20) {
    sim.step(20); n++;
    F.forEach((f, k) => { for (let m = 0; m < M; m++) { const q = f.at(f.lee + (m + 0.5) * f.D * R / M, 0); sim.sample(q[0], q[1], o); acc[k][m] += (o[0] * f.wx + o[1] * f.wy) / u0; spd[k][m] += Math.hypot(o[0], o[1]) / u0; }
      const p = f.at(f.lee + f.D, 0); sim.sample(p[0], p[1], o); sig[k].push((o[0] * f.nx + o[1] * f.ny) / u0); });
  }
  const res = {};
  F.forEach((f, k) => {
    const at = d => spd[k][Math.min(M - 1, Math.round(d * M / R - 0.5))] / n; let rev = 0, min = 9;
    for (let m = 0; m < M; m++) { const v = acc[k][m] / n; if (v < 0) rev++; if (m > 2) min = Math.min(min, v); }
    res[C.NAMES[k]] = { speedAt1D: f2(at(1)), speedAt2D: f2(at(2)), minAxisVelocity: f2(min), reversedOverD: f2(rev * R / M), swayRmsAt1D: f2(C.wave(sig[k], 20).rms) };
  });
  for (const k of [0, 1, 2, 3]) { const r = res[C.NAMES[k]]; r.pass = r.speedAt1D >= (k === 1 ? 0.6 : 0.75) && r.speedAt2D >= 0.9 && r.reversedOverD === 0; }
  for (const k in res) console.log(sz, k.padEnd(10), JSON.stringify(res[k]));
  save('lee_' + sz, res); return res;
}

/* Round 2, P2 and P3: eddies behind the Big Island, counted honestly.
   A "closed eddy" here is a vortex core by the Q criterion: a connected patch of cells where rotation beats strain
   (Q = -(dudx^2 + dvdy^2) / 2 - dudy dvdx, over (U / D)^2, above QT), at least AMIN D^2 in area, with circulation
   of at least GMIN U D, no more than ASP times longer than wide, clear of the land, and its centre inside the visible box,
   in the Big Island's lee and within 1 D of its wake axis (so Maui's shear layers are not counted). A straight shear layer has Q near zero, so it never counts. */
const QT = +process.env.QT || 1, AMIN = +process.env.AMIN || 0.03, GMIN = +process.env.GMIN || 0.3, ASP = +process.env.ASP || 2;
function cores(sim, f, W, H, list) {
  const g = sim.grid, nx = g.nx, ny = g.ny, ux = sim.field('ux'), uy = sim.field('uy'), solid = sim.field('solid'), c = g.cell, U = sim.uInf / sim.cell, D = f.D / c;
  const q = cores.q && cores.q.length === nx * ny ? cores.q : (cores.q = new Float32Array(nx * ny)), w = cores.w && cores.w.length === nx * ny ? cores.w : (cores.w = new Float32Array(nx * ny)), seen = new Uint8Array(nx * ny), s2 = (U / D) * (U / D);
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i; if (solid[k]) { q[k] = 0; w[k] = 0; continue; }
    const a = 0.5 * (ux[k + 1] - ux[k - 1]), b = 0.5 * (ux[k + nx] - ux[k - nx]), cc = 0.5 * (uy[k + 1] - uy[k - 1]), d = 0.5 * (uy[k + nx] - uy[k - nx]);
    q[k] = (-0.5 * (a * a + d * d) - b * cc) / s2; w[k] = cc - b;
  }
  const out = [], stack = [];
  for (let k0 = nx; k0 < nx * ny - nx; k0++) {
    if (seen[k0] || !(q[k0] > QT)) continue;
    let n = 0, G = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, touch = 0; stack.push(k0); seen[k0] = 1;
    while (stack.length) { const k = stack.pop(), i = k % nx, j = (k - i) / nx; n++; G += w[k]; sx += i; sy += j; sxx += i * i; syy += j * j; sxy += i * j;
      for (const e of [1, -1, nx, -nx]) { const m = k + e; if (m < nx || m >= nx * ny - nx) continue; if (solid[m]) touch = 1; if (!seen[m] && q[m] > QT) { seen[m] = 1; stack.push(m); } } }
    const mx = sx / n, my = sy / n, a = sxx / n - mx * mx + 1 / 12, b = syy / n - my * my + 1 / 12, cxy = sxy / n - mx * my, tr = a + b, det = Math.max(1e-9, a * b - cxy * cxy), l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = det / l1;
    const X = (mx + 0.5) * c - g.padL, Y = (my + 0.5) * c - g.padT, du = X * f.wx + Y * f.wy, dv = X * f.nx + Y * f.ny, o0 = f.at(0, 0), u0 = o0[0] * f.wx + o0[1] * f.wy, v0 = o0[0] * f.nx + o0[1] * f.ny;
    const e = { x: X, y: Y, area: n / (D * D), circ: G / (U * D), aspect: Math.sqrt(l1 / l2), down: (du - u0 - f.lee) / f.D, off: (dv - v0) / f.D, touch };
    if (e.area >= AMIN && Math.abs(e.circ) >= GMIN && e.aspect <= ASP && !touch && X > 0 && X < W && Y > 0 && Y < H && e.down > -0.3 && Math.abs(e.off) < 1) out.push(e);
  }
  if (list) list.push(...out);
  return out;
}
function eddies(sz) {
  const { sim, L, W, H } = ready(sz), F = C.frame(L), big = F[7], maui = F[6], o = [0, 0], u0 = sim.uInf, N = +process.env.STEPS || 30000;
  const sb = [], st = [], sm = [], rows = [], M = 40, rms = new Float64Array(M), mean = new Float64Array(M); let reSum = 0, n = 0;
  sim.step(6000);
  for (let t = 0; t < N; t += 20) {
    sim.step(20); n++; reSum += sim.info.re;
    let p = big.at(big.D * 1.5, 0); sim.sample(p[0], p[1], o); sb.push((o[0] * big.nx + o[1] * big.ny) / u0);
    let tr = 0; for (let m = -5; m <= 5; m++) { p = big.at(big.lee + big.D, m * 0.1 * big.D); sim.sample(p[0], p[1], o); tr += (o[0] * big.nx + o[1] * big.ny) / u0 / 11; } st.push(tr);
    p = maui.at(maui.D * 1.5, 0); sim.sample(p[0], p[1], o); sm.push((o[0] * maui.nx + o[1] * maui.ny) / u0);
    for (let m = 0; m < M; m++) { const q = big.at(big.lee + (m + 0.5) * big.D * 3 / M, 0); sim.sample(q[0], q[1], o); const v = (o[0] * big.nx + o[1] * big.ny) / u0; mean[m] += v; rms[m] += v * v; }
    if (t % 60 === 0) { const e = cores(sim, big, W, H), pos = e.filter(v => v.circ > 0), neg = e.filter(v => v.circ < 0), near = s => s.reduce((a, v) => Math.min(a, v.down), 9);
      rows.push({ i: sb.length - 1, pos: pos.length, neg: neg.length, first: Math.min(near(pos), near(neg)), second: Math.max(near(pos), near(neg)), free: e.filter(v => !v.touch).length }); }
  }
  /* the beat is read from the crosswind velocity averaged across the wake, one width behind the lee coast: a single probe
     on the axis also sees the whole wake swing past as the wind wanders, which is not the shedding */
  const wp = C.wave(sb, 20), wb = C.wave(st, 20), wm = C.wave(sm, 20), ups = wb.ups;
  /* phase of each count within its cycle, eight bins; the worst (smallest) count seen in each bin */
  const bins = Array.from({ length: 8 }, () => ({ n: 0, pos: 9, neg: 9, both: 0, mp: 0, mn: 0 }));
  for (const r of rows) { let a = -1; for (let z = 0; z + 1 < ups.length; z++) if (ups[z] <= r.i && r.i < ups[z + 1]) { a = z; break; } if (a < 0) continue;
    const b = bins[Math.min(7, Math.floor(8 * (r.i - ups[a]) / (ups[a + 1] - ups[a])))]; b.n++; b.pos = Math.min(b.pos, r.pos); b.neg = Math.min(b.neg, r.neg); b.mp += r.pos; b.mn += r.neg; if (r.pos && r.neg) b.both++; }
  let peak = 0; for (let m = 1; m < M; m++) if (rms[m] / n - (mean[m] / n) ** 2 > rms[peak] / n - (mean[peak] / n) ** 2) peak = m;
  const both = rows.filter(r => r.pos && r.neg).length / rows.length, in2 = rows.filter(r => r.second <= 2).length / rows.length, firsts = rows.map(r => r.first).filter(v => v < 9), seconds = rows.map(r => r.second).filter(v => v < 9);
  const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const res = { meanRe: f2(reSum / n), periodSteps: f2(wb.period), periodSeconds: f2(wb.period / sim.stepsPerSec), periodSdPercent: f2(100 * wb.sd / wb.period), cycles: wb.cycles,
    bigAmp: f2(wp.amp), bigRms: f2(wp.rms), probePeriodSeconds: f2(wp.period / sim.stepsPerSec), probePeriodSdPercent: f2(100 * wp.sd / wp.period), transectRms: f2(wb.rms), mauiAmp: f2(wm.amp), mauiRms: f2(wm.rms), mauiPeriodSeconds: f2(wm.period / sim.stepsPerSec),
    samples: rows.length, shareWithBothSigns: f2(both), shareWithBothSignsWithin2D: f2(in2), meanCores: f2(avg(rows.map(r => r.pos + r.neg))), meanFreeCores: f2(avg(rows.map(r => r.free))),
    nearestCoreMeanD: f2(avg(firsts)), nearestOppositeCoreMeanD: f2(avg(seconds)), nearestOppositeCoreMaxD: f2(Math.max(...seconds, 0)), formationLengthD: f2((peak + 0.5) * 3 / M),
    perPhase: bins.map(b => ({ samples: b.n, minPos: b.pos, minNeg: b.neg, meanPos: f2(b.mp / (b.n || 1)), meanNeg: f2(b.mn / (b.n || 1)), bothShare: f2(b.both / (b.n || 1)) })) };
  console.log(sz, JSON.stringify(res, null, 0).replace(/"perPhase":\[/, '\n "perPhase":[\n  ').replace(/\},\{/g, '},\n  {')); save('eddies_' + sz, res); return res;
}

if (require.main !== module) { module.exports = { cores, ready }; return; }
({ lee: () => lee(size), eddies: () => eddies(size), bench, mask, wake: () => wake(size), solo: () => solo(size), stable: () => stable(size, process.argv[4]), land: () => land(size) })[what]();
