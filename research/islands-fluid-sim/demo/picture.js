/* The intro's picture: Hawaii in an A/B test, now with live water (see the .isles note in the CSS for the idea).
   The land is laid out and stippled exactly as before, once per layout, into an offscreen canvas. The sea is a
   lattice Boltzmann flow (IslesFlow, sim.js): the trade wind comes in from the east northeast, bends around every
   coast, speeds up through the channels and curls into slow eddies behind the tall islands. Every sea mark is a
   visitor riding that wind: released from a fixed spot on the windward edges, one stream per spot, like smoke
   wires. Each stream is a chain: where the water stretches it, a mark is added halfway between two neighbours, and
   where it squeezes, one fades out, so every stream stays a line you can follow through every fold. Control streams
   are small squares, the variant small dots (spaced a little closer, so a few more of them). One yellow dot is you. The cursor is a soft rock in the water: the streams part around it,
   and a moving cursor drags water along. Runs at 30 fps, only while the picture is on screen and the tab is shown.
   With reduced motion it is one still frame. ?sim=stub uses an analytic flow, ?debug=1 shows a HUD (?debug=vort
   adds the vorticity). */
(function () {
  'use strict';
  const host = document.querySelector('.isles'); if (!host) return;
  const cv = host.querySelector('canvas'), blob = host.querySelector('.isles-data');
  const ctx = cv && cv.getContext && cv.getContext('2d'); if (!ctx || !blob) return;
  const MAP = JSON.parse(blob.textContent);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const QS = location.search;
  const FLOW = (/[?&]sim=stub/.test(QS) && window.IslesFlowStub) || window.IslesFlow || window.IslesFlowStub || null;
  const DEBUG = /[?&]debug=/.test(QS), VORT = /[?&]debug=vort/.test(QS);

  /* the look, in CSS pixels */
  const WIND_DEG = 17, WIND = WIND_DEG * Math.PI / 180;   // the trade wind: leftward and a little down
  const ALONG = 8, ACROSS = 15;           // marks along a control stream at free stream speed, and the gap between streams
  const LIFT = 1.12;                      // the variant's edge over control: its marks sit this much closer along a stream
  const LAND = 4.2;                       // land stipple spacing
  const LEVELS = [250, 900, 1700, 2600, 3500];   // contour lines, in metres: a thin gap in the stipple at each
  const SHORE = 26;                       // coast() looks this far (plus 60) for a coast
  const EDGE = 30, GROW = 12;             // marks shrink away within EDGE of the edges and die GROW outside them
  const KEEP = 2.5;                       // no mark comes closer than this to a coast
  const LIFE = 75, EASE = 0.4;            // seconds a mark may live, and the yellow dot's grow and shrink time
  const EASE_IN = 0.2, EASE_OUT = 0.3;    // a sea mark grows in and fades out this fast (s)
  const STRETCH = 1.5, SQUEEZE = 0.5, BREAK = 6;   // chain links: add a mark past STRETCH x spacing, drop one under SQUEEZE, give up past BREAK
  const ROCK = 22, ROCK_K = 0.25, ROCK_V = 2.2, ROCK_OUT = 0.3;   // the cursor: radius, strength, speed cap (x free stream), ease out (s)
  const NUDGE = 26, NUDGE_V = 60, MAXV = 4;   // marks near the cursor drift outward, up to NUDGE_V px/s; never faster than MAXV x free stream
  const TAP = 0.6;                        // a tap holds the rock this long (s)
  const FPS = 30, MAXSTEPS = 4;
  const CAP_MIN = 1500, CAP_MAX = 3400;   // most marks: 1,500 on a phone, 3,000 at 1440, 3,400 on the wide band (by box area)
  const YOU_STILL = 12;                   // you start again after sitting nearly still this long (s)

  /* a repeatable random number per grid cell, so nothing shimmers between redraws */
  const rnd = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  let seed = 1;                           // and a small seeded generator for the moving parts, so runs repeat
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const LT = new Float32Array(4); let expect = 0, sea = 0, W = 0, H = 0, dpr = 1, z = 1, fit = null, isles = [], tall = [], col = {};
  let phase = 0, sim = null, U = 0.4, SPS = 65, gen = 0, ready = false, fadeAt = 0;
  const V = new Float32Array(2);          // the one sample buffer
  /* the land, drawn once per layout or theme */
  const lcv = document.createElement('canvas'), lctx = lcv.getContext('2d');
  let LX, LY, LR, LK, nL = 0;
  /* the coast distance grid: signed px (negative on land), every 2 px, from -16 */
  const GS = 2, G0 = -16; let DG = null, gnx = 0, gny = 0, GX = 0, GY = 0;
  /* emitters, tracers, bins */
  let nE = 0, EX, EY, EACC, EKIND, EHEAD;   // per emitter: where, how far its water has run since the last mark, kind, newest mark
  const SPC = new Float32Array(2);        // spacing along a stream, control and variant
  let SG = 3, sgw = 0, STAMP = null, stamp = 0;   // the seam grid: one drawn mark per kind per cell
  /* per mark: position, age, time since birth, fade out left (-1 alive), kind, emitter, and the chain: the mark
     upstream (PREV) and downstream (NEXT), -1 for none */
  let fastest = 0, nT = 0, cap = CAP_MAX, reserve = 0, TX, TY, TA, TB, TD, TK, TE, PREV, NEXT;
  let rc = 1.3, rv = 1.5, ry = 2.6, wx = -Math.cos(WIND), wy = Math.sin(WIND);
  /* you */
  let yx = 0, yy = 0, ya = 0, yd = -1, yStill = 0, y0x = 0, y0y = 0;

  function colours() {
    const cs = getComputedStyle(host), g = k => cs.getPropertyValue(k).trim();
    col = { a: g('--muted'), b: g('--impact-shade'), land: g('--money-shade'), you: g('--you'), ink: g('--ink') };
  }

  /* how far a point is from the nearest coast (negative on land), and which way is out to sea */
  const near = { d: 0, nx: 0, ny: 0, k: -1 };
  function coast(x, y) {
    let best = 1e9, bx = 0, by = 0, bk = -1, inside = false;
    for (let k = 0; k < isles.length; k++) {
      const I = isles[k], p = I.p, q = I.box;
      const far = Math.max(q[0] - x, 0, x - q[2], q[1] - y, 0, y - q[3]);
      if (far > best || far > SHORE + 60) continue;
      let ins = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const x1 = p[j], y1 = p[j + 1], x2 = p[i], y2 = p[i + 1];
        if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) ins = !ins;
        const ex = x2 - x1, ey = y2 - y1; let t = ((x - x1) * ex + (y - y1) * ey) / (ex * ex + ey * ey || 1); t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = x1 + t * ex, cy = y1 + t * ey, d = Math.hypot(x - cx, y - cy);
        if (d < best) { best = d; bx = cx; by = cy; bk = k; }
      }
      if (ins) inside = true;
    }
    near.d = inside ? -best : best; near.k = bk;
    const l = best || 1; near.nx = (x - bx) / l; near.ny = (y - by) / l;
    return near;
  }
  /* the coast distance grid: each coast segment marks the nodes within lim of it, then each row is filled
     inside the coasts (even odd) and flipped negative there */
  function grid(lim) {
    gnx = Math.ceil((W - 2 * G0) / GS) + 2; gny = Math.ceil((H - 2 * G0) / GS) + 2; DG = new Float32Array(gnx * gny).fill(lim * lim);
    for (const I of isles) { const p = I.p;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const x1 = p[j], y1 = p[j + 1], ex = p[i] - x1, ey = p[i + 1] - y1, l2 = ex * ex + ey * ey || 1;
        const i0 = Math.max(0, Math.floor((Math.min(x1, p[i]) - lim - G0) / GS)), i1 = Math.min(gnx - 1, Math.ceil((Math.max(x1, p[i]) + lim - G0) / GS));
        const j0 = Math.max(0, Math.floor((Math.min(y1, p[i + 1]) - lim - G0) / GS)), j1 = Math.min(gny - 1, Math.ceil((Math.max(y1, p[i + 1]) + lim - G0) / GS));
        for (let b = j0; b <= j1; b++) { const y = G0 + b * GS;
          for (let a = i0; a <= i1; a++) { const x = G0 + a * GS, q = b * gnx + a;
            let t = ((x - x1) * ex + (y - y1) * ey) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
            const dx = x - x1 - t * ex, dy = y - y1 - t * ey, d2 = dx * dx + dy * dy; if (d2 < DG[q]) DG[q] = d2; } }
      } }
    for (let q = 0; q < DG.length; q++) DG[q] = Math.sqrt(DG[q]);
    const xs = new Float64Array(512);
    for (let b = 0; b < gny; b++) {
      const y = G0 + b * GS; let m = 0;
      for (const I of isles) { const p = I.p;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const y1 = p[j + 1], y2 = p[i + 1];
          if ((y1 > y) !== (y2 > y) && m < 512) xs[m++] = p[j] + (p[i] - p[j]) * (y - y1) / (y2 - y1); } }
      xs.subarray(0, m).sort();
      for (let k = 0; k + 1 < m; k += 2) for (let a = Math.max(0, Math.ceil((xs[k] - G0) / GS)); a < gnx && G0 + a * GS < xs[k + 1]; a++) DG[b * gnx + a] = -DG[b * gnx + a];
    }
  }
  /* bilinear signed distance from the grid; leaves the (unnormalised) outward gradient in GX, GY */
  function dist(x, y) {
    let fx = (x - G0) / GS, fy = (y - G0) / GS;
    fx = fx < 0 ? 0 : fx > gnx - 1.001 ? gnx - 1.001 : fx; fy = fy < 0 ? 0 : fy > gny - 1.001 ? gny - 1.001 : fy;
    const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, q = j * gnx + i;
    const a = DG[q], b = DG[q + 1], c = DG[q + gnx], d = DG[q + gnx + 1];
    GX = (b - a) * (1 - ty) + (d - c) * ty; GY = (c - a) * (1 - tx) + (d - b) * tx;
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  }
  /* the land rule: a mark closer than KEEP to a coast moves straight out to KEEP. Returns false if it cannot. */
  let KX = 0, KY = 0;
  function keep(x, y) {
    KX = x; KY = y;
    for (let it = 0; it < 3; it++) {
      const d = dist(KX, KY); if (d >= KEEP) return true;
      const l = Math.sqrt(GX * GX + GY * GY); if (l < 1e-4) return false;
      KX += GX / l * (KEEP + 0.05 - d); KY += GY / l * (KEEP + 0.05 - d);
    }
    return dist(KX, KY) >= KEEP - 0.3;
  }

  function layout() {
    const box = host.getBoundingClientRect();
    W = Math.round(box.width); H = Math.round(box.height);
    gen++; ready = false; sim = null; nT = 0; phase = 0;
    if (!W || !H) return;
    const lt0 = performance.now();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = lcv.width = Math.round(W * dpr); cv.height = lcv.height = Math.round(H * dpr);
    /* the biggest map that fits the box with some sea around it, a little above the middle */
    const room = W;
    const s = Math.min(.128, (room - 30) / MAP.w, (H - 64) / MAP.h);
    fit = { s, ox: (room - MAP.w * s) / 2, oy: Math.max(30, (H - MAP.h * s) * .42) };
    /* on a small map everything shrinks a little with it: spacing and mark sizes */
    z = Math.max(.74, Math.min(1.1, Math.sqrt(s / .1)));
    const land = LAND * z;
    isles = [];
    for (const r of MAP.isles) {
      const p = new Float32Array(r.length); let a = 1e9, b = 1e9, c = -1e9, d = -1e9, sx = 0, sy = 0;
      for (let i = 0; i < r.length; i += 2) { const x = p[i] = fit.ox + r[i] * fit.s, y = p[i + 1] = fit.oy + r[i + 1] * fit.s;
        a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); sx += x; sy += y; }
      isles.push({ p, box: [a, b, c, d], cx: sx / (r.length / 2), cy: sy / (r.length / 2), rad: Math.sqrt((c - a) * (d - b)) * .5 });
    }
    tall = isles.map(() => 0);
    for (const pk of MAP.peaks) { const c = coast(fit.ox + pk[0] * fit.s, fit.oy + pk[1] * fit.s); if (c.d < 0 && c.k >= 0) tall[c.k] = Math.max(tall[c.k], pk[2]); }

    /* the land: dots along each coast, then a tight stipple inside, every dot the same size on every island, in
       green. Height shows two quiet ways: a thin gap at each contour line, so the volcanoes show as rings, and a
       deeper tone above the second line. (Unchanged from the still picture.) */
    const xs = [], ys = [], rs = [], ks = [];
    {
      const row = land * .866, high = (x, y) => { let e = 0; const mx = (x - fit.ox) / fit.s, my = (y - fit.oy) / fit.s;
        for (const pk of MAP.peaks) { const sg = 105 * pk[2] / 1000 + 40, dd = ((mx - pk[0]) ** 2 + (my - pk[1]) ** 2) / (sg * sg); if (dd < 9) e = Math.max(e, pk[2] * Math.exp(-dd)); }
        return e; };
      for (const I of isles) {
        const q = I.box, p = I.p;
        let carry = 0;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          const ex = p[i] - p[j], ey = p[i + 1] - p[j + 1], len = Math.hypot(ex, ey);
          for (let t = carry; t < len; t += 3.4 * z) { xs.push(p[j] + ex * t / len); ys.push(p[j + 1] + ey * t / len); ks.push(2); rs.push(.85 * z); carry = t + 3.4 * z - len; }
        }
        for (let j = Math.floor((q[1] - fit.oy) / row); j * row + fit.oy <= q[3]; j++) {
          for (let i = Math.floor((q[0] - fit.ox) / land) - 1; i * land + fit.ox <= q[2]; i++) {
            const x = fit.ox + (i + (j & 1 ? .5 : 0)) * land + (rnd(i, j, 1) - .5) * 1.2 * z, y = fit.oy + j * row + (rnd(i, j, 2) - .5) * 1.2 * z;
            const c = coast(x, y); if (c.d > -2.6 * z) continue;
            const e = high(x, y), slope = Math.hypot(high(x + 1, y) - e, high(x, y + 1) - e);
            let band = 0, gap = false;
            for (const L of LEVELS) { if (e > L) band++; if (Math.abs(e - L) < slope * 1.9) gap = true; }
            if (gap) continue;
            xs.push(x); ys.push(y); ks.push(band > 1 ? 4 : 2); rs.push(1.05 * z);
          }
        }
      }
    }
    LT[0] = performance.now() - lt0;
    nL = xs.length; LX = Float32Array.from(xs); LY = Float32Array.from(ys); LR = Float32Array.from(rs); LK = Uint8Array.from(ks);
    renderLand();

    phase = 1;
  }

  /* second task: the coast grid, the streams and the tracer pool */
  function prep() {
    const lt0 = performance.now();
    grid(9);
    let wet = 0;
    for (let j = 0; j < gny; j++) for (let i = 0; i < gnx; i++) { const x = G0 + i * GS, y = G0 + j * GS; if (x >= 0 && x < W && y >= 0 && y < H && DG[j * gnx + i] > 0) wet++; }
    sea = wet * GS * GS;
    /* the pool, by box area; the stretched water needs about a third more marks than the plain streams, so where
       the cap is tight (the band, a tall column) the streams open up a little, at most 15 percent */
    cap = Math.round(Math.max(CAP_MIN, Math.min(CAP_MAX, CAP_MIN + (W * H - 77000) * .00904)));
    const plain = sea * Math.sqrt(LIFT) / (ALONG * ACROSS * z * z), open = Math.max(1, Math.min(1.15, Math.sqrt(plain * 1.33 / cap)));
    const along = ALONG * z * open, across = ACROSS * z * open;

    /* the streams: one emitter where each stream's straight line enters the box grown by GROW. Control and variant
       alternate, every stream runs full, and the variant's marks sit 1.12 times closer: that is the A/B gap. */
    SPC[0] = along; SPC[1] = along / LIFT;
    const nx = wy, ny = -wx, span = W + H, x0 = -GROW, x1 = W + GROW, y0 = -GROW, y1 = H + GROW;
    const ex = [], ey = [], ek = [];
    for (let j = Math.floor(-span / across); j * across < span; j++) {
      const v = j * across, px = W + v * nx, py = v * ny;          // a point on the stream, and the wind (wx, wy) along it
      let lo = -1e9, hi = 1e9;                                        // clip the line u -> (px + u wx, py + u wy) to the grown box
      if (wx < 0) { lo = Math.max(lo, (x1 - px) / wx); hi = Math.min(hi, (x0 - px) / wx); }
      lo = Math.max(lo, (y0 - py) / wy); hi = Math.min(hi, (y1 - py) / wy);
      if (hi - lo < 4) continue;
      ex.push(px + lo * wx); ey.push(py + lo * wy); ek.push(j & 1);
    }
    nE = ex.length;
    EX = Float32Array.from(ex); EY = Float32Array.from(ey); EKIND = Uint8Array.from(ek); EACC = new Float32Array(nE); EHEAD = new Int32Array(nE).fill(-1);
    for (let e = 0; e < nE; e++) EACC[e] = (e * .618034 % 1) * SPC[EKIND[e]];   // regular, but streams do not all emit at once
    expect = sea / (across * along / Math.sqrt(LIFT));

    /* the tracer pool, sized once, by box area */
    reserve = nE * 2; seed = 1;
    SG = SPC[1] * .45; sgw = Math.ceil((W - 2 * G0) / SG) + 1; STAMP = new Int32Array(sgw * (Math.ceil((H - 2 * G0) / SG) + 1)); stamp = 0;
    TX = new Float32Array(cap); TY = new Float32Array(cap); TA = new Float32Array(cap); TB = new Float32Array(cap); TD = new Float32Array(cap);
    TK = new Uint8Array(cap); TE = new Int16Array(cap); PREV = new Int32Array(cap); NEXT = new Int32Array(cap);
    rc = 1.3 * z; rv = 1.5 * z; ry = 2.6 * Math.max(.9, z);
    y0x = fit.ox + 4420 * fit.s; y0y = fit.oy + 1080 * fit.s;
    LT[1] = performance.now() - lt0;
  }

  /* third task: the solver */
  function makeSim() {
    /* the water: a little slower on a phone, so a dot still takes about 20 s to cross */
    const speed = 20 + 6 * Math.max(0, Math.min(1, (W - 358) / (500 - 358)));
    if (!FLOW) return;
    const lt1 = performance.now();
    sim = FLOW.create({ width: W, height: H, islands: isles.map((I, k) => ({ p: I.p, peak: tall[k] })), windDeg: WIND_DEG, speed, seed: 1 });
    LT[2] = performance.now() - lt1; LT[3] = LT[0] + LT[1] + LT[2];
    U = sim.uInf; SPS = sim.stepsPerSec; adapt.cut = adapt.half = false; adapt.over = 0; adapt.avg = 0;
  }

  function renderLand() {
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, lcv.width, lcv.height);
    if (!nL) return;
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const l = new Path2D(), h = new Path2D(), T = Math.PI * 2;
    for (let k = 0; k < nL; k++) { const P = LK[k] === 4 ? h : l, r = LR[k]; P.moveTo(LX[k] + r, LY[k]); P.arc(LX[k], LY[k], r, 0, T); }
    lctx.globalAlpha = .7; lctx.fillStyle = col.land; lctx.fill(l);
    lctx.globalAlpha = 1; lctx.fill(h);
  }

  /* tracers */
  function spawn(x, y, kind, age) {
    if (nT >= cap) return -1;
    const k = nT++; TX[k] = x; TY[k] = y; TA[k] = age; TB[k] = 0; TD[k] = -1; TK[k] = kind; TE[k] = -1; PREV[k] = NEXT[k] = -1;
    return k;
  }
  /* take a mark out of its chain; its neighbours join up (the chain walk mends the gap if it is wide) */
  function unlink(k) {
    const p = PREV[k], n = NEXT[k];
    if (p >= 0) NEXT[p] = n; if (n >= 0) PREV[n] = p;
    if (p < 0 && TE[k] >= 0 && EHEAD[TE[k]] === k) EHEAD[TE[k]] = n;
    PREV[k] = NEXT[k] = -1; TE[k] = -1;
  }
  function kill(k) {
    unlink(k);
    const l = --nT; if (k === l) return;
    TX[k] = TX[l]; TY[k] = TY[l]; TA[k] = TA[l]; TB[k] = TB[l]; TD[k] = TD[l]; TK[k] = TK[l]; TE[k] = TE[l];
    const p = PREV[k] = PREV[l], n = NEXT[k] = NEXT[l];
    if (p >= 0) NEXT[p] = k; if (n >= 0) PREV[n] = k;
    if (TE[k] >= 0 && EHEAD[TE[k]] === l) EHEAD[TE[k]] = k;
  }
  /* each emitter lets a mark go every SPC px of water past it, and it joins the head of that stream's chain */
  function emit(n) {
    for (let e = 0; e < nE; e++) {
      sim.sample(EX[e], EY[e], V);
      const sp = Math.sqrt(V[0] * V[0] + V[1] * V[1]) || U, ux = V[0] / sp, uy = V[1] / sp, gap = SPC[EKIND[e]];
      EACC[e] += sp * n;
      while (EACC[e] >= gap) {
        EACC[e] -= gap;
        const a = EACC[e], k = spawn(EX[e] + ux * a, EY[e] + uy * a, EKIND[e], 0);   // it left a moment ago: it is already this far along
        if (k < 0) continue;
        TB[k] = EASE_IN; TE[k] = e;
        const h = EHEAD[e]; if (h >= 0) { NEXT[k] = h; PREV[h] = k; }
        EHEAD[e] = k;
      }
    }
  }
  /* the pointer, as the frame sees it */
  let pIn = false, pX = 0, pY = 0, pLX = 0, pLY = 0, pVX = 0, pVY = 0, pK = 0, pushed = false, touchId = -1, holdTil = 0, pTouch = false;
  /* move every tracer n steps: RK2 midpoint through the flow, the cursor's nudge, the speed cap, the land rule */
  function advect(n) {
    if (!n) return;
    const dt = n / SPS, h = n * .5, vmax = MAXV * U * n, vm2 = vmax * vmax, nk = pK / ROCK_K * NUDGE_V * dt, R2 = NUDGE * NUDGE;
    const xa = -GROW, xb = W + GROW, ya0 = -GROW, yb = H + GROW;
    for (let k = nT - 1; k >= 0; k--) {
      const x = TX[k], y = TY[k];
      sim.sample(x, y, V); sim.sample(x + V[0] * h, y + V[1] * h, V);
      let dx = V[0] * n, dy = V[1] * n;
      if (nk > 0) { const ax = x - pX, ay = y - pY, d2 = ax * ax + ay * ay;
        if (d2 < R2) { const d = Math.sqrt(d2) || .01, f = 1 - d / NUDGE, m = nk * f * f / d; dx += ax * m; dy += ay * m; } }
      const l2 = dx * dx + dy * dy; if (l2 > vm2) { const m = vmax / Math.sqrt(l2); dx *= m; dy *= m; }
      let nx = x + dx, ny = y + dy;
      if (nx < xa || nx > xb || ny < ya0 || ny > yb) { kill(k); continue; }
      if (!keep(nx, ny)) { kill(k); continue; }
      nx = KX; ny = KY; const mv = ((nx - x) * (nx - x) + (ny - y) * (ny - y)) / (U * U * n * n); if (mv > fastest) fastest = mv;
      TX[k] = nx; TY[k] = ny; TA[k] += dt; TB[k] += dt;
      if (TD[k] >= 0) { TD[k] -= dt; if (TD[k] <= 0) kill(k); }
      else if (TA[k] > life) { unlink(k); TD[k] = EASE_OUT; }   // water stuck in a bay for a long time lets go
    }
  }
  /* walk every chain link once: mend a stretched link with a mark halfway, fade out one of a squeezed pair, and
     cut a link that has torn too far. New marks take the older neighbour's age, so stuck water still ages out. */
  let links = 0, mended = 0, life = LIFE, lift = 1, seaT = 0;
  const KC = new Float32Array(2);
  function chains(dt) {
    const m = nT, lim = cap - reserve;
    /* the A/B gap comes from spacing; which streams the islands happen to slow down shifts it a little, so the
       variant's spacing follows the counts in the box, slowly, within 10 percent */
    seaT += dt;
    if (KC[0] > 50 && seaT > 10) { lift *= Math.exp(Math.max(-.02, Math.min(.02, .5 * dt * Math.log(LIFT * KC[0] / KC[1] || 1)))); lift = Math.max(.9, Math.min(1.1, lift)); SPC[1] = SPC[0] / (LIFT * lift); }
    KC[0] = KC[1] = 0;
    /* near the cap, the oldest water (stuck in the bays) retires sooner, so the moving streams can still be mended */
    life = nT > lim - reserve ? Math.max(15, life - 4 * dt) : Math.min(LIFE, life + dt * .5);
    links = 0;
    for (let k = 0; k < m; k++) {
      if (TD[k] >= 0) continue;
      if (TX[k] > 0 && TX[k] < W && TY[k] > 0 && TY[k] < H) KC[TK[k]]++;
      const n = NEXT[k]; if (n < 0) continue;
      links++;
      const s = SPC[TK[k]], dx = TX[n] - TX[k], dy = TY[n] - TY[k], d2 = dx * dx + dy * dy;
      if (d2 > BREAK * BREAK * s * s) { NEXT[k] = -1; PREV[n] = -1; continue; }
      if (d2 > STRETCH * STRETCH * s * s) {
        const age = TA[k] > TA[n] ? TA[k] : TA[n];
        if (nT >= lim || age > life - 1) continue;
        const mx = TX[k] + dx * .5, my = TY[k] + dy * .5;
        if (dist(mx, my) < KEEP) continue;                           // the gap wraps a coast: leave it
        if (pK > 0 && (mx - pX) * (mx - pX) + (my - pY) * (my - pY) < NUDGE * NUDGE) continue;   // nor stitch a stream back through the cursor's rock
        const q = spawn(mx, my, TK[k], age); if (q < 0) continue;
        TE[q] = TE[k]; NEXT[k] = q; PREV[q] = k; NEXT[q] = n; PREV[n] = q; mended++;
      } else if (d2 < SQUEEZE * SQUEEZE * s * s) { unlink(n); TD[n] = EASE_OUT; }
    }
  }
  /* you: one variant visitor, upwind of Maui, riding in */
  function youStart() { const j = (rand() * 2 - 1) * 10; yx = y0x + wy * j; yy = y0y - wx * j; ya = 0; yd = -1; yStill = 0; }
  function youMove(n) {
    if (!n) return;
    const dt = n / SPS, h = n * .5;
    sim.sample(yx, yy, V); sim.sample(yx + V[0] * h, yy + V[1] * h, V);
    let dx = V[0] * n, dy = V[1] * n;
    if (pK > 0) { const ax = yx - pX, ay = yy - pY, d2 = ax * ax + ay * ay;
      if (d2 < NUDGE * NUDGE) { const d = Math.sqrt(d2) || .01, f = 1 - d / NUDGE, m = pK / ROCK_K * NUDGE_V * dt * f * f / d; dx += ax * m; dy += ay * m; } }
    const l = Math.sqrt(dx * dx + dy * dy), vmax = MAXV * U * n; if (l > vmax) { dx *= vmax / l; dy *= vmax / l; }
    if (keep(yx + dx, yy + dy)) { yx = KX; yy = KY; }
    ya += dt; yStill = l < .15 * U * n ? yStill + dt : 0;
    if (yx < 0 || yx > W || yy < 0 || yy > H) { youStart(); return; }
    if (yd >= 0) { yd -= dt; if (yd <= 0) youStart(); }
    else if (ya > LIFE || yStill > YOU_STILL) yd = EASE;
  }
  /* how big a mark is drawn: it grows in, shrinks away at the edges and when it dies */
  function size(x, y, born, die, ease, fade) {
    let e = Math.min(x, W - x, y, H - y) / EDGE; if (e <= 0) return 0;
    e = e < 1 ? e * e * (3 - 2 * e) : 1;
    if (born < ease) { const b = born / ease; e = Math.min(e, b * b * (3 - 2 * b)); }
    if (die >= 0) { const d = die / fade; e = Math.min(e, d * d * (3 - 2 * d)); }
    return e;
  }

  /* draw: the sea in two fills, the land on top, then you */
  function draw(fade) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (VORT && sim && sim.field) vort();
    if (fade > 0 && nT) {
      const T = Math.PI * 2;
      /* where streams from different emitters crowd into one seam, a mark landing on a cell already taken by its own
         kind this frame is not drawn, so a seam reads as a line, not a heavy blot (nothing is removed) */
      stamp += 2; if (stamp > 2e9) { STAMP.fill(0); stamp = 2; }
      ctx.globalAlpha = .4 * fade; ctx.fillStyle = col.a; ctx.beginPath();
      for (let k = 0; k < nT; k++) {
        if (TK[k] & 1) continue;
        const x = TX[k], y = TY[k], s = size(x, y, TB[k], TD[k], EASE_IN, EASE_OUT); if (s < .35) continue;
        const c = ((y - G0) / SG | 0) * sgw + ((x - G0) / SG | 0); if (STAMP[c] === stamp) continue; STAMP[c] = stamp;
        const r = rc * s; ctx.rect(x - r, y - r, r * 2, r * 2);
      }
      ctx.fill();
      ctx.globalAlpha = .5 * fade; ctx.fillStyle = col.b; ctx.beginPath();
      for (let k = 0; k < nT; k++) {
        if (!(TK[k] & 1)) continue;
        const x = TX[k], y = TY[k], s = size(x, y, TB[k], TD[k], EASE_IN, EASE_OUT); if (s < .35) continue;
        const c = ((y - G0) / SG | 0) * sgw + ((x - G0) / SG | 0); if (STAMP[c] === stamp + 1) continue; STAMP[c] = stamp + 1;
        const r = rv * s; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, T);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lcv, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fade > 0 && ready) {
      const s = Math.min(fade, size(yx, yy, ya, yd, EASE, EASE));
      if (s >= .35) { ctx.beginPath(); ctx.arc(yx, yy, ry * s, 0, Math.PI * 2); ctx.fillStyle = col.you; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = col.ink; ctx.stroke(); }
    }
  }
  /* ?debug=vort: the vorticity under the marks, one square per cell (debug only, never shipped on) */
  function vort() {
    const w = sim.field('vort'); if (!w) return;
    const g = sim.grid, c = g.cell, sc = 1 / (U / c * .5);
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? col.b : col.land; ctx.beginPath();
      for (let j = 0; j < g.ny; j++) { const y = (j + .5) * c - g.padT; if (y < 0 || y > H) continue;
        for (let i = 0; i < g.nx; i++) { const x = (i + .5) * c - g.padL; if (x < 0 || x > W) continue;
          const v = w[j * g.nx + i] * sc; if (pass ? v > .08 : v < -.08) { const r = Math.min(1, Math.abs(v)) * c * .5; ctx.rect(x - r, y - r, r * 2, r * 2); } } }
      ctx.globalAlpha = .35; ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  /* warm up: the solver runs ahead in slices of a few ms, and the tracers ride along so the streams are already
     rolled up when the sea fades in */
  let warmMs = 0, warmSteps = 0, owe = 0, warmT0 = 0, simDone = false, wb = 4, slowest = 0;
  const mc = typeof MessageChannel === 'function' ? new MessageChannel() : null;
  const later = () => { if (mc) mc.port2.postMessage(gen); else setTimeout(() => slice(gen), 0); };
  if (mc) mc.port1.onmessage = e => slice(e.data);
  function slice(g) {
    if (g !== gen) return;
    if (phase === 1) { prep(); phase = 2; later(); return; }
    if (phase === 2) { makeSim(); phase = 3; later(); return; }
    if (!sim || ready) return;
    const t0 = performance.now(); if (!warmT0) warmT0 = t0;
    if (owe < 40 && !simDone) { const r = sim.warm(wb); owe += r.steps; warmSteps += r.steps; simDone = r.done; }
    while (owe > 0 && performance.now() - t0 < wb + 3) { const m = Math.min(owe, 8); emit(m); advect(m); chains(m / SPS); owe -= m; }
    const took = performance.now() - t0; warmMs += took; if (took > slowest) slowest = took;
    if (took > 16) wb = Math.max(1, wb / 2);                          // a slow machine gets smaller slices
    if (simDone && owe <= 0) { ready = true; youStart(); fadeAt = performance.now(); if (still.matches) draw(1); ensure(); }
    else later();
  }
  function start() { life = LIFE; lift = 1; seaT = 0; KC[0] = KC[1] = 0; warmMs = 0; warmSteps = 0; owe = 0; warmT0 = 0; simDone = false; wb = 4; slowest = 0; draw(0); if (phase === 1) later(); }

  /* the loop: 30 fps, steps owed by the clock (at most MAXSTEPS a frame), only while on screen and shown */
  let raf = 0, lastT = 0, carry = 0, visible = !window.IntersectionObserver, rafs = 0, frames = 0;
  const PERF = new Float32Array(300), PERF2 = new Float32Array(300), SPLIT = new Float64Array(4); let pn = 0;
  const adapt = { avg: 0, over: 0, cut: false, half: false };
  const live = () => ready && visible && !document.hidden && W > 0 && H > 0 && !still.matches;
  function ensure() {
    if (live()) { if (!raf) { lastT = 0; raf = requestAnimationFrame(tick); } }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function tick(now) {
    raf = 0; rafs++;
    if (!live()) return;
    raf = requestAnimationFrame(tick);
    if (lastT && now - lastT < 1000 / FPS - 4) return;
    const el = lastT ? Math.min(now - lastT, 100) : 1000 / FPS; lastT = now;
    frame(el, now);
  }
  function frame(el, now) {
    const t0 = performance.now();
    let owed = el / 1000 * SPS + carry, n = Math.floor(owed); carry = owed - n;
    if (n > MAXSTEPS) { n = MAXSTEPS; carry = 0; }
    /* the cursor: a soft rock that moves with it, felt by the solver, plus a direct outward nudge on the marks */
    if (pTouch && touchId < 0 && now > holdTil) pIn = false;
    if (pIn) {
      pK = ROCK_K;
      const m = n || 1; let vx = (pX - pLX) / m, vy = (pY - pLY) / m; pLX = pX; pLY = pY;
      pVX = pVX * .5 + vx * .5; pVY = pVY * .5 + vy * .5;
      const l = Math.sqrt(pVX * pVX + pVY * pVY), cap2 = ROCK_V * U; if (l > cap2) { pVX *= cap2 / l; pVY *= cap2 / l; }
    } else { pK = Math.max(0, pK - ROCK_K * el / 1000 / ROCK_OUT); pVX *= .8; pVY *= .8; }
    if (pK > 0) { sim.push(pX, pY, pVX, pVY, ROCK, pK); pushed = true; }
    else if (pushed) { sim.push(0, 0, 0, 0, ROCK, 0); pushed = false; }
    if (n) sim.step(n);
    const t1 = performance.now();
    emit(n); advect(n); chains(n / SPS); youMove(n);
    const t2 = performance.now();
    draw(Math.min(1, (now - fadeAt) / 300));
    const t3 = performance.now(); SPLIT[0] += t1 - t0; SPLIT[1] += t2 - t1; SPLIT[2] += t3 - t2; SPLIT[3]++;
    frames++;
    const cost = performance.now() - t0; PERF2[pn % 300] = t3 - t1; PERF[pn++ % 300] = cost;
    /* adaptive: a slow machine first gets fewer solver steps, then half the marks. Never back up. */
    adapt.avg = adapt.avg * .9 + cost * .1;
    if (adapt.avg > (adapt.cut ? 16 : 10)) adapt.over++; else adapt.over = 0;
    if (adapt.over >= 30) {
      adapt.over = 0;
      if (!adapt.cut) { adapt.cut = true; SPS = Math.max(FPS, SPS * .75); }
      else if (!adapt.half) { adapt.half = true; cap >>= 1; SPC[0] *= 1.6; SPC[1] = SPC[0] / (LIFT * lift); for (let k = 0; k < nT; k += 2) { const n = NEXT[k]; if (n >= 0 && TD[k] < 0) { unlink(n); TD[n] = EASE_OUT; } } }
    }
    if (DEBUG && frames % 15 === 0) hud();
  }

  /* the pointer and touch: passive listeners only, nothing is ever prevented */
  function at(e) { const r = host.getBoundingClientRect(); pX = e.clientX - r.left; pY = e.clientY - r.top; return pX >= 0 && pX <= W && pY >= 0 && pY <= H; }
  function onMove(e) {
    if (!W) return;
    if (e.pointerType === 'touch') { if (e.pointerId !== touchId) return; at(e); return; }
    const was = pIn; pTouch = false; pIn = at(e); if (pIn && !was) { pLX = pX; pLY = pY; }
  }
  function onDown(e) {
    if (!W || e.pointerType !== 'touch') return;
    const ox = pX, oy = pY;
    if (!at(e)) { pX = ox; pY = oy; return; }
    touchId = e.pointerId; pTouch = true; pIn = true; pLX = pX; pLY = pY; holdTil = performance.now() + TAP * 1000;
  }
  function onUp(e) { if (e.pointerId === touchId) touchId = -1; }
  function onLeave() { if (!pTouch) pIn = false; }
  let on = false;
  function listen() {
    const want = !still.matches;                      // reduced motion: a still picture, no listeners
    if (want === on) return; on = want;
    const f = want ? 'addEventListener' : 'removeEventListener', o = { passive: true };
    window[f]('pointermove', onMove, o); window[f]('pointerdown', onDown, o); window[f]('pointerup', onUp, o); window[f]('pointercancel', onUp, o);
    document.documentElement[f]('pointerleave', onLeave, o); window[f]('blur', onLeave, o);
    if (!want) { pIn = false; pK = 0; touchId = -1; }
  }

  /* ?debug=1: frame times, steps per frame, how many marks */
  let hudEl = null;
  function perf() {
    const m = Math.min(pn, 300), a = Array.from(PERF.subarray(0, m)).sort((p, q) => p - q), b = Array.from(PERF2.subarray(0, m)).sort((p, q) => p - q);
    return { frames, rafs, n: m, median: m ? a[m >> 1] : 0, p95: m ? a[Math.min(m - 1, Math.floor(m * .95))] : 0,
      ownMedian: m ? b[m >> 1] : 0, ownP95: m ? b[Math.min(m - 1, Math.floor(m * .95))] : 0, stepsPerFrame: SPS / FPS, stepsPerSec: SPS, tracers: nT, links, mended, life, lift, cap, cut: adapt.cut, half: adapt.half,
      expect, sea, warmBudget: wb, warmSlowest: slowest, layoutMs: { land: LT[0], grid: LT[1], sim: LT[2], all: LT[3] }, warmMs, warmSteps, warmWall: ready && warmT0 ? fadeAt - warmT0 : 0, ready, running: !!raf, cell: sim ? sim.cell : 0, fastest: Math.sqrt(fastest), pointer: { on: pIn, k: pK, x: pX, y: pY, vx: pVX, vy: pVY } };
  }
  function hud() {
    if (!hudEl) { hudEl = document.createElement('div'); hudEl.setAttribute('aria-hidden', 'true');
      hudEl.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;font:12px/1.4 var(--mono);background:var(--paper);color:var(--ink);border:1px solid var(--rule);padding:6px 8px;white-space:pre;pointer-events:none';
      document.body.appendChild(hudEl); }
    const p = perf();
    hudEl.textContent = 'frame ' + p.median.toFixed(2) + ' ms median, ' + p.p95.toFixed(2) + ' p95\nsteps/frame ' + p.stepsPerFrame.toFixed(2) +
      '  tracers ' + p.tracers + ' (' + p.links + ' links)\nwarm ' + p.warmMs.toFixed(0) + ' ms cpu, ' + p.warmSteps + ' steps' + (p.cut ? '  cut' : '') + (p.half ? '  half' : '');
  }
  window.__isles = {
    perf, resetPerf() { pn = 0; SPLIT.fill(0); fastest = 0; },
    split: () => ({ sim: SPLIT[0] / SPLIT[3], tracers: SPLIT[1] / SPLIT[3], draw: SPLIT[2] / SPLIT[3] }),
    tracers() {
      const x = [], y = [], kind = [], s = [];
      for (let k = 0; k < nT; k++) { x.push(TX[k]); y.push(TY[k]); kind.push(TK[k] & 1); s.push(size(TX[k], TY[k], TB[k], TD[k], EASE_IN, EASE_OUT)); }
      return { w: W, h: H, x, y, kind, s, you: ready ? [{ x: yx, y: yy, r: ry, s: size(yx, yy, ya, yd, EASE, EASE) }] : [] };
    },
    polys: () => isles.map(I => Array.from(I.p)),
    /* chain links between live marks, as multiples of their spacing (for the continuity check) */
    links() { const r = []; for (let k = 0; k < nT; k++) { const n = NEXT[k]; if (n < 0 || TD[k] >= 0) continue;
      r.push(Math.hypot(TX[n] - TX[k], TY[n] - TY[k]) / SPC[TK[k]]); } return r; },
    sim: () => sim
  };

  /* lifecycle */
  function redo() { if (raf) cancelAnimationFrame(raf); raf = 0; layout(); start(); }
  let queued = 0;
  const check = () => { queued = 0; const r = host.getBoundingClientRect(); if (Math.round(r.width) !== W || Math.round(r.height) !== H || Math.min(2, devicePixelRatio || 1) !== dpr) redo(); };
  const queue = () => { clearTimeout(queued); queued = setTimeout(check, 150); };
  const repaint = () => { colours(); renderLand(); if (!raf) draw(ready ? 1 : 0); };
  colours(); redo(); listen();
  if (window.ResizeObserver) new ResizeObserver(queue).observe(host);
  addEventListener('resize', queue);
  if (window.IntersectionObserver) new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; ensure(); }).observe(host);
  document.addEventListener('visibilitychange', ensure);
  document.addEventListener('themechange', repaint);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);
  still.addEventListener('change', () => { listen(); ensure(); if (still.matches && ready) draw(1); });
})();
