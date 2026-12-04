/* =====================================================================
   scenes-b.js  (Builder B)  slowburn, cycle, awards, bagel, here, end
   ---------------------------------------------------------------------
   The centerpiece: in "slowburn" the ring of 55 weeks rolls along the
   baseline like a tape, laying one week down per slot, and each week
   rises to its gross. In "cycle" the finished chart bends back into a
   ring (bars stay perpendicular to the curling baseline), then turns
   once like a drum. bendPos() is the one mapping both scenes share, so
   dots, stems, gridlines and the no-data band all travel together.
   ===================================================================== */
const NW = 55, TAU = Math.PI * 2, GA = 2.399963, YMAX = 10.6e6, NODATA_V = YMAX * .25, W0 = Date.UTC(2022, 2, 25);
const WROW = {}; DATA.box.weeks.forEach(r => { WROW[r[0]] = r; });
const GROSS = Array.from({ length: NW }, (_, j) => WROW[j + 1] ? WROW[j + 1][2] : 0);
const isGap = j => !WROW[j + 1];
const TOT = []; { let t = 0; for (let j = 0; j < NW; j++) { if (WROW[j + 1]) t = WROW[j + 1][4]; TOT.push(t); } }
const wkDate = j => new Date(W0 + j * 7 * 864e5);
const fmtDay = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const MILE = DATA.box.milestones.map(([d, l]) => [Math.floor((Date.parse(d) - W0) / 864e5 / 7), l]).filter(m => m[0] >= 0);
/* quarter labels under the baseline: first week of Apr, Jul, Oct, Jan */
const MONTHS = (() => { const out = []; let pm = -1; for (let j = 0; j < NW; j++) { const d = wkDate(j), m = d.getUTCMonth();
  if (m !== pm && j > 0 && m % 3 === 0) out.push([j, d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) + (m === 0 || !out.length ? ' ' + d.getUTCFullYear() : '')]); pm = m; } return out; })();
function weekHTML(j) { const n = j + 1, r = WROW[n], head = '<b>Week ' + n + '</b><span class="m">Week of ' + fmtDay(wkDate(j)) + '</span>';
  if (!r) return head + 'Not reported, so drawn as no data, not zero.';
  const ms = MILE.filter(m => m[0] === j).map(m => m[1]);
  return head + '<span class="n">' + usd(r[2]) + '</span>' + num(r[3]) + ' cinemas, ' + usd(r[2] / r[3]) + ' each<br>Running total ' + usdM(r[4]) + (ms.length ? '<span class="m">' + ms.join('<br>') + '</span>' : ''); }
