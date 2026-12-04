/* =====================================================================
   scenes-a.js  (Builder A)  hero, minutes, pull, cut, jump
   Shared for Builder B: partOf(m), minuteHTML(m), minutesRing(st), PULL (the
   distractions and their tug, reusable in "here" with a strength 0..1).
   ===================================================================== */
const N_MIN = DATA.runtime;
const partOf = m => DATA.parts.find(p => m >= p.from && m <= p.to) || DATA.parts[DATA.parts.length - 1];
/* credits get their own quiet segment: hollow gray dots */
const partPut = (i, x, y, r) => { const P = partOf(i + 1); put(i, x, y, r, P.key === 'cred' ? 'open' : P.key, P.key === 'cred' ? { h: 1 } : undefined); };
function minuteHTML(m, extra) { const p = partOf(m); let s = '<b>Minute ' + m + '</b><span class="m">' + (p.key === 'open' ? 'The untitled opening, before Part 1' : p.name) + '</span>';
  const bits = []; if (m === p.from && p.at && p.key !== 'open') bits.push(p.short + ' starts around ' + p.at); if (p.approx) bits.push(p.approx); if (m <= 10) bits.push('The first ten minutes: a whirlwind'); if (DATA.notes[m]) bits.push(DATA.notes[m]); if (extra) bits.push(extra);
  return s + bits.join('<br>'); }
const minutesRing = st => ringGeo(st, st.wide ? 46 : 34);
const youR = g => cl(g.R * .05, 6, 10);
/* a seeded random, so every visit tugs the same way */
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

/* ---------- 0. hero: a slow drum of 139 dots on the field, you in the hole ---------- */
registerScene('hero', { field: true, live: true, polar: true, td: 1100, dur: 1700,
  layout(st, p, t, el) { const g = ringGeo(st, st.wide ? 26 : 18), r = ringDotR(g.R, N_MIN) * 1.08, rot = RM.matches ? 0 : el / 1000 * (Math.PI * 2 / 120);
    for (let i = 0; i < N_MIN; i++) { const wob = RM.matches ? 0 : Math.sin(el / 900 + i * .45) * g.R * .008 * cl(g.R / 320, .3, 1), [x, y] = ringXY(g, i, N_MIN, rot, g.R + wob); put(i, x, y, r, 'bit'); }
    you(g.cx, g.cy + (RM.matches ? 0 : Math.sin(el / 1100) * 3), youR(g) * 1.2); },
  draw(st, a, t, p, el) { const e = a * seg(el, 1100, 500); if (e <= 0) return; const x = YOU.x + YOU.r + 6, y = YOU.y;
    ctx.globalAlpha = e; line(x, y + .5, x + 22, y + .5, 'onfield', 1.5); txt('you', x + 28, y + 5, { s: 14, w: 600, mono: 1, c: 'onfield', halo: false }); ctx.globalAlpha = 1; },
  hit(st, x, y) { if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 12) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], html: '<b>You</b>More exactly, your attention.' };
    const i = nearDot(x, y, d => d.i < N_MIN); return i >= 0 ? { id: 'h' + i, dot: i, html: '<b>Minute ' + (i + 1) + '</b>One of 139.' } : null; }
});

/* ---------- 1. minutes: the ring on paper, colored by part ---------- */
/* [line 1, line 2, align, minute to anchor at] ; Part 3 is two minutes long, so its label sits a little before it */
const PART_LAB = { open: ['Opening', '', 'left', 6.5], p1: ['Part 1', 'Everything', 'right', 50], p2: ['Part 2', 'Everywhere', 'left', 109.5], p3: ['Part 3', 'All at Once', 'left', 124], cred: ['Credits', '', 'center', 136.5] };
function partLabels(g, a, r) { const fs = g.R > 170 ? 15 : 13, small = g.R < 125;
  for (const P of DATA.parts) { const L = PART_LAB[P.key], an = ringA(L[3] - 1, N_MIN), top = P.key === 'open' || P.key === 'p3' || P.key === 'cred', rr = g.R - r - (g.R > 170 ? 22 : small ? 10 : 16) - (top ? (small ? 6 : 14) : 0), x = g.cx + Math.cos(an) * rr, y = g.cy + Math.sin(an) * rr, [l1, l2, al] = L;
    const dy = top ? 8 : P.key === 'p2' && small ? -8 : 0;
    if (small) { txt(l2 || l1, x, y + dy, { s: 13, w: 700, al, a }); continue; }
    txt(l1, x, y + dy, { s: fs, w: 700, al, a }); if (l2) txt(l2, x, y + dy + fs + 3, { s: fs, w: 500, al, a, c: 'muted' }); } }
