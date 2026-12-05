/* IslesFlow: the trade wind over the islands. A copy of research/islands-fluid-sim/demo/sim.js, used offline only
   (flow.js and streaks.js); it adds dump() and load() of the state and options for the wind's wander and a small gust.
   The page never loads it.
   A D2Q9 lattice Boltzmann solver with two relaxation times (TRT, magic parameter 1/4), written for one small
   canvas picture. Land is bounce-back, low islands get a gentle lee drive so the flow closes behind them,
   and a fringe around the padded domain blows the wind in and wipes old wakes out.
   Everything across the interface is in picture space: CSS px from the top left of the box, x right, y down.
   Time is counted in solver steps, and velocities are px per step. One global, no dependencies. */
(function (root) {
  'use strict';
  const ULAT = 0.10;                                   // free stream speed in lattice units
  const PAD = { l: 30, r: 40, t: 20, b: 30 };          // cells of unseen sea around the box (the wind comes from the right)
  const FRINGE = 14, FRINGE_K = 0.3;                   // the outer ring that relaxes to the free stream
  const WANDER_DEG = 4, WANDER_SPD = 0.06;             // the trades are steady, not frozen
  const T_DIR = 41, T_SPD = 67;                        // seconds of wall time for one slow swing of each
  const RE = 125, RE_LO = 90, RE_HI = 200;             // Reynolds number of the Big Island: where it starts, and how far it may drift
  const SWAY = 0.2, SWAY_P = 2.5, SWAY_I = 0.35;       // the wake's target sway (rms crosswind speed over U, 1.5 D downwind) and the gains that hold it
  const DRIVE = 0.03, REACH = 0.6, TAIL = 3, SIDE = 0.6; const BEAT = 1.4, PADDLE1 = 0.008, PADDLE_M = 0.5;
  //                     // lee drive around low islands: strength per step, reach in island radii
  /* warm-up: a half resolution grid, run a little fast, for WARM_WORK cell steps, then a short settle on the real grid.
     That grid is too coarse to shed by itself in every layout, so a paddle behind each tall island rocks the wake
     at its own shedding beat (Strouhal number ST): the real grid inherits rolled up eddies and carries on from there. */
  const WARM_U = 0.13, WARM_RE = 110, WARM_NU = 0.013, WARM_WORK = 9e6, RAMP = 150, SETTLE_STEPS = 100;
  const ST = 0.26, PADDLE = 0.004;                     // the paddle's beat and its push per step, over U
  const U_CAP = 0.29;                                  // the kernel will not relax toward anything faster
  const NU_MIN = 0.01;                                 // below this the lattice gets brittle (tau 0.53)
  const PUSH_MAX = 0.16, PUSH_DU = 0.012, PUSH_R = 10; // soft rock: its top speed (over the ground and through the water), the most it may change u per step (over its radius in cells), its largest radius
  const PUSH_EASE = 30;                                // and it lets go where the water is already squeezed (no push at all 1/30 off rest density)
  /* Niihau, Kauai, Oahu, Molokai, Lanai, Kahoolawe, Maui, Hawaii: the nine channels that must stay open */
  const CHANS = [[0, 1], [1, 2], [2, 3], [3, 6], [3, 4], [4, 6], [4, 5], [5, 6], [6, 7]];
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const x1 = p[j], y1 = p[j + 1], x2 = p[i], y2 = p[i + 1];
      if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) ins = !ins;
    }
    return ins;
  }
  function coastDist(p, x, y) {
    let best = 1e18;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const x1 = p[j], y1 = p[j + 1], ex = p[i] - x1, ey = p[i + 1] - y1;
      let t = ((x - x1) * ex + (y - y1) * ey) / (ex * ex + ey * ey || 1); t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - x1 - t * ex, dy = y - y1 - t * ey, d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }

  /* One lattice, built in a few short stages (a generator, so the caller can stop between them).
     `half` is 1 for the real grid and 2 for the warm-up grid: cells twice the size, half the pads. */
  function* lattice(o, half, U, nu) {
    const c = o.cell * half, pad = o.pad, padL = Math.round(pad.l / half), padT = Math.round(pad.t / half);
    const nx = Math.ceil(o.width / c) + padL + Math.round(pad.r / half), ny = Math.ceil(o.height / c) + padT + Math.round(pad.b / half), n = nx * ny;
    const G = { nx, ny, n, c, half, U, tick: 0, ramp: 0, ox: padL * c, oy: padT * c, f: [], g: [], rho0: 0, omP: 1 / (3 * nu + 0.5), omM: 1 / (0.5 + 0.25 / (3 * nu)) };
    for (let q = 0; q < 9; q++) { G.f.push(new Float64Array(n)); G.g.push(new Float64Array(n)); }
    G.ux = new Float32Array(n); G.uy = new Float32Array(n); G.nu = new Float32Array(n).fill(nu);
    const solid = G.solid = new Uint8Array(n), owner = new Int8Array(n).fill(-1), drive = G.drive = new Float32Array(n);
    const px = i => (i + 0.5) * c - G.ox, py = j => (j + 0.5) * c - G.oy;
    const span = (lo, hi, m) => [Math.max(1, Math.floor(lo)), Math.min(m - 2, Math.ceil(hi))];
    yield;

    /* land: a cell is land when its centre is inside an outline */
    for (let k = 0; k < o.islands.length; k++) {
      const I = o.islands[k], [i0, i1] = span((I.box[0] + G.ox) / c - 1, (I.box[2] + G.ox) / c, nx), [j0, j1] = span((I.box[1] + G.oy) / c - 1, (I.box[3] + G.oy) / c, ny);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (inside(I.p, px(i), py(j))) owner[j * nx + i] = k;
      yield;
    }

    /* channels: each keeps a real opening. Walk the shortest crossing (and a parallel line each side); where less
       than `need` cells of water lie along it, take land cells off the lower of the two islands. A small island
       never gives up more than half of itself: after that the cells come off the other shore. */
    const left = o.islands.map(() => 0), least = []; for (let k = 0; k < n; k++) if (owner[k] >= 0) left[owner[k]]++;
    for (let k = 0; k < left.length; k++) least.push(Math.ceil(left[k] / 2));
    for (const [a, b] of CHANS) {
      const A = o.islands[a], B = o.islands[b]; if (!A || !B) continue;
      const P = A.p, Q = B.p; let best = 1e18, x1 = 0, y1 = 0, x2 = 0, y2 = 0;
      for (let i = 0; i < P.length; i += 2) for (let j = 0; j < Q.length; j += 2) {
        const d = (P[i] - Q[j]) * (P[i] - Q[j]) + (P[i + 1] - Q[j + 1]) * (P[i + 1] - Q[j + 1]);
        if (d < best) { best = d; x1 = P[i]; y1 = P[i + 1]; x2 = Q[j]; y2 = Q[j + 1]; }
      }
      const low = A.peak <= B.peak ? a : b, need = half > 1 ? 1 : (a === 6 && b === 7 ? 3 : 2);
      const len = Math.sqrt(best) / c || 1e-6, dx = (x2 - x1) / c / len, dy = (y2 - y1) / c / len, dom = Math.max(Math.abs(dx), Math.abs(dy));
      const gx = (x1 + G.ox) / c, gy = (y1 + G.oy) / c;
      const land = (t, off) => {
        const i = Math.floor(gx + dx * t - dy * off), j = Math.floor(gy + dy * t + dx * off);
        return i < 1 || j < 1 || i > nx - 2 || j > ny - 2 ? -2 : owner[j * nx + i] >= 0 ? j * nx + i : -1;
      };
      for (let off = -0.7; off < 1; off += 0.7) for (let pass = 0; pass < 24; pass++) {
        /* the run of water through the middle of the crossing, in cells, and the nearest land of the lower island */
        let open = land(len / 2, off) < 0 ? 0.25 : 0, hit = -1;
        for (let sgn = -1; sgn <= 1 && open > 0; sgn += 2) for (let t = 0.25; t <= len / 2 + 3 && land(len / 2 + sgn * t, off) < 0; t += 0.25) open += 0.25;
        if (open * dom >= need) break;
        const from = left[low] > least[low] ? low : a + b - low;
        for (let t = 0; t <= len / 2 + 3 && hit < 0; t += 0.25) for (let sgn = -1; sgn <= 1; sgn += 2) {
          const k = land(len / 2 + sgn * t, off); if (k >= 0 && owner[k] === from) { hit = k; break; }
        }
        if (hit < 0) break;
        owner[hit] = -1; left[from]--;
      }
    }
    for (let k = 0; k < n; k++) { solid[k] = owner[k] >= 0 ? 1 : 0; if (!solid[k]) G.rho0++; }
    yield;

    /* the lee drive: around a low island the water is eased back toward the free stream, as if the wind that went
       over the top came down again. So low islands bend the streams and let them close, with no wake to shed.
       A low island sitting in the wind shadow of a tall one gets none: that water belongs to the tall island's wake. */
    for (const I of o.islands) {
      const amp = (1 - I.h) * (1 - I.shelter) * o.drive * half * U / ULAT; if (!(amp > 0)) continue;
      const tk = (o.weak && o.weak.includes(o.islands.indexOf(I)) ? 0.03 : o.tailA) / o.drive / Math.sqrt(1 - I.h); const L = Math.max(o.reach * I.rad, 1.5 * c), reach = Math.max(2.2 * L, o.tail * I.rad * 2.6 + I.rad * 2);
      const [i0, i1] = span((I.box[0] - reach + G.ox) / c, (I.box[2] + reach + G.ox) / c, nx), [j0, j1] = span((I.box[1] - reach + G.oy) / c, (I.box[3] + reach + G.oy) / c, ny);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const q = j * nx + i; if (solid[q]) continue;
        const x = px(i), y = py(j), d = coastDist(I.p, x, y) / L; let v = amp * Math.exp(-d * d);
        const du = (x * o.wx + y * o.wy - I.lee) / (o.tail * I.rad), dv = Math.max(0, Math.abs(x * o.wy - y * o.wx - I.cv) - 0.5 * I.across) / (o.side * I.rad);
        if (o.tail > 0 && x * o.wx + y * o.wy > I.cu) v = Math.max(v, amp * tk * Math.exp(-(du > 0 ? du * du : 0) - dv * dv));
        v = Math.min(0.5, v);
        if (v > drive[q]) drive[q] = v;
      }
      yield;
    }
    let m = 0; for (let k = 0; k < n; k++) if (drive[k] > 0.0015 * half) m++;
    G.dk = new Int32Array(m); m = 0; for (let k = 0; k < n; k++) if (drive[k] > 0.0015 * half) G.dk[m++] = k;

    /* the fringe: which cells, and how hard each is pulled to the free stream. The upwind and downwind ends take
       the full pull (wind in, wakes out). The two sides only have their pressure pinned, so water the islands push
       aside can leave instead of squeezing past them. Rows 0 and ny - 1 are simply held at the free stream. */
    const F = Math.round(FRINGE / half), ramp = e => FRINGE_K * (F - e) * (F - e) / (F * F), idx = [], idy = [];
    for (let j = 1; j < ny - 1; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, ex = Math.min(i, nx - 1 - i), ey = Math.min(j, ny - 1 - j); if (solid[k]) continue;
      if (ex < F || (ey < F && !o.open)) idx.push(k, ramp(o.open ? ex : Math.min(ex, ey))); else if (ey < F) idy.push(k, ramp(ey));
    }
    const split = a => { const k = new Int32Array(a.length / 2), v = new Float32Array(a.length / 2); for (let z = 0; z < k.length; z++) { k[z] = a[2 * z]; v[z] = a[2 * z + 1]; } return [k, v]; };
    [G.fi, G.fs] = split(idx); [G.gi, G.gs] = split(idy);
    G.pinned = []; for (let i = 0; i < nx; i++) G.pinned.push(i, n - 1 - i); G.pinned.push(nx, n - nx - 1);
    return G;
  }

  const EQ = new Float64Array(9);
  function feq(rho, ux, uy) {
    const u = 1 - 1.5 * (ux * ux + uy * uy), a = rho / 9, b = rho / 36, p = ux + uy, m = uy - ux;
    EQ[0] = rho * 4 / 9 * u;
    EQ[1] = a * (u + 3 * ux + 4.5 * ux * ux); EQ[3] = a * (u - 3 * ux + 4.5 * ux * ux);
    EQ[2] = a * (u + 3 * uy + 4.5 * uy * uy); EQ[4] = a * (u - 3 * uy + 4.5 * uy * uy);
    EQ[5] = b * (u + 3 * p + 4.5 * p * p); EQ[7] = b * (u - 3 * p + 4.5 * p * p);
    EQ[6] = b * (u + 3 * m + 4.5 * m * m); EQ[8] = b * (u - 3 * m + 4.5 * m * m);
    return EQ;
  }
  function setCell(G, k, rho, ux, uy) {
    feq(rho, ux, uy); for (let q = 0; q < 9; q++) G.f[q][k] = EQ[q];
    G.ux[k] = ux; G.uy[k] = uy;
  }

  /* One step: pull, collide, fringe. Returns the total mass seen, which is NaN if anything blew up. */
  function advance(G, tx, ty) {
    const nx = G.nx, S = G.solid, wp = G.omP, wm = G.omM, UX = G.ux, UY = G.uy, a = G.f, b = G.g;
    const a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3], a4 = a[4], a5 = a[5], a6 = a[6], a7 = a[7], a8 = a[8];
    const b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3], b4 = b[4], b5 = b[5], b6 = b[6], b7 = b[7], b8 = b[8];
    let sum = 0;
    for (let k = nx + 1, e = G.n - nx - 1; k < e; k++) {
      const f0 = a0[k], f1 = a1[k - 1], f2 = a2[k - nx], f3 = a3[k + 1], f4 = a4[k + nx];
      const f5 = a5[k - nx - 1], f6 = a6[k - nx + 1], f7 = a7[k + nx + 1], f8 = a8[k + nx - 1];
      if (S[k]) { b0[k] = f0; b1[k] = f3; b3[k] = f1; b2[k] = f4; b4[k] = f2; b5[k] = f7; b7[k] = f5; b6[k] = f8; b8[k] = f6; continue; }
      const rho = f0 + f1 + f2 + f3 + f4 + f5 + f6 + f7 + f8, ir = 1 / rho;
      let ux = (f1 + f5 + f8 - f3 - f6 - f7) * ir, uy = (f2 + f5 + f6 - f4 - f7 - f8) * ir; const uu = ux * ux + uy * uy;
      if (uu > U_CAP * U_CAP) { const z = U_CAP / Math.sqrt(uu); ux *= z; uy *= z; }      // never reached in normal flow
      UX[k] = ux; UY[k] = uy; sum += rho;
      const u = 1 - 1.5 * (ux * ux + uy * uy), r9 = rho / 9, r36 = rho / 36, p = ux + uy, m = uy - ux;
      b0[k] = f0 - wp * (f0 - 4 * r9 * u);
      let s = wp * (0.5 * (f1 + f3) - r9 * (u + 4.5 * ux * ux)), d = wm * (0.5 * (f1 - f3) - r9 * 3 * ux);
      b1[k] = f1 - s - d; b3[k] = f3 - s + d;
      s = wp * (0.5 * (f2 + f4) - r9 * (u + 4.5 * uy * uy)); d = wm * (0.5 * (f2 - f4) - r9 * 3 * uy);
      b2[k] = f2 - s - d; b4[k] = f4 - s + d;
      s = wp * (0.5 * (f5 + f7) - r36 * (u + 4.5 * p * p)); d = wm * (0.5 * (f5 - f7) - r36 * 3 * p);
      b5[k] = f5 - s - d; b7[k] = f7 - s + d;
      s = wp * (0.5 * (f6 + f8) - r36 * (u + 4.5 * m * m)); d = wm * (0.5 * (f6 - f8) - r36 * 3 * m);
      b6[k] = f6 - s - d; b8[k] = f8 - s + d;
    }
    const dk = G.dk, dv = G.drive;
    for (let z = 0; z < dk.length; z++) {
      const k = dk[z], ax = dv[k] * (tx - UX[k]) / 3, ay = dv[k] * (ty - UY[k]) / 3, p = (ax + ay) / 4, m = (ay - ax) / 4;
      b1[k] += ax; b3[k] -= ax; b2[k] += ay; b4[k] -= ay; b5[k] += p; b7[k] -= p; b6[k] += m; b8[k] -= m;
    }
    feq(1, tx, ty);
    const fi = G.fi, fs = G.fs;
    for (let q = 0; q < 9; q++) { const bq = b[q], t = EQ[q]; for (let z = 0; z < fi.length; z++) { const k = fi[z]; bq[k] += fs[z] * (t - bq[k]); } }
    const gi = G.gi, gs = G.gs, t0 = EQ[0], t1 = 0.5 * (EQ[1] + EQ[3]), t2 = 0.5 * (EQ[2] + EQ[4]), t5 = 0.5 * (EQ[5] + EQ[7]), t6 = 0.5 * (EQ[6] + EQ[8]);
    for (let z = 0; z < gi.length; z++) {
      const k = gi[z], g = gs[z]; b0[k] += g * (t0 - b0[k]);
      let d = g * (t1 - 0.5 * (b1[k] + b3[k])); b1[k] += d; b3[k] += d;
      d = g * (t2 - 0.5 * (b2[k] + b4[k])); b2[k] += d; b4[k] += d;
      d = g * (t5 - 0.5 * (b5[k] + b7[k])); b5[k] += d; b7[k] += d;
      d = g * (t6 - 0.5 * (b6[k] + b8[k])); b6[k] += d; b8[k] += d;
    }
    G.f = b; G.g = a;
    return sum;
  }
  function pin(G, tx, ty) {
    feq(1, tx, ty);
    for (const k of G.pinned) { for (let q = 0; q < 9; q++) G.f[q][k] = G.g[q][k] = EQ[q]; G.ux[k] = tx; G.uy[k] = ty; }
  }

  function create(opts) {
    const W = opts.width, H = opts.height, Nvis = W >= 400 ? 15000 : 9000;
    const cell = opts.cell || Math.max(1, Math.round(Math.sqrt(W * H / Nvis) * 4) / 4);
    const U = opts.u || ULAT, wind0 = (opts.windDeg === undefined ? 17 : opts.windDeg) * Math.PI / 180;
    const stepsPerSec = (opts.speed || 26) / (U * cell), wander = opts.wander === undefined ? 1 : opts.wander;
    const seed = opts.seed || 1, wx = -Math.cos(wind0), wy = Math.sin(wind0);          // downwind; across the wind is (wy, -wx)
    const islands = (opts.islands || []).map(I => {
      const p = I.p; let a = 1e9, b = 1e9, c = -1e9, d = -1e9, lo = 1e9, hi = -1e9, l2 = 1e9, h2 = -1e9;
      for (let i = 0; i < p.length; i += 2) {
        a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]);
        const v = p[i] * wy - p[i + 1] * wx, u = p[i] * wx + p[i + 1] * wy; lo = Math.min(lo, v); hi = Math.max(hi, v); l2 = Math.min(l2, u); h2 = Math.max(h2, u);
      }
      const peak = I.peak || 0;
      return { p, peak, box: [a, b, c, d], rad: Math.sqrt((c - a) * (d - b)) * 0.5, across: hi - lo, cu: (l2 + h2) / 2, cv: (lo + hi) / 2, lee: h2,
        h: Math.max(0, Math.min(1, (peak - 1000) / 1200)), shelter: 0 };
    });
    for (const I of islands) for (const T of islands) if (T.h >= 1 && I.h < 1 && I.cu > T.cu && I.cu - T.cu < 4 * T.across)
      I.shelter = Math.max(I.shelter, Math.min(1, Math.max(0, (0.5 * (T.across + I.across) - Math.abs(I.cv - T.cv)) / I.across)));
    /* viscosity from the widest island across the wind (the Big Island) and the Reynolds number asked for */
    const D = Math.max(4, islands.reduce((m, I) => Math.max(m, I.across), 0) / cell), re = opts.re || RE;
    const nu = U * D / re, pad = opts.pad || PAD;
    const o = { width: W, height: H, cell, islands, pad, drive: opts.drive === undefined ? DRIVE : opts.drive, reach: opts.reach || REACH, open: opts.open === undefined ? 1 : opts.open,
      tail: opts.tail === undefined ? TAIL : opts.tail, tailA: opts.tailA || 0.14, weak: opts.weak, side: opts.side || SIDE, wx, wy };
    const X = Object.assign({ sway: SWAY, beat: BEAT, pad1: PADDLE1, padM: PADDLE_M, pu: 0.5, pr: 0.4, reLo: RE_LO, reHi: RE_HI, tLo: 10, tHi: 14.5, same: 1, beatM: 1.15 }, opts.x || {});
    const nx0 = Math.ceil(W / cell) + pad.l + pad.r, ny0 = Math.ceil(H / cell) + pad.t + pad.b;
    let fine = null, coarse = null, cur = null, boot = null, ready = false, fails = opts.coarse === 0 ? 1 : 0, time = 0, tx = 0, ty = 0, warmCopy = null, warmTime = 0, vort = null;
    const rock = { x: 0, y: 0, vx: 0, vy: 0, r: 1, k: 0 };
    /* The wake keeper. How hard the Big Island sheds depends on the shape of the box as well as on Re, so a fixed Re
       is lively in one layout and dead in the next. Instead we watch the crosswind speed 1.5 D behind the island and
       let Re drift, slowly, so the sway holds near SWAY: thinner water if the wake goes flat, thicker if it gets wild. */
    const big = islands.reduce((m, I) => (!m || I.across > m.across ? I : m), null), adapt = opts.adapt === undefined ? 1 : opts.adapt;
    const probe = big ? [(big.cu + 1.5 * big.across) * wx + big.cv * wy, (big.cu + 1.5 * big.across) * wy - big.cv * wx] : [0, 0];
    /* each tall island's paddle beat, in steps: a little faster than it would shed by itself, and for the Big Island
       held between T_LO and T_HI seconds so the eddies are small enough for two of them to fit in the picture */
    for (const I of islands) { const t = I.across / (ST * X.beat * (opts.speed || 26)); I.beat = stepsPerSec * (I === big || X.same ? Math.max(X.tLo, Math.min(X.tHi, big.across / (ST * X.beat * (opts.speed || 26)))) : t * X.beat / X.beatM); }
    const beat = 16 / (D / (0.26 * U)), keeper = { re, mean: 0, vari: SWAY * SWAY, bias: 0, v: [0, 0] };
    function keepWake(G) {
      const K = keeper, v = sample(probe[0], probe[1], K.v), s = (v[0] * wy - v[1] * wx) / (U * cell);
      K.mean += beat / 1.5 * (s - K.mean); K.vari += beat / 1.5 * ((s - K.mean) * (s - K.mean) - K.vari);
      const e = Math.sqrt(K.vari) - X.sway; K.bias = Math.max(-0.5, Math.min(0.5, K.bias - SWAY_I * beat / 8 * e));
      K.re = Math.max(X.reLo, Math.min(X.reHi, re * Math.exp(K.bias - SWAY_P * e)));
      const n = Math.max(NU_MIN, U * D / K.re); G.omP = 1 / (3 * n + 0.5); G.omM = 1 / (0.5 + 0.25 / (3 * n));
    }

    function wind(t) {
      const s = t / stepsPerSec * 2 * Math.PI;
      const ang = wind0 + wander * (opts.wanderDeg || WANDER_DEG) * Math.PI / 180 * (opts.tDirSteps ? Math.sin(2 * Math.PI * t / opts.tDirSteps + seed) + 0.5 * Math.sin(2 * Math.PI * t / (opts.tDirSteps * 0.37) + 2 * seed) : Math.sin(s / T_DIR + seed)) + (opts.gust || 0) * Math.PI / 180 * Math.sin(2 * Math.PI * t / (opts.tGust || 300));
      const spd = U * (1 + wander * WANDER_SPD * (opts.tSpdSteps ? Math.sin(2 * Math.PI * t / opts.tSpdSteps + 1.7 * seed) : Math.sin(s / T_SPD + 1.7 * seed)));
      tx = -Math.cos(ang) * spd; ty = Math.sin(ang) * spd;
    }
    /* still water. The wind then rises over the first RAMP steps: an abrupt start would send a shock off every coast. */
    function init(G) {
      for (let k = 0; k < G.n; k++) setCell(G, k, 1, 0, 0);
      G.tick = 0; G.ramp = RAMP;
    }
    /* the warm-up paddle: a sideways push in a blob just behind each tall island, swinging at that island's beat */
    function paddle(G) {
      const c = G.c, f = G.f, nx = G.nx;
      for (let z = 0; z < islands.length; z++) {
        const I = islands[z]; if (I.h < 1) continue;
        const u = I.lee + X.pu * I.across, r = X.pr * I.across / c, gx = (u * wx + I.cv * wy + G.ox) / c - 0.5, gy = (u * wy - I.cv * wx + G.oy) / c - 0.5;
        const a = (G === fine ? X.pad1 * 30.5 / D * (I === big ? 1 : X.padM) : PADDLE * (I === big ? 1 : 0.5)) * G.U * Math.sin(2 * Math.PI * time / I.beat + z + seed) / 3, ax = a * wy, ay = -a * wx;
        for (let j = Math.max(1, Math.ceil(gy - 2 * r)); j <= Math.min(G.ny - 2, gy + 2 * r); j++) for (let i = Math.max(1, Math.ceil(gx - 2 * r)); i <= Math.min(nx - 2, gx + 2 * r); i++) {
          const k = j * nx + i, w = Math.exp(-((i - gx) * (i - gx) + (j - gy) * (j - gy)) / (r * r)), x = ax * w, y = ay * w; if (G.solid[k]) continue;
          f[1][k] += x; f[3][k] -= x; f[2][k] += y; f[4][k] -= y; f[5][k] += (x + y) / 4; f[7][k] -= (x + y) / 4; f[6][k] += (y - x) / 4; f[8][k] -= (y - x) / 4;
        }
      }
    }
    /* hand the half resolution state to the real grid, as equilibrium, a few rows at a time */
    function* upsample() {
      const A = coarse, B = fine, rho = new Float32Array(A.n), m = B.U / A.U;
      for (let k = 0; k < A.n; k++) { let s = 0; if (A.solid[k]) s = 1; else for (let q = 0; q < 9; q++) s += A.f[q][k]; rho[k] = s; }
      for (let j = 0; j < B.ny; j++) {
        for (let i = 0; i < B.nx; i++) {
          const k = j * B.nx + i; if (B.solid[k]) { setCell(B, k, 1, 0, 0); continue; }
          let gx = ((i + 0.5) * B.c - B.ox + A.ox) / A.c - 0.5, gy = ((j + 0.5) * B.c - B.oy + A.oy) / A.c - 0.5;
          gx = Math.max(0, Math.min(A.nx - 1.001, gx)); gy = Math.max(0, Math.min(A.ny - 1.001, gy));
          const i0 = gx | 0, j0 = gy | 0, fx = gx - i0, fy = gy - j0, q = j0 * A.nx + i0, r = q + A.nx;
          const w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
          setCell(B, k, 1 + m * m * (w0 * rho[q] + w1 * rho[q + 1] + w2 * rho[r] + w3 * rho[r + 1] - 1),
            m * (w0 * A.ux[q] + w1 * A.ux[q + 1] + w2 * A.ux[r] + w3 * A.ux[r + 1]), m * (w0 * A.uy[q] + w1 * A.uy[q + 1] + w2 * A.uy[r] + w3 * A.uy[r + 1]));
        }
        if ((j & 15) === 15) yield;
      }
      pin(B, tx, ty);
    }
    /* the whole warm-up, one small piece per next(): build the half grid, run it, build the real grid, hand over, settle.
       If the half grid ever blows up we start again straight on the real one. */
    function* booting() {
      time = 0;
      if (!fails) {
        if (!coarse) coarse = yield* lattice(o, 2, WARM_U, Math.max(WARM_NU, WARM_U * D / 2 / WARM_RE));
        init(coarse); cur = coarse; yield;
        for (let s = WARM_WORK / coarse.n; s > 0; s--) { if (!one(coarse)) { fails++; return; } yield; }
        time = Math.round(time);
      }
      if (!fine) fine = yield* lattice(o, 1, U, Math.max(NU_MIN, nu));
      if (fails) init(fine); else yield* upsample();
      cur = fine; yield;
      for (let s = SETTLE_STEPS + (fails ? 2 * RAMP : 0); s > 0 && fails < 4; s--) { if (!one(fine)) { fails++; return; } yield; }
      time = Math.round(time);
      warmCopy = fine.f.map(a => a.slice()); warmCopy.push(fine.ux.slice(), fine.uy.slice()); warmTime = time;
      coarse = null; ready = true;
    }
    function restore() {
      if (!ready) return;
      for (let q = 0; q < 9; q++) fine.f[q].set(warmCopy[q]);
      fine.ux.set(warmCopy[9]); fine.uy.set(warmCopy[10]); time = warmTime; rock.k = 0; fine.tick = 0;
    }

    /* the soft rock: inside a Gaussian, pull the water toward the rock's own velocity (a Brinkman penalty).
       Its speed, its size and the change per step are capped, and it eases off where the water is already under
       pressure, so no amount of cursor abuse can shock the lattice. */
    function shove(G) {
      const c = G.c, gx = (rock.x + G.ox) / c - 0.5, gy = (rock.y + G.oy) / c - 0.5, r = Math.max(1.2, Math.min(PUSH_R, rock.r / c)), R = 2 * r;
      let vx = rock.vx / c, vy = rock.vy / c; const sp = Math.hypot(vx, vy);
      if (!(sp >= 0) || !(gx > -1e6 && gx < 1e6 && gy > -1e6 && gy < 1e6)) return;
      if (sp > PUSH_MAX) { vx *= PUSH_MAX / sp; vy *= PUSH_MAX / sp; }
      const rel = Math.hypot(vx - tx, vy - ty); if (rel > PUSH_MAX) { vx = tx + (vx - tx) * PUSH_MAX / rel; vy = ty + (vy - ty) * PUSH_MAX / rel; }
      const i0 = Math.max(1, Math.ceil(gx - R)), i1 = Math.min(G.nx - 2, Math.floor(gx + R)), j0 = Math.max(1, Math.ceil(gy - R)), j1 = Math.min(G.ny - 2, Math.floor(gy + R));
      const f = G.f, k0 = Math.min(1, rock.k), du = PUSH_DU / r;      // a wide rock must brake the water slowly, or it rings
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * G.nx + i, d2 = ((i - gx) * (i - gx) + (j - gy) * (j - gy)) / (r * r);
        if (G.solid[k] || d2 > 4) continue;
        let rho = 0; for (let q = 0; q < 9; q++) rho += f[q][k];
        const ux = (f[1][k] + f[5][k] + f[8][k] - f[3][k] - f[6][k] - f[7][k]) / rho, uy = (f[2][k] + f[5][k] + f[6][k] - f[4][k] - f[7][k] - f[8][k]) / rho;
        const g = k0 * Math.exp(-d2) * Math.max(0, 1 - PUSH_EASE * Math.abs(rho - 1)); let ax = g * (vx - ux), ay = g * (vy - uy); const am = Math.hypot(ax, ay);
        if (am > du) { ax *= du / am; ay *= du / am; }
        feq(rho, ux, uy); for (let q = 0; q < 9; q++) f[q][k] -= EQ[q];
        feq(rho, ux + ax, uy + ay); for (let q = 0; q < 9; q++) f[q][k] += EQ[q];
      }
    }

    /* one step of a grid; false if the mass went wrong (a NaN anywhere shows up here within a step) */
    function one(G) {
      const r = G.tick < G.ramp ? G.tick / G.ramp : 1, k = G.U / U * r * r * (3 - 2 * r);
      if ((G.tick++ & 15) === 0 || r < 1) { wind(time); pin(G, tx * k, ty * k); if (adapt && ready && big) keepWake(G); }
      const sum = advance(G, tx * k, ty * k);
      if (G !== fine || X.pad1 > 0) paddle(G); if (G === fine && rock.k > 0) shove(G);
      time += G.half * k;
      return sum > 0.9 * G.rho0 && sum < 1.1 * G.rho0;
    }
    function warm(budgetMs) {
      const t0 = now(), from = time;
      while (!ready) {
        if (!boot) boot = booting();
        if (boot.next().done) boot = null;
        if (now() - t0 >= budgetMs) break;
      }
      return { done: ready, steps: Math.max(0, time - from) };
    }
    function step(n) {
      while (!ready) warm(1e9);
      for (let s = 0; s < n; s++) if (!one(fine)) restore();
    }
    function sample(x, y, out) {
      const G = cur; if (!G) { out[0] = tx * cell; out[1] = ty * cell; return out; }
      const c = G.c, gx = (x + G.ox) / c - 0.5, gy = (y + G.oy) / c - 0.5, s = cell * U / G.U;
      if (!(gx >= 0 && gy >= 0 && gx < G.nx - 1 && gy < G.ny - 1)) { out[0] = tx * cell; out[1] = ty * cell; return out; }
      const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, k = j * G.nx + i, r = k + G.nx, X = G.ux, Y = G.uy;
      const w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
      out[0] = (w0 * X[k] + w1 * X[k + 1] + w2 * X[r] + w3 * X[r + 1]) * s;
      out[1] = (w0 * Y[k] + w1 * Y[k + 1] + w2 * Y[r] + w3 * Y[r + 1]) * s;
      return out;
    }
    function push(x, y, vx, vy, r, k) {
      rock.x = +x || 0; rock.y = +y || 0; rock.vx = +vx || 0; rock.vy = +vy || 0; rock.r = +r > 0 ? +r : 1; rock.k = +k > 0 ? +k : 0;
    }
    function field(name) {
      const G = cur; if (!G) return name === 'solid' ? new Uint8Array(nx0 * ny0) : new Float32Array(nx0 * ny0);
      if (name !== 'vort') return G[name === 'ux' || name === 'uy' || name === 'solid' || name === 'drive' ? name : 'nu'];
      if (!vort || vort.length !== G.n) vort = new Float32Array(G.n);
      for (let j = 1; j < G.ny - 1; j++) for (let i = 1; i < G.nx - 1; i++) {
        const k = j * G.nx + i;
        vort[k] = G.solid[k] ? 0 : 0.5 * (G.uy[k + 1] - G.uy[k - 1] - G.ux[k + G.nx] + G.ux[k - G.nx]);
      }
      return vort;
    }
    function stats() {
      const G = cur; let maxU = 0, minRho = 1e9, maxRho = -1e9, nan = false;
      if (!G) return { maxU: U, minRho: 1, maxRho: 1, nan };
      for (let k = G.nx + 1; k < G.n - G.nx - 1; k++) {
        if (G.solid[k]) continue;
        let rho = 0; for (let q = 0; q < 9; q++) rho += G.f[q][k];
        const u = Math.hypot(G.ux[k], G.uy[k]);
        if (!(rho === rho) || !(u === u)) nan = true;
        if (u > maxU) maxU = u; if (rho < minRho) minRho = rho; if (rho > maxRho) maxRho = rho;
      }
      return { maxU, minRho, maxRho, nan };
    }

    wind(0);
    return {
      dump() { return { f: fine.f.map(a => Buffer.from(a.buffer)), ux: Buffer.from(fine.ux.buffer), uy: Buffer.from(fine.uy.buffer), time }; },
      load(st) { for (let q = 0; q < 9; q++) fine.f[q].set(new Float64Array(st.f[q].buffer, st.f[q].byteOffset, fine.n)); fine.ux.set(new Float32Array(st.ux.buffer, st.ux.byteOffset, fine.n)); fine.uy.set(new Float32Array(st.uy.buffer, st.uy.byteOffset, fine.n)); time = st.time; fine.tick = 16; },
      get fine() { return fine; },
      cell, stepsPerSec, uInf: U * cell, warm, step, sample, push, stats, field, reset: restore,
      get time() { return time; },
      get grid() { const G = cur; return G ? { nx: G.nx, ny: G.ny, padL: G.ox, padT: G.oy, cell: G.c } : { nx: nx0, ny: ny0, padL: pad.l * cell, padT: pad.t * cell, cell }; },
      get info() { return { nu, re: keeper.re, sway: Math.sqrt(keeper.vari), D, tau: 3 * nu + 0.5, u: U, fails, islands: islands.map(I => ({ h: I.h, shelter: I.shelter, across: I.across })) }; }
    };
  }
  root.IslesFlow = { create };
})(typeof window !== 'undefined' ? window : globalThis);