const dimK = () => HOVD && HA > 0 && HOVD.keep ? HOVD.keep : null;
const dimA = (K, j) => K && !K(j) ? 1 - .62 * HA : 1;
function rrect(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, Math.max(0, w), h, r); else ctx.rect(x, y, Math.max(0, w), h); ctx.fill(); }
function fitLines(t, max, font) { const ws = t.split(' '), out = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (cur && tw(n, font) > max) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
const mixRGB = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/* ---------- shared chart geometry: a straight chart (slowburn) and a radial one (cycle) ---------- */
function sbGeo(st) { const wide = st.wide, g = { padL: wide ? 6 : 4, padR: wide ? 24 : 16 };
  g.L = st.w - g.padL - g.padR; g.sp = g.L / NW; g.x0 = st.x + g.padL + g.sp / 2; g.r = cl(g.sp * .3, 1.7, 5.2);
  g.hc = st.h > 330 ? (wide ? 38 : 28) : st.h > 250 ? 22 : 0; g.base = st.y + st.h - 20 - (wide ? 0 : 14) - (g.hc ? g.hc + 12 : 2); g.top = st.y + (wide ? 46 : 84); g.vs = (g.base - g.top) / YMAX;
  if (wide) { g.bw = Math.min(320, st.w * .3); g.bx = st.x + st.w - g.padR - g.bw; g.by = st.y + 26; } else { g.bw = st.w - g.padR - 4; g.bx = st.x + 4; g.by = st.y + 28; }
  g.rc = [st.x + st.w / 2, st.y + st.h / 2]; g.rr = Math.max(50, Math.min(st.w, st.h) / 2 - 34); g.ringR = cl(TAU * g.rr / NW * .3, 2, 5.5);
  g.rs = NW * g.sp / TAU; return g; }
function cyGeo(st) { const Rmax = Math.max(60, Math.min(st.w, st.h) / 2 - (st.wide ? 14 : 12)), R0 = Rmax * .45; return { cx: st.x + st.w / 2, cy: st.y + st.h / 2, Rmax, R0, vr: (Rmax - R0) / YMAX, r: cl(TAU * R0 / NW * .3, 1.7, 5) }; }
function mkG(sl, sr, off) { const L = sbGeo(sl), R = cyGeo(sr); return { L, Rg: R, ax: L.x0 + 27 * L.sp + (off || 0), ay: L.base, sp: L.sp, vs: L.vs, cx: R.cx, cy: R.cy, R0: R.R0, vr: R.vr }; }
/* slot j (may be fractional), value v in dollars, bend b 0..1 (0 straight, 1 ring), extra turn phi */
function bendPos(G, j, v, b, phi) { const bl = 1 - (1 - b) * (1 - b), spB = lerp(G.sp, TAU * G.R0 / NW, bl), vs = lerp(G.vs, G.vr, bl), u = (j - 27) * spB, h = v * vs;
  let x, y, nx = 0, ny = -1;
  if (b < 1e-4) { x = G.ax + u; y = G.ay; }
  else { const kap = b * TAU / (NW * spB), thm = Math.min(Math.PI, kap * 27.5 * spB), drop = (1 - Math.cos(thm)) / kap, ax = lerp(G.ax, G.cx, b), ay = lerp(G.ay, G.cy, b) - drop / 2, th = kap * u;
    x = ax + Math.sin(th) / kap; y = ay + (1 - Math.cos(th)) / kap; nx = Math.sin(th); ny = -Math.cos(th); }
  x += nx * h; y += ny * h;
  if (phi) { const c = Math.cos(phi), s = Math.sin(phi), dx = x - G.cx, dy = y - G.cy; x = G.cx + dx * c - dy * s; y = G.cy + dx * s + dy * c; }
  return [x, y]; }
function bpath(G, v, j0, j1, b, phi, move) { const n = b > 1e-4 ? Math.max(2, Math.ceil(Math.abs(j1 - j0) * 2)) : 1;
  for (let i = 0; i <= n; i++) { const [x, y] = bendPos(G, j0 + (j1 - j0) * i / n, v, b, phi); if (i === 0 && move !== false) ctx.moveTo(x, y); else ctx.lineTo(x, y); } }
/* the chart's frame, at any bend: gridlines, no-data band, baseline, stems. upto = slots laid down so far */
function chartFrame(G, b, phi, a, upto, gridA) { const K = dimK(); ctx.lineCap = 'round';
  if (gridA > 0) { ctx.globalAlpha = a * gridA; ctx.strokeStyle = C.rule; ctx.lineWidth = 1; for (const v of [5e6, 10e6]) { ctx.beginPath(); bpath(G, v, -.5, 54.5, b, phi); ctx.stroke(); } }
  const je = Math.min(43.5, upto - .5);
  if (je > 27.5) { ctx.globalAlpha = a * (K ? 1 - .5 * HA * (K(30) ? 0 : 1) : 1); ctx.fillStyle = dither(C.muted, .125); ctx.beginPath(); bpath(G, 0, 27.5, je, b, phi); bpath(G, NODATA_V, je, 27.5, b, phi, false); ctx.closePath(); ctx.fill(); }
  const jb = Math.min(54.5, upto - .5);
  if (jb > -.5) { ctx.globalAlpha = a; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); bpath(G, 0, -.5, jb, b, phi); ctx.stroke(); }
  const sw = Math.max(1.5, lerp(G.L.r, G.Rg.r, b) * .5); ctx.strokeStyle = C.work; ctx.lineWidth = sw; ctx.lineCap = 'butt';
  for (let j = 0; j < NW && j < upto; j++) { if (isGap(j)) continue; const d = DOTS[j]; if (d.a < .05) continue; const [x, y] = bendPos(G, j, 0, b, phi);
    ctx.globalAlpha = a * dimA(K, j) * Math.min(1, d.a); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(d.x, d.y); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt'; }

/* ---------- 6. slowburn: the ring rolls out into 55 weeks, and each week rises (scrubbed) ---------- */
const SB = { S: null, fromC: false, ost: null, phi0: 0 };
/* [slot, label, phone label, label height in $, stays, on phones] */
const SB_CALLS = [[0, 'Opened in 10 cinemas', '10 cinemas', 0, false, true], [2, 'Went wide: 1,250 cinemas', 'Went wide', 0, false, false],
  [18, 'Back in July', 'Back in July', 3.1e6, true, true], [44, 'After the Oscar nominations', '', 3.6e6, true, false], [51, 'Week after the Oscars', 'After the Oscars', 4.25e6, true, true]];
const SB_A = .1, SB_B = .84, SB_K = NW + 2.8;
function sbState(st, p, el) { const g = sbGeo(st), a0 = ease(cl(p / SB_A)), kr = cl((p - SB_A) / (SB_B - SB_A)) * SB_K, k = Math.min(NW, kr), Rk = g.rs * (1 - k / NW),
    off = Math.max(0, st.x + 8 + Rk - (g.x0 + k * g.sp)), ub = SB.fromC && !RM.matches && el < 1e8 ? 1 - ease(cl(el / 1400)) : 0, G = mkG(st, SB.fromC && SB.ost ? SB.ost : st, off);
  let ph = SB.phi0 % TAU; if (ph > Math.PI) ph -= TAU;
  return { g, a0, k, kr, Rk, off, ub, G, phi: ph * ub, rise: j => isGap(j) ? 0 : ease(cl((kr - j - .35) / 2.4)) }; }
function sbTotal(S) { let t = 0; for (let j = 0; j < NW && j < S.k; j++) t += GROSS[j] * S.rise(j); return S.kr >= SB_K - 1e-6 ? TOT[NW - 1] : t; }
function bulletChart(g, a, tot, sub) { const X = v => g.bx + cl(v / 80e6) * g.bw, by = g.by; ctx.globalAlpha = a;
  ctx.fillStyle = C.rule; rrect(g.bx, by - 2, g.bw, 4, 2);
  ctx.fillStyle = dither(C.muted, .5); ctx.fillRect(X(14e6), by - 6, X(25e6) - X(14e6), 12);
  ctx.fillStyle = C.work; rrect(g.bx, by - 3, X(tot) - g.bx, 6, 3); ctx.globalAlpha = 1;
  txt(sub || 'Running total, US', g.bx, by - 13, { s: 13, w: 500, c: 'muted', a }); txt(usdM(tot), g.bx + g.bw, by - 13, { s: 13, w: 600, mono: 1, al: 'right', a });
  txt('reported budget, $14M to $25M', X(14e6), by + 21, { s: 13, w: 500, c: 'muted', a }); }
registerScene('slowburn', { scrub: true, td: 1000,
  enter(prev) { SB.fromC = prev === 'cycle'; SB.ost = OST; SB.phi0 = CYC.phi; this.td = SB.fromC ? 320 : 1000; },
  stagger(d, f) { return SB.fromC ? 0 : f * STAG; },
  layout(st, p, t, el) { const S = SB.S = sbState(st, p, el), { g, a0, k, Rk, off, ub, G, phi } = S;
    const cxw = g.x0 + k * g.sp + off, cyw = g.base - Rk, cx = lerp(g.rc[0], cxw, a0), cy = lerp(g.rc[1], cyw, a0), R = lerp(g.rr, Rk, a0), rr = lerp(g.ringR, g.r, a0), rd = lerp(g.r, G.Rg.r, ub);
    for (let j = 0; j < NW; j++) { const gap = isGap(j), col = gap ? 'muted' : 'work', o = gap ? { z: .45 } : undefined;
      if (j < k) { const [x, y] = bendPos(G, j, GROSS[j] * S.rise(j), ub, phi); put(j, x, y, rd, col, o); }
      else { const an = Math.PI / 2 - (j - k) * TAU / Math.max(NW - k, 1e-3); put(j, cx + Math.cos(an) * R, cy + Math.sin(an) * R, rr, col, o); } }
    const [ex, ey] = k >= NW ? bendPos(G, 55, 0, ub, phi) : [cx, cy]; you(lerp(ex, G.cx, ub), lerp(ey, G.cy, ub), st.wide ? 6 : 5); },
  under(st, a, t, p, el) { if (el > 1e8 && scene === 'cycle') return; const S = el > 1e8 ? sbState(st, p, el) : SB.S || sbState(st, p, el), { g, k, ub, G, phi } = S, fa = S.ub > 0 ? 1 : a;
    chartFrame(G, ub, phi, fa, k, seg(p, .02, .08));
    const e = a * (1 - ub); if (e <= 0 || k <= 0) return;
    /* cinemas: a second, separate strip under the axis (its own scale, never a second y-axis) */
    if (g.hc) { const y0 = g.base + 10, Y = c => y0 + g.hc - c / 2220 * g.hc, x = j => g.x0 + j * g.sp + S.off; ctx.globalAlpha = e; line(x(-.5), y0 + g.hc + .5, x(Math.min(54.5, k - .5)), y0 + g.hc + .5, 'rule', 1);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); let on = false;
      for (let j = 0; j < NW && j < k; j++) { const r = WROW[j + 1]; if (!r) { on = false; continue; } const y = Y(r[3]), xe = x(Math.min(j + .5, k - .5));
        if (!on) ctx.moveTo(x(j - .5), y); else ctx.lineTo(x(j - .5), y); ctx.lineTo(xe, y); on = true; }
      ctx.stroke(); ctx.globalAlpha = 1; if (k > 21) txt(st.narrow ? 'Cinemas, up to 2,220' : 'Cinemas showing it, up to 2,220', x(19.6), y0 + 12, { s: 13, w: 500, c: 'muted', a: e * seg(k, 21, 3) }); }
    const ym = g.base + 10 + (g.hc ? g.hc + 4 : 0) + 14;
    let edge = -1e9;
    for (const [j, lab] of MONTHS) { if (j - .5 > k) continue; const x = g.x0 + (j - .5) * g.sp + S.off, lw = tw(lab, FONT(13, 500)), right = x + 2 + lw > st.x + st.w, l0 = right ? x - 2 - lw : x + 2; ctx.globalAlpha = e; line(x, g.base + 1, x, g.base + 5, 'muted', 1); ctx.globalAlpha = 1;
      if (l0 < edge + 8) continue; edge = l0 + lw; txt(lab, right ? x - 2 : x + 2, ym, { s: 13, w: 500, c: 'muted', al: right ? 'right' : 'left', a: e }); } },
  draw(st, a, t, p, el) { if (el > 1e8 && scene === 'cycle') return; const S = el > 1e8 ? sbState(st, p, el) : SB.S || sbState(st, p, el), { g, k, ub } = S, e = a * (1 - ub);
    /* the ring at rest says what it is */
    const r0 = a * (1 - seg(p, 0, .05)); if (r0 > 0) { txt('55 weeks', g.rc[0], g.rc[1] + 34, { s: 20, w: 700, al: 'center', a: r0 }); txt('in US cinemas, one dot each', g.rc[0], g.rc[1] + 53, { s: 13, w: 500, al: 'center', c: 'muted', a: r0 }); }
    if (e <= 0) return; const ga = e * seg(p, .02, .08), y10 = g.base - 10e6 * g.vs;
    if (st.wide) txt('Weekly US gross', st.x + g.padL, st.y + 15, { s: 14, w: 700, a: ga }); else txt('Weekly US gross', st.x + g.padL, y10 - 16, { s: 14, w: 700, a: ga });
    for (const v of [5e6, 10e6]) txt('$' + v / 1e6 + 'M', st.x + st.w - 2, g.base - v * g.vs - 5, { s: 13, w: 500, c: 'muted', al: 'right', a: ga });
    const hj = HOVD && HA > 0 && /^w\d/.test(HOVD.id) ? +HOVD.id.slice(1) : -1;
    bulletChart(g, ga, hj >= 0 ? TOT[hj] : sbTotal(S), hj >= 0 ? 'Running total by week ' + (hj + 1) : null);
    const d3 = DOTS[3]; if (k > 4.4) txt('Week 4 beat week 3', d3.x + d3.r + 7, d3.y + 4, { s: 13, w: 600, a: e * seg(k, 4.4, 1.5) });
    if (k > 33) { const [x] = bendPos(S.G, 35.5, 0, 0, 0); txt(st.narrow ? 'no data' : 'Weeks 29 to 44: no data', x, g.base - NODATA_V * g.vs + 17, { s: 13, w: 500, al: 'center', c: 'muted', a: e * seg(k, 33, 4) }); }
    /* milestones as they land: the first two pass, the three returns stay */
    for (const [j, lab, short, v, keep, phone] of SB_CALLS) { if (k < j + .5 || (!phone && !st.wide)) continue; const d = DOTS[j], q = e * (keep ? seg(k, j + .5, 1.2) : seg(k, j + .5, .6) * (1 - seg(k, j + 2.1, .6))); if (q <= 0) continue;
      const t = st.wide ? lab : short;
      if (!keep) { txt(t, d.x + d.r + 6, d.y - d.r - 6, { s: 13, w: 600, a: q }); continue; }
      const ly = g.base - v * (st.wide ? 1 : .7) * g.vs, w = tw(t, FONT(13, 600)), x = cl(d.x, st.x + w / 2 + 2, st.x + st.w - w / 2 - 2); ctx.globalAlpha = q; line(d.x, d.y - d.r - 3, d.x, ly + 5, 'ink', 1); ctx.globalAlpha = 1;
      txt(t, x, ly, { s: 13, w: 600, al: 'center', a: q }); } },
  hit(st, x, y) { const S = SB.S; if (!S) return null; const { g, k } = S;
    if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 8) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: k >= NW ? '<b>You</b>Here, years later, still thinking about it.' : '<b>You</b>Riding along, week by week.' };
    if (x > g.bx - 6 && x < g.bx + g.bw + 6 && y > g.by - 26 && y < g.by + 26 && S.a0 >= 1) return { id: 'tot', rect: [g.bx - 4, g.by - 10, g.bw + 8, 20], keep: () => true, html: '<b>Running total, US</b><span class="n">' + usd(sbTotal(S)) + '</span>The budget is reported as $14M to $25M. Gross isn\'t profit: cinemas keep roughly half.' };
    const i = nearDot(x, y, d => d.i < NW, 10); if (i >= 0 && i >= k) return { id: 'w' + i, dot: i, html: weekHTML(i) };
    const j = Math.round((x - g.x0 - S.off) / g.sp); if (j >= 0 && j < NW && j < k && y > g.top - 14 && y < g.base + 10 + g.hc) return { id: 'w' + j, dot: j, html: weekHTML(j) };
    return i >= 0 ? { id: 'w' + i, dot: i, html: weekHTML(i) } : null; }
});