function partTicks(g, a, r) { ctx.globalAlpha = a;
  for (const P of DATA.parts) { const an = ringA(P.from - 1.5, N_MIN), c = Math.cos(an), s = Math.sin(an), r0 = g.R + r + 3, r1 = g.R + r + 12;
    line(g.cx + c * r0, g.cy + s * r0, g.cx + c * r1, g.cy + s * r1, 'ink', 1.5);
    if (!P.at) continue; const lab = P.at, lx = g.cx + c * (r1 + 6), ly = g.cy + s * (r1 + 6) + 4.5 + (s > .5 ? 6 : s < -.5 ? -2 : 0);
    txt(lab, lx, ly, { s: 13, w: 500, mono: 1, c: 'muted', al: c > .3 ? 'left' : c < -.3 ? 'right' : 'center', a }); }
  ctx.globalAlpha = 1; }
function centerCount(g, a, n, sub) { const fs = Math.round(cl(g.R * .25, 30, 60)); txt(String(n), g.cx, g.cy + g.R * .08 + fs * .3, { s: fs, w: 700, al: 'center', a });
  txt(sub, g.cx, g.cy + g.R * .08 + fs * .3 + 20, { s: 14, w: 500, al: 'center', c: 'muted', a }); }
registerScene('minutes', { polar: true, td: 1000, dur: 1400,
  layout(st) { const g = minutesRing(st), r = ringDotR(g.R, N_MIN); for (let i = 0; i < N_MIN; i++) { const [x, y] = ringXY(g, i, N_MIN); partPut(i, x, y, r); }
    you(g.cx, g.cy - g.R * .3, youR(g)); },
  draw(st, a) { const g = minutesRing(st), r = ringDotR(g.R, N_MIN); partTicks(g, a, r); partLabels(g, a, r); centerCount(g, a, 139, 'minutes'); },
  hit(st, x, y) { const g = minutesRing(st); if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 10) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], html: '<b>You</b>About to watch all 139 minutes.' };
    const i = nearDot(x, y, d => d.i < N_MIN); if (i < 0) return null; const P = partOf(i + 1); return { id: 'm' + i, dot: i, below: DOTS[i].y < g.cy - g.R * .55, keep: j => j < N_MIN && partOf(j + 1) === P, html: minuteHTML(i + 1) }; }
});