/* ---------- 7. cycle: the chart curls back into a ring and turns once, like a drum ---------- */
const CYC = { fromSB: false, ost: null, phi: 0, S: null };
const RETURNS = [[18, 'Back in July'], [44, 'Back in January'], [51, 'Back after the Oscars']];
function cyState(st, el) { const live = !RM.matches && el < 1e8, b = CYC.fromSB && live ? ease(cl(el / 1400)) : 1, t0 = CYC.fromSB ? 1700 : 1200, phi = live ? TAU * ease(cl((el - t0) / 7000)) : 0;
  return { b, phi, G: mkG(CYC.fromSB && CYC.ost ? CYC.ost : st, st) }; }
registerScene('cycle', { td: 1000, live: true, polar: true,
  enter(prev) { CYC.fromSB = prev === 'slowburn'; CYC.ost = OST; this.td = CYC.fromSB ? 320 : 1000; this.polar = !CYC.fromSB; },
  leave() { CYC.phi = CYC.S ? CYC.S.phi : 0; },
  stagger(d, f) { return CYC.fromSB ? 0 : f * STAG; },
  layout(st, p, t, el) { const S = CYC.S = cyState(st, el), { b, phi, G } = S, rd = lerp(G.L.r, G.Rg.r, b);
    for (let j = 0; j < NW; j++) { const [x, y] = bendPos(G, j, GROSS[j], b, phi); put(j, x, y, rd, isGap(j) ? 'muted' : 'work', isGap(j) ? { z: .45 } : undefined); }
    const [ex, ey] = bendPos(G, 55, 0, 0, 0), e = ease(cl(b * 1.4 - .4)); you(lerp(ex, G.cx, e), lerp(ey, G.cy - G.R0 * .42, e), st.wide ? 7 : 6); },
  under(st, a, t, p, el) { if (el > 1e8 && scene === 'slowburn') return; const S = el > 1e8 ? cyState(st, el) : CYC.S || cyState(st, el);
    chartFrame(S.G, S.b, S.phi, CYC.fromSB && el < 1e8 ? 1 : a, NW, 1); },
  draw(st, a, t, p, el) { if (el > 1e8 && scene === 'slowburn') return; const S = el > 1e8 ? cyState(st, el) : CYC.S || cyState(st, el), { G, b, phi } = S, e = a * seg(b, .75, .25); if (e <= 0) return;
    const fs = Math.round(cl(G.R0 * .24, 18, 28)), inner = 2 * Math.sqrt(Math.max(0, (G.R0 - 10) ** 2 - (fs * .35 + 19) ** 2)); txt('55 weeks', G.cx, G.cy + fs * .35, { s: fs, w: 700, al: 'center', a: e });
    const sub = ['Mar 2022 to Apr 2023', 'Mar 2022 to', 'Apr 2023'], f13 = FONT(13, 500);
    if (tw(sub[0], f13) < inner) txt(sub[0], G.cx, G.cy + fs * .35 + 19, { s: 13, w: 500, al: 'center', c: 'muted', a: e });
    else if (tw(sub[1], f13) < 2 * Math.sqrt(Math.max(0, (G.R0 - 8) ** 2 - (fs * .35 + 33) ** 2))) { txt(sub[1], G.cx, G.cy + fs * .35 + 17, { s: 13, w: 500, al: 'center', c: 'muted', a: e }); txt(sub[2], G.cx, G.cy + fs * .35 + 32, { s: 13, w: 500, al: 'center', c: 'muted', a: e }); }
    for (const v of [5e6, 10e6]) { const [x, y] = bendPos(G, 24, v, b, phi); txt('$' + v / 1e6 + 'M', x, y + 4, { s: 13, w: 500, al: 'center', c: 'muted', a: e }); }
    { const [x, y] = bendPos(G, 35.5, NODATA_V * .5, b, phi); txt('no data', x, y + 4, { s: 13, w: 500, al: 'center', c: 'muted', a: e }); }
    /* a seam tick: where the year starts and ends */
    const [s0x, s0y] = bendPos(G, -.5, -YMAX * .02, b, phi), [s1x, s1y] = bendPos(G, -.5, YMAX * .06, b, phi); ctx.globalAlpha = e; line(s0x, s0y, s1x, s1y, 'ink', 1.5); ctx.globalAlpha = 1;
    const [sx, sy] = bendPos(G, 1.2, -YMAX * .16, b, phi); txt('start', sx, sy + 4, { s: 13, w: 600, al: 'center', a: e });
    const K = dimK();
    for (const [j, lab] of RETURNS) { const d = DOTS[j], [lx, ly] = bendPos(G, j, YMAX * .62, b, phi), [qx, qy] = bendPos(G, j, GROSS[j] + YMAX * .07, b, phi), [ox, oy] = bendPos(G, j, YMAX * .5, b, phi), q = e * dimA(K, j);
      ctx.globalAlpha = q; line(qx, qy, ox, oy, 'ink', 1); ctx.globalAlpha = 1; const w = tw(lab, FONT(13, 600)), x = cl(lx, st.x + w / 2 + 2, st.x + st.w - w / 2 - 2);
      txt(lab, x, ly + 4, { s: 13, w: 600, al: 'center', a: q }); } },
  hit(st, x, y) { const S = CYC.S; if (!S) return null; const { G } = S;
    if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 8) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>Going round again, like laundry and taxes.' };
    const i = nearDot(x, y, d => d.i < NW, 9); if (i >= 0) return { id: 'w' + i, dot: i, html: weekHTML(i) };
    if (S.b < 1) return null; const dx = x - G.cx, dy = y - G.cy, r = Math.hypot(dx, dy); if (r < G.R0 - 8 || r > G.R0 + YMAX * G.vr + 10) return null;
    const an = ((Math.atan2(dx, -dy) - S.phi) % TAU + TAU * 1.5) % TAU - Math.PI, j = Math.round(an / TAU * NW + 27); if (j < 0 || j >= NW) return null;
    return { id: 'w' + j, dot: j, html: weekHTML(j) }; }
});