/* ---------- 2. pull: six distractions take turns tugging you out of the ring (illustrative) ---------- */
const PULL = {
  names: ['Taxes', 'Laundry', 'The party', 'Her father', 'Her daughter', 'Her husband'],
  act: 0, since: 0, until: 0, best: 0, vx: 0, vy: 0, trail: [], forced: -1, s: 1,
  geo(st) { const rx = st.w / 2 - (st.narrow ? 38 : st.wide ? 80 : 56), ry = st.h / 2 - 22, m = minutesRing(st), R = Math.min(m.R, ry / 1.3, rx / 1.32), g = { cx: m.cx, cy: m.cy, R };
    g.rx = Math.min(rx, R * (st.wide ? 1.85 : 1.4)); g.ry = Math.min(ry, R * 1.32); return g; },
  pos(g, i, el) { const an = (i + .5) / 6 * Math.PI * 2 - Math.PI / 2 + (RM.matches ? 0 : el * .00011 + .12 * Math.sin(el / 1700 + i * 2)); return [g.cx + Math.cos(an) * g.rx, g.cy + Math.sin(an) * g.ry]; },
  reset(el) { this.since = el; this.until = el + 700; this.best = 0; this.trail = []; this.vx = this.vy = 0; },
  /* strength 0..1: 1 tugs fully, 0 lets you settle in the middle (Builder B's "here") */
  tick(st, dt, el, strength = 1) { const g = this.geo(st); this.s = strength; let f = -1;
    if (PTR) for (let i = 0; i < 6; i++) { const [x, y] = this.pos(g, i, el); if (Math.hypot(PTR.x - x, PTR.y - y) < 60) f = i; }
    const sw = j => { this.best = Math.max(this.best, el - this.since); this.act = j; this.since = el; };
    if (f >= 0) { if (f !== this.act) sw(f); this.until = el + 500; }
    else if (el > this.until) { sw((this.act + 1 + Math.floor(rnd() * 5)) % 6); this.until = el + 420 + rnd() * 680; }
    this.forced = f; YOU.free = true; YOU.a = Math.min(1, YOU.a + dt / 300); YOU.r = youR(g);
    if (RM.matches) { YOU.x = g.cx; YOU.y = g.cy; return; }
    const [dx, dy] = this.pos(g, this.act, el), k = (f >= 0 ? .8 : .68) * strength, tx = g.cx + (dx - g.cx) * k, ty = g.cy + (dy - g.cy) * k;
    for (let s = dt; s > 0; s -= 16) { const h = Math.min(16, s) / 1000, ax = 70 * (tx - YOU.x) - 5.4 * this.vx, ay = 70 * (ty - YOU.y) - 5.4 * this.vy; this.vx += ax * h; this.vy += ay * h; YOU.x += this.vx * h; YOU.y += this.vy * h; }
    this.trail.push([YOU.x, YOU.y]); if (this.trail.length > 28) this.trail.shift(); },
  longest(el) { if (el > 1e8) return this.lastL || 0; return (this.lastL = Math.max(this.best, el - this.since) / 1000); },
  draw(st, a, el) { const g = this.geo(st), s = this.s; ctx.globalAlpha = a;
    /* your trail: the same dot, smaller the older it is */
    this.trail.forEach(([x, y], i) => { const k = i / this.trail.length; dot(x, y, YOU.r * (.15 + .55 * k), 'you'); });
    for (let i = 0; i < 6; i++) { const [x, y] = this.pos(g, i, el), on = i === this.act && !RM.matches && s > .05;
      if (on) { const mx = (x + YOU.x) / 2, my = (y + YOU.y) / 2 + 14; ctx.globalAlpha = a * .55 * s; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, YOU.x, YOU.y); ctx.stroke(); ctx.globalAlpha = a; }
      const q = a * (.45 + .55 * s); ctx.globalAlpha = q; dot(x, y, on ? 8 : 6, on ? 'ink' : 'muted');
      if (on) { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 12 + 2 * Math.sin(el / 120), 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1; const lw = tw(this.names[i], FONT(13, on ? 700 : 600)), lx = cl(x, st.x + lw / 2 + 2, st.x + st.w - lw / 2 - 2), ly = y < g.cy - 4 ? y - 16 : y + 25;
      txt(this.names[i], lx, ly, { s: 13, w: on ? 700 : 600, al: 'center', a: q, c: on ? 'ink' : 'muted' }); }
    ctx.globalAlpha = 1; },
  hit(st, x, y, el) { const g = this.geo(st); for (let i = 0; i < 6; i++) { const [px, py] = this.pos(g, i, el); if (Math.hypot(px - x, py - y) < 18) return { id: 'd' + i, at: [px, py, 8], keep: () => false, html: '<b>' + this.names[i] + '</b>Illustrative, not data. Get close and it tugs harder.' }; } return null; }
};
registerScene('pull', { live: true, polar: true, td: 1000, dur: 1400,
  enter() { PULL.reset(0); },
  tick(st, dt, el) { PULL.tick(st, dt, el, seg(el, 500, 500)); },
  layout(st) { const g = PULL.geo(st), r = ringDotR(g.R, N_MIN); for (let i = 0; i < N_MIN; i++) { const [x, y] = ringXY(g, i, N_MIN); put(i, x, y, i < 10 ? r * 1.55 : r, i < 10 ? 'work' : 'p1', i < 10 ? undefined : { a: .42 }); } },
  over(st, a, t, p, el) { const g = PULL.geo(st), e = a * (el > 1e8 ? 1 : seg(el, 700, 500)); if (e <= 0) return;
    const y = g.cy + g.R * .3; if (RM.matches) { /* wrapped to fit inside the ring, clear of the side labels */ fitLines('Pulls paused for reduced motion', g.R * 1.3, FONT(13, 500)).forEach((l, i) => txt(l, g.cx, y + i * 17, { s: 13, w: 500, al: 'center', c: 'muted', a: e })); return; }
    txt('Longest on one thing', g.cx, y, { s: 13, w: 500, al: 'center', c: 'muted', a: e });
    txt(PULL.longest(el).toFixed(1) + 's', g.cx, y + 26, { s: 22, w: 600, mono: 1, al: 'center', a: e });
    txt('illustrative', g.cx, y + 45, { s: 13, w: 500, al: 'center', c: 'muted', a: e }); },
  draw(st, a, t, p, el) { PULL.draw(st, a * seg(el, 300, 500), el); },
  hit(st, x, y) { const d = PULL.hit(st, x, y, EL); if (d) return d; if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 10) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>Getting pulled around.' };
    const i = nearDot(x, y, d => d.i < N_MIN); return i >= 0 ? { id: 'm' + i, dot: i, keep: j => j < 10, html: minuteHTML(i + 1) } : null; }
});