/* ---------- 8. awards: 11 Oscar nominations on the ring, every award as a field inside ---------- */
const OSC_WIDE = [['Picture'], ['Director'], ['Actress', 'Michelle Yeoh'], ['Supporting actor', 'Ke Huy Quan'], ['Supporting actress', 'Jamie Lee Curtis'], ['Supporting actress', 'Stephanie Hsu'], ['Original screenplay'], ['Film editing', 'Paul Rogers'], ['Original score'], ['Original song'], ['Costume design']];
const OSC_SHORT = ['Picture', 'Director', 'Yeoh', 'Quan', 'Curtis', 'Hsu', 'Screenplay', 'Editing', 'Score', 'Song', 'Costumes'];
const OSC_WHO = { 1: 'Daniel Kwan and Daniel Scheinert', 3: 'For playing Waymond.', 6: 'Daniel Kwan and Daniel Scheinert' };
const N_OSC = DATA.oscars.length, N_AW = DATA.awards.noms, N_WIN = DATA.awards.wins;
function awGeo(st) { const wide = st.wide, top = wide ? 52 : st.narrow ? 66 : 40, bot = st.narrow ? 54 : wide ? 70 : 40, side = wide ? 190 : 56, avail = st.h - top - bot, R0 = Math.max(60, Math.min(avail / 2, st.w / 2 - side)), ro = cl(R0 * .07, 8, 13), R = R0 - ro - 2,
    Ri = R - ro - 10, n0 = 24; return { cx: st.x + st.w / 2, cy: st.y + top + avail / 2, R, ro, Ri, n0, c: Ri / Math.sqrt(n0 + N_AW), bot }; }
function oscHTML(k) { const [n, w] = DATA.oscars[k]; return '<b>' + n + '</b>' + (w ? 'Won, March 2023' : 'Nominated, didn\'t win, March 2023') + (OSC_WHO[k] ? '<span class="m">' + OSC_WHO[k] + '</span>' : '') + (k === 5 ? '<span class="m">Jamie Lee Curtis won this category.</span>' : ''); }
registerScene('awards', { polar: true, td: 1000,
  stagger(d, f) { return d.i < N_OSC ? f * STAG : 120 + (d.i - N_OSC) / N_AW * 900; },
  layout(st) { const g = awGeo(st);
    DATA.oscars.forEach(([, w], k) => { const [x, y] = ringXY(g, k, N_OSC); put(k, x, y, g.ro, w ? 'work' : 'ink', { h: w ? 0 : 1 }); });
    for (let j = 0; j < N_AW; j++) { const n = g.n0 + j, rr = g.c * Math.sqrt(n + .5), an = n * GA; put(N_OSC + j, g.cx + Math.cos(an) * rr, g.cy + Math.sin(an) * rr, g.c * .52, j < N_WIN ? 'p1' : 'quiet', { from: [g.cx, g.cy] }); }
    you(g.cx, g.cy, st.wide ? 7 : 6); },
  draw(st, a) { const g = awGeo(st), f13 = FONT(13, 600);
    /* legend with counts, so identity never rests on colour */
    const parts = [['Oscars: 11 nominations, 7 wins', null], ['won', 'w'], ['didn\'t win', 'n']], f = k => FONT(13, k ? 500 : 700); let tot = 0; parts.forEach(([s, k]) => { tot += tw(s, f(k)) + (k ? 18 : 0) + 16; }); const two = tot > st.w - 8; if (two) tot -= tw(parts[0][0], f(null)) + 16; let x = g.cx - tot / 2 + 8, y = st.y + 16;
    if (two) { txt(parts[0][0], g.cx, y, { s: 13, w: 700, al: 'center', a }); y += 19; }
    for (const [s, k] of parts) { if (two && !k) continue; if (k) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x + 6, y - 4.5, 6, 0, 7); if (k === 'w') { ctx.fillStyle = C.work; ctx.fill(); } else { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.globalAlpha = 1; x += 18; }
      txt(s, x, y, { s: 13, w: k ? 500 : 700, a }); x += tw(s, f(k)) + 16; }
    DATA.oscars.forEach(([, w], k) => { const an = ringA(k, N_OSC), c = Math.cos(an), s = Math.sin(an), L = st.wide ? OSC_WIDE[k] : [OSC_SHORT[k]], two = L.length > 1, rr = g.R + g.ro + (st.wide ? 10 : 7), lx = g.cx + c * rr,
        ly = g.cy + s * rr + 4.5 + (s > .6 ? 6 : s < -.6 ? -3 - (two ? 16 : 0) : two ? -8 : 0), o = { s: 13, w: w ? 600 : 500, c: w ? 'ink' : 'muted', al: c > .25 ? 'left' : c < -.25 ? 'right' : 'center', a };
      txt(L[0], lx, ly, o); if (two) txt(L[1], lx, ly + 16, Object.assign({}, o, { w: 500, c: 'muted' })); });
    const cap = 'Inside: every award, about 343 wins from 684 nominations. Wikipedia\'s running tally, approximate.', ls = fitLines(cap, Math.min(st.w - 8, 620), FONT(13, 500));
    ls.forEach((l, i) => txt(l, g.cx, st.y + st.h - 4 - (ls.length - 1 - i) * 17, { s: 13, w: 500, c: 'muted', al: 'center', a })); },
  hit(st, x, y) { const g = awGeo(st);
    if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 6) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>Watching the kind one win.' };
    const k = nearDot(x, y, d => d.i < N_OSC, 12); if (k >= 0) return { id: 'o' + k, dot: k, html: oscHTML(k) };
    const dr = Math.hypot(x - g.cx, y - g.cy); if (dr > g.Ri + 6) return null; const i = nearDot(x, y, d => d.i >= N_OSC && d.i < N_OSC + N_AW, 8); if (i < 0) return null;
    const lit = i - N_OSC < N_WIN; return { id: lit ? 'aw' : 'an', dot: i, keep: lit ? (j => j >= N_OSC && j < N_OSC + N_WIN) : (j => j >= N_OSC + N_WIN && j < N_OSC + N_AW),
      html: lit ? '<b>About 343 wins</b>across every award, from about 684 nominations.<span class="m">Wikipedia\'s running tally, approximate. It changes over time.</span>' : '<b>About 341 more nominations</b>that didn\'t end in a win.<span class="m">Wikipedia\'s running tally, approximate.</span>' }; }
});