/* ---------- 3. cut: the first cut's 165 minutes, then 26 fall through the hole (scrubbed) ---------- */
const CUT = (() => { const n = DATA.firstCut, cut = new Set(), posMin = [], posCut = []; for (let c = 0; c < DATA.cutMin; c++) cut.add(Math.floor((c + .5) * n / DATA.cutMin));
  for (let q = 0; q < n; q++) (cut.has(q) ? posCut : posMin).push(q); return { n, posMin, posCut }; })();
const cutQ = (p, c) => cl((p - (.1 + c / DATA.cutMin * .36)) / .2);
const cutClose = p => seg(p, .48, .4);
const CUT_HTML = '<b>A cut minute</b>One of about 26 minutes cut from a first cut of about 165, or 16%.<span class="m">Which minutes isn\'t public, so they\'re spread evenly. Source: editor Paul Rogers.</span>';
function dayTicks(g, a, hiK) { const n = DATA.shootDays, a0 = Math.PI * .5 - Math.PI * .36, a1 = Math.PI * .5 + Math.PI * .36, r0 = g.R * .7, r1 = g.R * .78; ctx.globalAlpha = a;
  for (let k = 0; k < n; k++) { const an = a1 - (a1 - a0) * k / (n - 1), c = Math.cos(an), s = Math.sin(an); line(g.cx + c * r0, g.cy + s * r0, g.cx + c * r1, g.cy + s * r1, k === hiK ? 'ink' : 'muted', k === hiK ? 2.5 : 1.5); }
  ctx.globalAlpha = 1; txt(g.R < 130 ? '38 days' : '38 days of shooting', g.cx, g.cy + g.R * .5, { s: 13, w: 600, al: 'center', c: 'muted', a, halo: false }); return { a0, a1, r0, r1 }; }