/* ---------- the bagel and the googly eye: one set of 720 dots ---------- */
/* literally black and white, in both themes: both read on the light and the dark purple field (a bit-colored rim helps the black ring) */
const EYE_K = '#15171a', EYE_W = '#ffffff', EYE_K_RGB = parseRGB('rgb(21,23,26)'), EYE_W_RGB = [255, 255, 255];
const SEED = [], SEEDN = []; let N_SEED = 0; for (let i = 0; i < NDOT; i++) { let h = Math.imul(i ^ 61, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; const s = (h >>> 0) % 100 < 9; SEED.push(s); SEEDN.push(s ? N_SEED++ : -1); }
/* q 0 = bagel (dark ring, light center), 1 = googly eye (light disc, dark pupil). ox, oy = pupil offset; sy = blink squash */
function eyeDot(i, cx, cy, R, q, ox, oy, sy) { const Rin = R * .4, Rp = R * .47, f = (i + .5) / NDOT, a = i * GA, rb = Math.sqrt(Rin * Rin + (R * R - Rin * Rin) * f), tw2 = Math.sin(Math.PI * q) * .8 * (rb / R),
    px = cx + ox * q, py = cy + oy * q, rB = R * .0262; let x, y, r, c;
  if (SEED[i]) { const s = SEEDN[i], Rh = Rp * .25, hr = Rh * Math.sqrt((s + .5) / N_SEED), ha = s * GA; x = lerp(cx + Math.cos(a + tw2) * rb, px - Rp * .34 + Math.cos(ha) * hr, q); y = lerp(cy + Math.sin(a + tw2) * rb, py - Rp * .34 + Math.sin(ha) * hr, q); r = lerp(rB * .8, Rh * .21, q); c = EYE_W_RGB; }
  else { const rr = lerp(rb, Rp * .95 * Math.sqrt(f), q), an = a + tw2; x = px + Math.cos(an) * rr; y = py + Math.sin(an) * rr; r = lerp(rB, Rp * .042, q); c = EYE_K_RGB; }
  return [x, cy + (y - cy) * sy, r, c]; }
function eyeUnder(cx, cy, R, q, ox, oy, sy, a, fade) { const Rin = R * .4, Rp = R * .47, rS = lerp(Rin * 1.02, R, q);
  const rim = (1 - seg(q, 0, .35)) * fade; if (rim > 0) { ctx.globalAlpha = a * rim; ctx.strokeStyle = C.bit; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R * 1.035 + 3, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = a;
  ctx.fillStyle = fade < 1 ? dither(EYE_W, fade) : EYE_W; ctx.beginPath(); ctx.ellipse(cx, cy, rS, Math.max(.5, rS * sy), 0, 0, 7); ctx.fill();
  const o = seg(q, .72, .28) * fade; if (o > 0) { ctx.strokeStyle = EYE_K; ctx.lineWidth = 3; ctx.globalAlpha = a * o; ctx.beginPath(); ctx.ellipse(cx, cy, R + 1.5, Math.max(.5, (R + 1.5) * sy), 0, 0, 7); ctx.stroke(); }
  const pd = seg(q, .62, .38) * fade; if (pd > 0) { ctx.globalAlpha = a; ctx.fillStyle = dither(EYE_K, pd); ctx.beginPath(); ctx.ellipse(cx + ox * q, cy + oy * q * sy, Rp * 1.03, Math.max(.5, Rp * 1.03 * sy), 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; }
/* the pupil's glint: seeds gather there, and a solid disc on top keeps it crisp */
function eyeGlint(cx, cy, R, q, ox, oy, sy, a) { const k = seg(q, .7, .3); if (k <= 0 || a <= 0) return; const Rp = R * .47, Rh = Rp * .25 * 1.3, x = cx + ox * q - Rp * .34, y = cy + (oy * q - Rp * .34) * sy;
  ctx.globalAlpha = a; ctx.fillStyle = k < 1 ? dither(EYE_W, k) : EYE_W; ctx.beginPath(); ctx.ellipse(x, y, Rh, Math.max(.5, Rh * sy), 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
/* a googly pupil: springs toward the pointer, falls with gravity, jiggles when you scroll */
const PUP = { ox: 0, oy: 0, vx: 0, vy: 0, ly: null,
  tick(dt, cx, cy, R, tx, ty) { const lim = R * .53 * .8; if (this.ly === null) this.ly = scrollY; const dy = scrollY - this.ly; this.ly = scrollY;
    if (RM.matches) { this.ox = tx === undefined ? 0 : tx; this.oy = ty === undefined ? 0 : ty; return; }
    if (tx === undefined) { if (PTR) { const dx = PTR.x - cx, dd = PTR.y - cy, m = Math.hypot(dx, dd) || 1, s = Math.min(lim, m * .4) / m; tx = dx * s; ty = dd * s; } else { tx = 0; ty = lim * .5; } }
    this.vy -= cl(dy, -80, 80) * 4;
    for (let s = dt; s > 0; s -= 16) { const h = Math.min(16, s) / 1000; this.vx += (95 * (tx - this.ox) - 5 * this.vx) * h; this.vy += (95 * (ty - this.oy) - 5 * this.vy) * h; this.ox += this.vx * h; this.oy += this.vy * h; }
    const m = Math.hypot(this.ox, this.oy); if (m > lim) { this.ox *= lim / m; this.oy *= lim / m; } } };

/* ---------- 9. bagel: dark ring, light center; scrub, and it turns into a googly eye ---------- */
function bagGeo(st) { const sc = 46, R = Math.max(50, Math.min(st.w / 2 - 18, (st.h - sc) / 2 - 8)); return { cx: st.x + st.w / 2, cy: st.y + (st.h - sc) / 2 + 2, R, sy: st.y + st.h - 14 }; }
const bagQ = p => ease(cl((p - .08) / .8));
function scaleGeo(st) { const g = bagGeo(st), f = FONT(14, 600), wl = tw('bagel', f), wr = tw('googly eye', f), L = Math.min(st.w - wl - wr - 40, 360); return { x0: g.cx - L / 2 + (wl - wr) / 2, x1: g.cx + L / 2 + (wl - wr) / 2, y: g.sy - 5 }; }
registerScene('bagel', { field: true, scrub: true, polar: true, live: true, td: 1200,
  stagger(d, f) { return 100 + (d.i / NDOT) * 650; },
  enter() { PUP.ox = PUP.oy = PUP.vx = PUP.vy = 0; PUP.ly = null; },
  tick(st, dt, el, p) { const g = bagGeo(st); PUP.tick(dt, g.cx, g.cy, g.R); },
  layout(st, p) { const g = bagGeo(st), q = bagQ(p); for (let i = 0; i < NDOT; i++) { const [x, y, r, c] = eyeDot(i, g.cx, g.cy, g.R, q, PUP.ox, PUP.oy, 1); put(i, x, y, r, c, { from: [g.cx, g.cy] }); }
    const s = scaleGeo(st); you(lerp(s.x0, s.x1, cl(p)), s.y, 7); },
  under(st, a, t, p) { const g = bagGeo(st); eyeUnder(g.cx, g.cy, g.R, bagQ(p), PUP.ox, PUP.oy, 1, a, 1); },
  draw(st, a, t, p) { const g = bagGeo(st); eyeGlint(g.cx, g.cy, g.R, bagQ(p), PUP.ox, PUP.oy, 1, a); const s = scaleGeo(st), q = cl(p); ctx.globalAlpha = a; line(s.x0, s.y, s.x1, s.y, 'onfield', 1.5); line(s.x0, s.y - 5, s.x0, s.y + 5, 'onfield', 1.5); line(s.x1, s.y - 5, s.x1, s.y + 5, 'onfield', 1.5); ctx.globalAlpha = 1;
    txt('bagel', s.x0 - 12, s.y + 5, { s: 14, w: q < .5 ? 700 : 500, al: 'right', c: q < .5 ? 'onfield' : 'bit', a });
    txt('googly eye', s.x1 + 12, s.y + 5, { s: 14, w: q >= .5 ? 700 : 500, c: q >= .5 ? 'onfield' : 'bit', a }); },
  hit(st, x, y) { const g = bagGeo(st), q = bagQ(sp);
    if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 10) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>Somewhere between the two readings. Scroll to move.' };
    if (Math.hypot(x - g.cx, y - g.cy) > g.R + 6) return null;
    return q < .5 ? { id: 'bag', at: [g.cx, g.cy, g.R], keep: () => true, html: '<b>An everything bagel</b>All 720 dots on this page in one black ring around a white center. The white specks are seeds.' }
      : { id: 'eye', at: [g.cx, g.cy, g.R], keep: () => true, html: '<b>A googly eye</b>The same 720 dots: now a white circle around a black center. Point anywhere and it looks.' }; }
});

/* ---------- 10. here: the distractions come back; press and hold, and they go quiet ---------- */
const HOLD = { on: false, s: .6, t0: 0, last: 0, best: 0, n: 0, iv: 0, pend: 0 };
const holdBtn = document.getElementById('hold-btn');
/* a long press on the picture must not raise a text or image callout on iOS */
cv.style.webkitTouchCallout = 'none'; cv.style.userSelect = cv.style.webkitUserSelect = 'none';
const holdNow = () => HOLD.on ? (performance.now() - HOLD.t0) / 1000 : HOLD.last;
function holdSync() { if (!holdBtn) return; holdBtn.setAttribute('aria-pressed', HOLD.on ? 'true' : 'false'); if (RM.matches) holdBtn.textContent = HOLD.on ? 'Let go' : 'Stay here'; else if (holdBtn.textContent !== 'Hold to stay here') holdBtn.textContent = 'Hold to stay here'; }
function holdStart() { if (scene !== 'here' || HOLD.on) return; HOLD.on = true; HOLD.t0 = performance.now(); HOLD.n++; holdSync(); if (RM.matches) holdSay('Staying here. Press again to let go.'); clearInterval(HOLD.iv); HOLD.iv = setInterval(kick, 100); kick(); }
const holdOut = document.getElementById('hold-out');
const holdSay = t => { if (holdOut) holdOut.textContent = t; };
function holdEnd() { clearTimeout(HOLD.pend); if (!HOLD.on) return; HOLD.last = holdNow(); HOLD.on = false; HOLD.best = Math.max(HOLD.best, HOLD.last); clearInterval(HOLD.iv); holdSync(); kick();
  holdSay('You stayed ' + HOLD.last.toFixed(1) + 's. The pulls are simulated; the timer is yours, not data.'); }
const holdToggle = () => HOLD.on ? holdEnd() : holdStart();
if (holdBtn) {
  holdBtn.setAttribute('aria-pressed', 'false');
  holdBtn.addEventListener('pointerdown', e => { if (RM.matches || e.button > 0) return; holdStart(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) holdBtn.addEventListener(ev, () => { if (!RM.matches) holdEnd(); });
  holdBtn.addEventListener('keydown', e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; if (RM.matches) holdToggle(); else holdStart(); });
  holdBtn.addEventListener('keyup', e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!RM.matches) holdEnd(); });
  holdBtn.addEventListener('click', e => { if (RM.matches && e.detail > 0) holdToggle(); });
  holdBtn.addEventListener('blur', () => { if (!RM.matches) holdEnd(); });
  holdBtn.addEventListener('contextmenu', e => { if (HOLD.on) e.preventDefault(); });
  RM.addEventListener('change', () => { holdEnd(); holdSync(); }); holdSync();
}
/* holding the picture works too: mouse at once; touch after a beat, and a scroll cancels it (touch-action stays pan-y) */
cv.addEventListener('pointerdown', e => { if (scene !== 'here' || RM.matches) return; if (e.pointerType === 'mouse') { if (e.button === 0) holdStart(); } else { clearTimeout(HOLD.pend); HOLD.pend = setTimeout(holdStart, 160); } });
cv.addEventListener('pointercancel', holdEnd);
addEventListener('pointerup', () => { if (!RM.matches) holdEnd(); });
addEventListener('scroll', () => clearTimeout(HOLD.pend), { passive: true });
function onField(fn) { const i = C.ink, m = C.muted; C.ink = C.onfield; C.muted = C.bit; try { fn(); } finally { C.ink = i; C.muted = m; } }
function hereEye(st) { const g = PULL.geo(st); return { cx: g.cx, cy: g.cy, R: Math.max(40, Math.min(g.R, Math.min(g.rx, g.ry) - 52)) }; }
/* the readout: a small sticker on the eye's lower rim, drawn above you and your trail so it always reads */
function holdPill(st, a) { const e = hereEye(st), h = holdNow(), t = HOLD.n || HOLD.on ? 'here for ' + h.toFixed(1) + 's' : RM.matches ? 'tap to stay here' : 'press and hold', fs = st.narrow ? 14 : 15, f = FONT(fs, 600, 'mono'),
    w = tw(t, f) + 24, hh = fs + 14, x = e.cx - w / 2, y = e.cy + e.R - hh / 2 + 4; ctx.globalAlpha = a; ctx.fillStyle = C.card; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, hh, hh / 2); else ctx.rect(x, y, w, hh); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
  txt(t, e.cx, y + hh / 2 + fs * .36, { s: fs, w: 600, mono: 1, al: 'center', a, c: 'ink', halo: false }); }
/* after three seconds of holding, the ring of 139 minutes closes around the eye */
function holdRing(st, a) { const k = HOLD.on ? seg(holdNow(), 3, 2.5) : 0; HOLD.ring = RM.matches ? k : (HOLD.ring || 0) + (k - (HOLD.ring || 0)) * (HOLD.on ? 1 : .06); const q = HOLD.ring; if (q < .01) return;
  const e = hereEye(st), R = e.R + 13, n = Math.round(N_MIN * q); ctx.globalAlpha = a * .9; for (let i = 0; i < n; i++) { const [x, y] = ringXY({ cx: e.cx, cy: e.cy }, i, N_MIN, 0, R); dot(x, y, 1.8, 'bit'); } ctx.globalAlpha = 1; }
registerScene('here', { field: true, live: true, polar: true, td: 1000,
  enter() { PULL.reset(0); HOLD.s = .6; HOLD.ring = 0; HOLD.n = 0; HOLD.last = HOLD.best = 0; holdSync(); },
  leave() { holdEnd(); },
  tick(st, dt, el) { const tgt = HOLD.on ? 0 : .6; HOLD.s += (tgt - HOLD.s) * (1 - Math.exp(-dt / (HOLD.on ? 380 : 1700)));
    PULL.tick(st, dt, el, HOLD.s * seg(el, 300, 700)); const e = hereEye(st), dx = YOU.x - e.cx, dy = YOU.y - e.cy, m = Math.hypot(dx, dy) || 1, lim = e.R * .53 * .8, k = Math.min(1, lim / m) * .9;
    PUP.tick(dt, e.cx, e.cy, e.R, dx * k, dy * k); },
  tap() { if (RM.matches) holdToggle(); },
  layout(st) { const e = hereEye(st); for (let i = 0; i < NDOT; i++) { const [x, y, r, c] = eyeDot(i, e.cx, e.cy, e.R, 1, PUP.ox, PUP.oy, 1); put(i, x, y, r, c); } },
  under(st, a) { const e = hereEye(st); eyeUnder(e.cx, e.cy, e.R, 1, PUP.ox, PUP.oy, 1, a, 1); },
  draw(st, a, t, p, el) { const ee = hereEye(st); eyeGlint(ee.cx, ee.cy, ee.R, 1, PUP.ox, PUP.oy, 1, a); holdRing(st, a); onField(() => PULL.draw(st, a * seg(el, 300, 500) * (1 - .75 * (HOLD.ring || 0)), el));
    if (!RM.matches && st.wide) txt('pulls are illustrative', st.x + 2, st.y + 12, { s: 13, w: 500, c: 'bit', a: a * .9 }); },
  over(st, a) { holdPill(st, a); },
  hit(st, x, y) { if (HOLD.on) return null; const d = PULL.hit(st, x, y, EL); if (d) return d; const e = hereEye(st);
    if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 10) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>Getting pulled around. Press and hold to stay.' };
    if (Math.hypot(x - e.cx, y - e.cy) < e.R) return { id: 'eye', at: [e.cx, e.cy, e.R], keep: () => true, html: '<b>The googly eye</b>It looks wherever your attention goes. Hold, and it settles on you.' };
    return null; }
});

/* ---------- 11. end: the eye blinks once, then becomes the slow drum from the top ---------- */
const endBlink = el => RM.matches || el > 1e8 ? 1 : 1 - .95 * Math.sin(Math.PI * cl((el - 650) / 420));
const endM = el => RM.matches || el > 1e8 ? 1 : ease(cl((el - 1250) / 1700));
registerScene('end', { field: true, live: true, td: 600, dur: 3000,
  stagger() { return 0; },
  layout(st, p, t, el) { const e = hereEye(st), g = ringGeo(st, st.wide ? 26 : 18), sy = endBlink(el), m = endM(el), rot = RM.matches ? 0 : el / 1000 * (TAU / 120), rr = ringDotR(g.R, N_MIN) * 1.08;
    for (let i = 0; i < NDOT; i++) { const [x0, y0, r0, c0] = eyeDot(i, e.cx, e.cy, e.R, 1, 0, 0, sy);
      if (i < N_MIN) { const [x1, y1] = ringXY(g, i, N_MIN, rot), a0 = Math.atan2(y0 - g.cy, x0 - g.cx), a1 = Math.atan2(y1 - g.cy, x1 - g.cx), da = ((a1 - a0 + Math.PI * 3) % TAU) - Math.PI, an = a0 + da * m, rad = lerp(Math.hypot(x0 - g.cx, y0 - g.cy), g.R, m);
        put(i, g.cx + Math.cos(an) * rad, g.cy + Math.sin(an) * rad, lerp(r0, rr, m), mixRGB(c0, RGB.bit, m)); }
      else if (m < .6) put(i, x0, y0, r0 * (1 - m / .6), c0); }
    you(g.cx, g.cy, lerp(youR(e), youR(g) * 1.2, m)); },
  under(st, a, t, p, el) { const e = hereEye(st), m = endM(el); if (m >= 1) return; eyeUnder(e.cx, e.cy, e.R, 1, 0, 0, endBlink(el), a, 1 - cl(m / .7)); },
  draw(st, a, t, p, el) { const e = hereEye(st), m = endM(el); if (m < .5) eyeGlint(e.cx, e.cy, e.R, 1, 0, 0, endBlink(el), a * (1 - m / .5)); },
  hit(st, x, y) { if (endM(EL) < .9) return null; if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 10) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], html: '<b>You</b>Still here.', keep: () => false };
    const i = nearDot(x, y, d => d.i < N_MIN); return i >= 0 ? { id: 'e' + i, dot: i, html: minuteHTML(i + 1) } : null; }
});