registerScene('cut', { scrub: true, polar: true, td: 1000, dur: 1200,
  layout(st, p) { const g = minutesRing(st), cs = cutClose(p), r = lerp(ringDotR(g.R, CUT.n), ringDotR(g.R, N_MIN), cs);
    for (let i = 0; i < N_MIN; i++) { const an = lerp(ringA(CUT.posMin[i], CUT.n), ringA(i, N_MIN), cs); partPut(i, g.cx + Math.cos(an) * g.R, g.cy + Math.sin(an) * g.R, r); }
    for (let c = 0; c < DATA.cutMin; c++) { const q = cutQ(p, c), e = ease(q), an = ringA(CUT.posCut[c], CUT.n), x = g.cx + Math.cos(an) * g.R, y = g.cy + Math.sin(an) * g.R;
      if (q >= 1) continue; put(N_MIN + c, lerp(x, g.cx, e), lerp(y, g.cy, e), r * (1.2 - .9 * e), 'ink', { z: 1 - seg(q, .4, .55) }); }
    you(g.cx, g.cy, youR(g)); },
  under(st, a) { dayTicks(minutesRing(st), a * .9, CUT.hiDay); },
  draw(st, a, t, p) { const g = minutesRing(st); let gone = 0; for (let c = 0; c < DATA.cutMin; c++) if (cutQ(p, c) > .55) gone++;
    const n = CUT.n - gone, fs = Math.round(cl(g.R * .22, 28, 54)), y = g.cy - g.R * .3;
    txt(String(n), g.cx, y, { s: fs, w: 700, al: 'center', a, mono: 0 }); txt(n === CUT.n ? 'minutes in the first cut (about)' : n === N_MIN ? 'minutes in the final cut, 16% shorter' : 'minutes', g.cx, y + 20, { s: 14, w: 500, al: 'center', c: 'muted', a }); },
  hit(st, x, y) { const g = minutesRing(st), dc = Math.hypot(x - g.cx, y - g.cy), an = Math.atan2(y - g.cy, x - g.cx); CUT.hiDay = -1;
    const i = nearDot(x, y, d => d.i < N_MIN + DATA.cutMin); if (i >= N_MIN) return { id: 'c' + i, dot: i, keep: j => j >= N_MIN && j < N_MIN + DATA.cutMin, html: CUT_HTML };
    if (i >= 0) return { id: 'm' + i, dot: i, html: minuteHTML(i + 1, 'Kept in the final cut') };
    const a0 = Math.PI * .5 - Math.PI * .36, a1 = Math.PI * .5 + Math.PI * .36;
    if (dc > g.R * .64 && dc < g.R * .84 && an > a0 - .03 && an < a1 + .03) { const k = Math.round((a1 - cl(an, a0, a1)) / (a1 - a0) * (DATA.shootDays - 1)); CUT.hiDay = k;
      return { id: 'day' + k, keep: () => false, html: '<b>Shooting day ' + (k + 1) + ' of 38</b>' + DATA.shootDates + '.' }; }
    if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 10) return { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>Watching what stays.' };
    return null; }
});
CUT.hiDay = -1;

/* ---------- 4. jump: the ring breaks into four frame shapes; you hop between them ---------- */
function framesGeo(st) { const gap = st.wide ? 48 : 22, edge = st.wide ? 0 : 18, lab = st.narrow ? 38 : 44, top = 28, chMax = (st.h - top - gap - 2 * lab) / 2, fh = Math.max(30, Math.min(chMax, (st.w - gap - 2 * edge) / 2 / 2.39, st.wide ? 200 : 999)), cw = fh * 2.39, x0 = st.x + (st.w - 2 * cw - gap) / 2;
  const used = 2 * fh + 2 * lab + gap, y0 = st.y + top + Math.max(0, (st.h - top - used) / 2);
  return DATA.ratios.map((R, k) => { const col = k % 2, row = k >> 1, w = fh * R.r, cx = x0 + col * (cw + gap) + cw / 2, y = y0 + row * (fh + lab + gap); return Object.assign({ k, x: cx - w / 2, y, w, h: fh, cx, cy: y + fh / 2 }, R); }); }
const FRAME_N = (() => { const per = DATA.ratios.map(R => 2 * (R.r + 1)), tot = per.reduce((s, v) => s + v, 0), n = per.map(v => Math.round(N_MIN * v / tot)); n[3] += N_MIN - n.reduce((s, v) => s + v, 0); return n; })();
/* you land in the lower right of a frame, so its icon stays in view */
const land = f => [f.cx + f.w * .32, f.cy + f.h * .2];
/* small original icons in the dot style: dotted outlines of everyday things, no stills or likenesses */
function frameIcon(f, a) { const s = f.h * .42, cx = f.cx, cy = f.cy, gap = Math.max(3.6, s * .11); ctx.save(); ctx.globalAlpha = a * .95; ctx.strokeStyle = C.p2; ctx.fillStyle = C.p2; ctx.lineWidth = Math.max(2, s * .06); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([.01, gap]);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.stroke(); };
  if (f.icon === 'rewind') { for (const ox of [-s * .5, 0]) { ctx.beginPath(); ctx.moveTo(cx + ox, cy); ctx.lineTo(cx + ox + s * .5, cy - s * .36); ctx.lineTo(cx + ox + s * .5, cy + s * .36); ctx.closePath(); ctx.stroke(); } }
  else if (f.icon === 'washer') { rr(cx - s * .52, cy - s * .55, s * 1.04, s * 1.1, s * .12); ctx.beginPath(); ctx.arc(cx, cy + s * .1, s * .3, 0, 7); ctx.stroke(); ctx.setLineDash([]); dot(cx - s * .32, cy - s * .38, s * .06, 'p2'); dot(cx - s * .16, cy - s * .38, s * .06, 'p2'); }
  else if (f.icon === 'hotdog') { rr(cx - s * 1.05, cy - s * .12, s * 2.1, s * .24, s * .12); rr(cx - s * .9, cy - s * .3, s * 1.8, s * .6, s * .3); ctx.setLineDash([]); ctx.lineWidth = Math.max(1.5, s * .04); ctx.beginPath();
    for (let k = 0; k <= 8; k++) { const x = cx - s * .7 + k * s * .175, y = cy + (k % 2 ? -1 : 1) * s * .06; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
  else { const w = s * 2.3, h = s * .9; rr(cx - w / 2, cy - h / 2, w, h, s * .06); ctx.setLineDash([]); for (let k = 0; k < 9; k++) { const x = cx - w / 2 + w * (k + .5) / 9; dot(x, cy - h / 2 + s * .12, s * .045, 'p2'); dot(x, cy + h / 2 - s * .12, s * .045, 'p2'); }
    ctx.setLineDash([.01, gap]); for (const k of [-1, 0, 1]) rr(cx + k * w * .3 - w * .13, cy - h * .25, w * .26, h * .5, 2); }
  ctx.restore(); }
const frameOf = i => { let s = 0; for (let k = 0; k < 4; k++) { if (i < s + FRAME_N[k]) return [k, i - s]; s += FRAME_N[k]; } return [3, 0]; };
function perim(f, u) { const P = 2 * (f.w + f.h); let d = u * P; if (d < f.w) return [f.x + d, f.y]; d -= f.w; if (d < f.h) return [f.x + f.w, f.y + d]; d -= f.h; if (d < f.w) return [f.x + f.w - d, f.y + f.h]; d -= f.w; return [f.x, f.y + f.h - d]; }
const JUMP = { cur: 0, from: -1, fromXY: null, t0: 0, n: 0, user: -1e9, hist: [],
  go(k, el, user) { if (k === this.cur && this.n) return; const F = framesGeo(ST); this.hist.push([this.fromXY || (this.from >= 0 ? land(F[this.from]) : [YOU.x, YOU.y]), this.cur]); if (this.hist.length > 3) this.hist.shift();
    this.fromXY = [YOU.x, YOU.y]; this.from = this.cur; this.cur = k; this.t0 = el; this.n++; if (user) { this.user = el; const o = document.getElementById('jump-out'); if (o) o.textContent = 'Jumps: ' + this.n + '. Now in the ' + DATA.ratios[k].label + ' frame: ' + DATA.ratios[k].name.toLowerCase() + '.'; } kick(); } };
/* a hop arcs to the side of its path (upward for sideways hops) */
const hopXY = (A, B, e) => { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, hh = Math.min(70, d * .28) * Math.sin(Math.PI * e), s = dx < 0 ? -1 : 1;
  return [lerp(A[0], B[0], e) + s * dy / d * hh, lerp(A[1], B[1], e) - s * dx / d * hh]; };
function hopTrail(A, B, upto, r) { const d = Math.hypot(B[0] - A[0], B[1] - A[1]) * 1.3, n = Math.max(2, Math.floor(d / 11)); for (let j = 1; j < n; j++) { const e = j / n; if (e > upto) break; const [x, y] = hopXY(A, B, e); dot(x, y, r, 'you'); } }
registerScene('jump', { live: true, td: 1000, dur: 1500,
  enter() { const g = minutesRing(ST); JUMP.cur = 0; JUMP.from = -1; JUMP.fromXY = [YOU.x || g.cx, YOU.y || g.cy]; JUMP.t0 = 0; JUMP.n = 0; JUMP.hist = []; JUMP.user = -1e9; },
  tick(st, dt, el) { const F = framesGeo(st); YOU.free = true; YOU.a = Math.min(1, YOU.a + dt / 300); YOU.r = st.wide ? 8 : 7;
    if (!RM.matches && el - JUMP.t0 > 2000 && el - JUMP.user > 4500) JUMP.go((JUMP.cur + 1 + Math.floor(rnd() * 3)) % 4, el, false);
    const e = RM.matches ? 1 : ease(cl((el - JUMP.t0) / 650)), A = JUMP.fromXY, B = land(F[JUMP.cur]), [x, y] = hopXY(A, B, e); YOU.x = x; YOU.y = y; },
  under(st, a) { for (const f of framesGeo(st)) frameIcon(f, a); },
  layout(st) { const F = framesGeo(st); for (let i = 0; i < N_MIN; i++) { const [k, j] = frameOf(i), f = F[k], P = 2 * (f.w + f.h), [x, y] = perim(f, j / FRAME_N[k]); put(i, x, y, cl(P / FRAME_N[k] * .3, 1.7, 3.6), 'p2'); } },
  draw(st, a, t, p, el) { const F = framesGeo(st); ctx.globalAlpha = a;
    JUMP.hist.forEach(([A, k], i) => hopTrail(A, land(F[k]), 1, 1 + i * .4));
    if (el < 1e8) hopTrail(JUMP.fromXY, land(F[JUMP.cur]), RM.matches ? 1 : ease(cl((el - JUMP.t0) / 650)), 2.1);
    for (const f of F) { const on = f.k === JUMP.cur; txt(f.label, f.cx, f.y + f.h + 22, { s: 15, w: on ? 800 : 600, al: 'center', a });
      const sub = st.wide ? f.name : f.short; txt(sub, f.cx, f.y + f.h + (st.narrow ? 36 : 39), { s: 13, w: 500, al: 'center', c: 'muted', a }); }
    ctx.globalAlpha = 1; },
  /* the counter sits above the hops, on a paper halo, so the trail never cuts it */
  over(st, a) { const F = framesGeo(st); txt('jumps: ' + JUMP.n, st.x + st.w / 2, Math.max(st.y + 14, F[0].y - 14), { s: 14, w: 500, mono: 1, al: 'center', a }); },
  hit(st, x, y) { const F = framesGeo(st); for (const f of F) if (x > f.x - 10 && x < f.x + f.w + 10 && y > f.y - 10 && y < f.y + f.h + 10) {
      let s = 0; for (let k = 0; k < f.k; k++) s += FRAME_N[k]; const lo = s, hi = s + FRAME_N[f.k];
      return { id: 'f' + f.k, rect: [f.x - 6, f.y - 6, f.w + 12, f.h + 12], keep: i => i >= lo && i < hi, html: '<b>' + f.name + '</b><span class="n">' + f.label + '</span>' + f.note + '<span class="m">Tap to jump here.</span>' }; }
    return null; },
  tap(st, x, y) { const h = this.hit(st, x, y); if (h) JUMP.go(+h.id.slice(1), EL, true); }
});
document.getElementById('jump-btn')?.addEventListener('click', () => { if (scene === 'jump') JUMP.go((JUMP.cur + 1) % 4, EL, true); });
