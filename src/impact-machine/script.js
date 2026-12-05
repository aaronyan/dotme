{
const root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const N = 4096;

/* ---------- your coin flip: the same hashing idea an experiment SDK uses ---------- */
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
let uid = '';
try { uid = localStorage.getItem('coinflip-id') || ''; if (!uid) { uid = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2); localStorage.setItem('coinflip-id', uid); } }
catch (e) { uid = Math.random().toString(36).slice(2); }
let MY_ARM = fnv(uid + ':coinflip-v1') % 2, FLIPPED = false;
try { const o = localStorage.getItem('coinflip-arm'); if (o === 'a' || o === 'b') MY_ARM = o === 'b' ? 1 : 0; } catch (e) {}
const ME = fnv(uid + ':seat') % N;
let ARM = 'A';
function armText() { root.dataset.variant = MY_ARM ? 'b' : 'a'; ARM = MY_ARM ? 'B' : 'A';
document.querySelectorAll('[data-arm]').forEach(el => { el.textContent = ARM; });
document.querySelectorAll('[data-other]').forEach(el => { el.textContent = MY_ARM ? 'A' : 'B'; });
document.querySelectorAll('[data-variant-copy]').forEach(el => { el.textContent = MY_ARM ? 'Group B readers get a thin progress bar along the top of this page. Group A readers don’t.' : 'Group A readers like you see this page with no progress bar. Group B readers get a thin one along the top.'; }); }
armText();

/* ---------- a seeded, simulated population ---------- */
let seed = 20161;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const F = () => new Float32Array(N), U = () => new Uint8Array(N);
const D = { x: F(), y: F(), r: F(), a: F(), sx: F(), sy: F(), sr: F(), sa: F(), tx: F(), ty: F(), tr: F(), ta: F(),
  cr: F(), cg: F(), cb: F(), scr: F(), scg: F(), scb: F(), tc: U(), sh: U(), tsh: U(), ho: U(), tho: U(),
  h: F(), z: F(), arm: U(), prod: U(), out: U(), year: U(), rank: new Uint16Array(N), delay: F() };
for (let i = 0; i < N; i++) {
  D.h[i] = rnd(); D.arm[i] = rnd() < .5 ? 0 : 1;
  const u = rnd(); D.prod[i] = u < .42 ? 0 : u < .68 ? 1 : u < .86 ? 2 : 3;
  const u1 = Math.max(rnd(), 1e-9), u2 = rnd(); D.z[i] = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const o = rnd(); D.out[i] = o < .12 ? 1 : o < .20 ? 2 : 0; /* 1 won, 2 lost, 0 flat: illustrative */
}
D.arm[ME] = MY_ARM; D.h[ME] = 0;
const byH = [...Array(N).keys()].sort((a, b) => D.h[a] - D.h[b]);
byH.forEach((i, k) => { D.rank[i] = k; });
const nArm = [0, 0]; for (let i = 0; i < N; i++) nArm[D.arm[i]]++;
const ARANK = new Uint16Array(N); { const c = [0, 0]; for (const i of byH) ARANK[i] = c[D.arm[i]]++; }

/* the wall: one square per experiment, 2016 to 2026, volume growing (illustrative) */
const YW = [4, 5, 7, 8, 10, 11, 12, 13, 13, 14, 3], YEARS = YW.length;
{ const tot = YW.reduce((s, v) => s + v, 0); let k = 0; const others = byH.filter(i => i !== ME), cum = [];
  YW.reduce((s, v, y) => (cum[y] = s + v, s + v), 0);
  others.forEach((i, j) => { const f = (j + .5) / others.length * tot; while (f > cum[k]) k++; D.year[i] = k; });
  D.year[ME] = YEARS - 1; D.out[ME] = 3; }
const yearIds = Array.from({ length: YEARS }, () => []);
for (const i of byH) if (i !== ME) yearIds[D.year[i]].push(i);
yearIds[YEARS - 1].push(ME);
const yearCount = yearIds.map(a => a.length);
const SHARE = [0, 0, 0]; for (let i = 0; i < N; i++) if (D.out[i] < 3) SHARE[D.out[i]]++;
const pct = v => (v * 100).toFixed(1).replace(/\.0$/, '');
const setText = (sel, v) => document.querySelectorAll(sel).forEach(el => { el.textContent = v; });
setText('[data-win]', pct(SHARE[1] / (N - 1)) + '%'); setText('[data-loss]', pct(SHARE[2] / (N - 1)) + '%'); setText('[data-flat]', pct(SHARE[0] / (N - 1)) + '%');

/* example scorecard, simulated */
const rel = (pa, pb, na, nb) => { const se = Math.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb) / pa, e = (pb - pa) / pa; return { e: e * 100, lo: (e - 1.96 * se) * 100, hi: (e + 1.96 * se) * 100, se: se * 100 }; };
const ROWS = [
  { name: 'Started a blog', a: .120, b: .124 },
  { name: 'Published a post in 7 days', a: .310, b: .355 },
  { name: 'Upgraded to a paid plan', a: .021, b: .020 }
].map(r => Object.assign(r, rel(r.a, r.b, nArm[0], nArm[1])));
const sgn = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%';
/* simulated replays of the first scorecard row: one column per slice of lift, shared by the drawing and the hover */
const RC = 72, REPL = (() => { const r0 = ROWS[0], col = new Int16Array(N), cnt = new Array(RC).fill(0);
  for (const i of byH) { const v = r0.e + r0.se * D.z[i]; if (v < -25 || v >= 25) { col[i] = -1; continue; } const c = Math.floor((v + 25) / 50 * RC); col[i] = c; cnt[c]++; }
  return { col, cnt, max: Math.max(...cnt) }; })();

/* ---------- canvas + palette ---------- */
const cv = document.getElementById('dots'), ctx = cv.getContext('2d');
const probe = document.getElementById('probe');
const KEYS = ['ink', 'muted', 'rule', 'a', 'b', 'win', 'loss', 'flat', 'warn', 'you', 'bg', 'onyou', 'band', 'field', 'onfield', 'fielddot'];
const CK = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const PAL = {}, CSS = {};
let FONT = 'sans-serif', FONT_MONO = 'monospace';
const ditherCache = new Map();
function readPalette() {
  for (const k of KEYS) { const c = getComputedStyle(probe.querySelector('[data-k="' + k + '"]')).color, m = c.match(/[\d.]+/g) || [0, 0, 0];
    PAL[k] = [+m[0], +m[1], +m[2]]; CSS[k] = 'rgb(' + PAL[k].join(',') + ')'; }
  FONT = getComputedStyle(probe.querySelector('.p-sans')).fontFamily; FONT_MONO = getComputedStyle(probe.querySelector('.p-mono')).fontFamily; ditherCache.clear();
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function dither(key, density) {
  const q = Math.round(density * 16) / 16, id = key + q; if (ditherCache.has(id)) return ditherCache.get(id);
  const cell = 2, t = document.createElement('canvas'); t.width = t.height = 4 * cell; const g = t.getContext('2d'); g.fillStyle = CSS[key];
  for (let i = 0; i < 16; i++) if (q > (BAYER[i] + .5) / 16) g.fillRect((i % 4) * cell, Math.floor(i / 4) * cell, cell, cell);
  const p = ctx.createPattern(t, 'repeat'); ditherCache.set(id, p); return p;
}

let W = 0, H = 0, DPR = 1, ST = null, HERO = null;
function stages() {
  const wide = W >= 900, g = Math.max(W * .05, 24);
  if (wide) { const col = Math.min(512, W * .38), x = g + col + 48; ST = { x, y: H * .1, w: W - x - g, h: H * .8, wide }; HERO = { x: W * .52, y: H * .12, w: W * .48 - g, h: H * .78, wide }; }
  else { const top = 64, hb = document.querySelector('.hero-in').getBoundingClientRect().bottom + scrollY, hy = Math.max(H * .58, hb + 16); ST = { x: 16, y: top, w: W - 32, h: Math.max(220, H * .57 - top), wide }; HERO = { x: 16, y: hy, w: W - 32, h: Math.max(120, H - hy - 16), wide }; }
}
function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
  document.querySelectorAll('.step .card').forEach(c => { if (W < 900) { c.style.position = 'sticky'; c.style.top = Math.round(Math.max(H * .58, H - c.offsetHeight - 86)) + 'px'; } else { c.style.position = ''; c.style.top = ''; } });
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  stages(); if (scene) { setTargets(scene, prog); snap(); } dirty = true;
}

/* ---------- layouts: targets for every dot ---------- */
const S = { prod: -1 };
function T(i, x, y, r, a, c, sq = 0, ho = 0) { D.tx[i] = x; D.ty[i] = y; D.tr[i] = r; D.ta[i] = a; D.tc[i] = CK[c]; D.tsh[i] = sq; D.tho[i] = ho; }
const armC = i => D.arm[i] ? 'b' : 'a';
function gridPos(st) { const side = Math.min(st.w, st.h), cell = side / 64; return { ox: st.x + (st.w - side) / 2 + cell / 2, oy: st.y + (st.h - side) / 2 + cell / 2, cell }; }
function clusters(st, split) {
  const quads = [[.25, .27], [.75, .27], [.25, .75], [.75, .75]], cnt = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) cnt[D.prod[i]]++;
  const rad = Math.min(st.w / 2, st.h / 2) * .4, c = rad / Math.sqrt(Math.max(...cnt));
  for (let p = 0; p < 4; p++) {
    const ids = byH.filter(i => D.prod[i] === p), cx = st.x + st.w * quads[p][0], cy = st.y + st.h * quads[p][1] - 10;
    const pos = ids.map((_, n) => { const rr = c * Math.sqrt(n + .5), th = n * 2.39996; return [rr * Math.cos(th), rr * Math.sin(th)]; });
    let order = ids;
    if (split) { pos.sort((u, v) => u[0] - v[0]); order = [...ids].sort((u, v) => D.arm[u] - D.arm[v] || D.rank[u] - D.rank[v]);
      const mi = order.indexOf(ME); if (mi >= 0) { const seg = []; order.forEach((i, n) => { if (D.arm[i] === D.arm[ME]) seg.push(n); }); const md = seg[Math.floor(seg.length / 2)]; order[mi] = order[md]; order[md] = ME; } }
    order.forEach((i, n) => { const gap = split ? (D.arm[i] ? 1 : -1) * c * .9 : 0;
      T(i, cx + pos[n][0] + gap, cy + pos[n][1], c * .42, split ? 1 : .8, split ? armC(i) : 'ink', split ? D.arm[i] : 0); });
  }
  D.tr[ME] = Math.max(c * .8, 3.5); D.ta[ME] = 1;
  return { quads, cnt, c };
}
let FC = null, CHAINS = [];
const L = {
  crowd(st) { L.grid(st, true); },
  grid(st, hero) { const s = hero ? HERO : st, g = gridPos(s);
    for (let i = 0; i < N; i++) T(i, g.ox + (i % 64) * g.cell, g.oy + Math.floor(i / 64) * g.cell, Math.max(.9, g.cell * .32), hero ? .9 : .85, hero ? 'fielddot' : 'ink');
    T(ME, D.tx[ME], D.ty[ME], Math.max(3.5, g.cell * .6), 1, 'you'); },
  flip(st) { L.grid(st, false); for (let i = 0; i < N; i++) D.ta[i] = 0; T(ME, st.x + st.w / 2, st.y + st.h / 2, Math.max(10, Math.min(st.w, st.h) * .03), 1, armC(ME), D.arm[ME]); },
  field(st) { FC = clusters(st, false); D.tc[ME] = CK[armC(ME)]; D.tsh[ME] = D.arm[ME]; },
  sdk(st) { FC = clusters(st, true); },
  pipe(st, p) {
    const g = pipeGeom(st), place = (u, cross) => g.vert ? [g.c + cross, g.a0 + u * g.len] : [g.a0 + u * g.len, g.c + cross];
    const qn = Math.max(2, Math.floor(g.band / g.cell)), qh = Math.max(1, Math.floor(qn / 2));
    for (const i of byH) {
      const k = D.rank[i], kk = ARANK[i], s = Math.min(1, Math.max(0, (p - k / N * .6) / .36)); let pos;
      if (s <= 0) pos = place(Math.max(.005, .19 - Math.floor(kk / qh) * g.cell / g.len), -g.band / 2 + D.arm[i] * qh * g.cell + (kk % qh + .5) * g.cell);
      else if (s >= 1) pos = place(Math.min(.995, .81 + Math.floor(k / qn) * g.cell / g.len), -g.band / 2 + (k % qn + .5) * g.cell);
      else pos = place(.2 + s * .6, (D.h[(i * 7) % N] - .5) * g.band * .6 * Math.sin(Math.PI * s));
      T(i, pos[0], pos[1], g.cell * .38, s >= 1 ? 1 : s > 0 ? .95 : .75, s >= 1 ? 'ink' : armC(i), s >= 1 ? 0 : D.arm[i]);
    }
    const pos = place(.17 + Math.min(1, p / .94) * .66, 0); T(ME, pos[0], pos[1], Math.max(6, g.cell * 1.6), 1, armC(ME), D.arm[ME]);
  },
  replays(st) { const g = cardGeom(st), r0 = ROWS[0], C = RC, cw = (g.bx1 - g.bx0) / C, { cnt, col } = REPL, seen = new Array(C).fill(0);
    const sp = g.hh / REPL.max;
    for (const i of byH) { const c = col[i]; if (c < 0) { T(i, g.bx1, g.hb, 1, 0, 'muted', 1); continue; } const n = seen[c]++, v = -25 + (c + .5) / C * 50, inside = v >= r0.lo && v <= r0.hi;
      T(i, g.bx0 + (c + .5) * cw, g.hb - (n + .5) * sp, Math.max(.6, Math.min(cw * .4, sp * .5)), inside ? .95 : .4, inside ? 'b' : 'muted', 1); }
    if (col[ME] >= 0) { D.tr[ME] = Math.max(cw * .8, 4); D.tc[ME] = CK.you; D.ta[ME] = 1; } },
  scorecard(st) { L.replays(st); },
  wall(st, p, dim) { const g = wallGeom(st);
    for (let y = 0; y < YEARS; y++) yearIds[y].forEach((i, j) => {
      const x = g.x0 + y * (g.bw + g.gap) + (g.bw - g.cols * g.cell) / 2 + (j % g.cols + .5) * g.cell, yy = g.base - (Math.floor(j / g.cols) + .5) * g.cell, o = D.out[i];
      const off = S.prod >= 0 && D.prod[i] !== S.prod && i !== ME;
      T(i, x, yy, g.cell * .38, off ? .12 : 1, o === 1 ? 'win' : o === 2 ? 'loss' : o === 3 ? 'you' : 'flat', 1, o === 2 ? 1 : 0); });
    D.tr[ME] = g.cell * .55; },
  threads(st) { L.wall(st); const keep = new Set(CHAINS.flat()); for (let i = 0; i < N; i++) if (!keep.has(i) && i !== ME) D.ta[i] = .14; for (const i of keep) D.ta[i] = 1; },
  yours(st) { const g = gridPos(st), grp = [[], []]; for (const i of byH) if (i !== ME) grp[D.arm[i]].push(i);
    const mine = grp[D.arm[ME]]; mine.splice(Math.floor(mine.length / 2) + 16, 0, ME);
    grp.forEach((ids, a) => ids.forEach((i, n) => T(i, g.ox + (n % 32 + a * 32) * g.cell, g.oy + Math.floor(n / 32) * g.cell, Math.max(.9, g.cell * .34), 1, a ? 'b' : 'a', a)));
    D.tr[ME] = Math.max(6, g.cell * 1.1); },
  end(st) { L.grid(st, false); for (let i = 0; i < N; i++) { D.tc[i] = CK.fielddot; D.ta[i] = .9; } T(ME, D.tx[ME], D.ty[ME], Math.max(3.5, gridPos(st).cell * .6), 1, 'you'); }
};
function pipeGeom(st) { const vert = !st.wide && st.h > st.w * .9, len = vert ? st.h : st.w, band = (vert ? st.w : st.h) * .42;
  const cell = Math.max(1.6, Math.sqrt(len * .19 * band / N) * .98);
  return { vert, len, band, cell, a0: vert ? st.y : st.x, c: vert ? st.x + st.w * .24 : st.y + st.h * .6 }; }
function cardGeom(st) { ctx.font = '600 15px ' + FONT; const nw = Math.max(...ROWS.map(r => ctx.measureText(r.name).width)), ax = st.x + nw + 64, bx = ax + 64, vx = st.x + st.w - 132, wide = st.w >= 560 && vx - bx - 28 >= 150;
  const bx0 = wide ? bx + 28 : st.x + 4, bx1 = wide ? vx : st.x + st.w - 4, hb = st.y + st.h * (wide ? .44 : .4), hh = st.h * (wide ? .36 : .32);
  return { wide, ax, bx, bx0, bx1, hb, hh, rh: Math.min(64, (st.y + st.h - hb - 40) / 3), X: v => bx0 + (v + 25) / 50 * (bx1 - bx0) }; }
function wallGeom(st) { const gap = Math.max(3, st.w * .012), bw = (st.w - gap * (YEARS - 1)) / YEARS, hAvail = st.h - 40, maxC = Math.max(...yearCount);
  let cell = bw, cols = 1; while (cell > 1.5) { cols = Math.max(1, Math.floor(bw / cell)); if (Math.ceil(maxC / cols) * cell <= hAvail) break; cell -= .2; }
  return { gap, bw, cell, cols, x0: st.x, base: st.y + hAvail }; }
CHAINS = [[1, 2, 3], [4, 5, 6], [7, 8, 9]].map(([a, b, c], n) => {
  const off = [6, 40, 16][n], find = (y, want, from) => yearIds[y].slice(from).find(i => want.includes(D.out[i])) ?? yearIds[y][from];
  return [find(a, [0, 2], off), find(b, [0], off + 10), find(c, [1], off)]; });

/* ---------- overlays ---------- */
function label(t, x, y, o = {}) { ctx.font = (o.w || 500) + ' ' + (o.mono ? (o.s || 14) - 1 : (o.s || 14)) + 'px ' + (o.mono ? FONT_MONO : FONT); ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'alphabetic';
  if (o.halo !== false) { ctx.lineWidth = 4; ctx.strokeStyle = CSS.bg; ctx.lineJoin = 'round'; ctx.strokeText(t, x, y); } ctx.fillStyle = CSS[o.c || 'ink']; ctx.fillText(t, x, y); }
const PRODS = ['WordPress.com', 'WooCommerce', 'Pocket Casts', 'Day One'];
const OV = {
  field(st, a) { if (!FC) return; ctx.globalAlpha = a; PRODS.forEach((n, p) => { const q = p ^ 1, r = FC.c * Math.sqrt(Math.max(FC.cnt[p], FC.cnt[q])); label(n, st.x + st.w * FC.quads[p][0], st.y + st.h * FC.quads[p][1] - 10 + r + 24, { al: 'center', w: 600 }); }); ctx.globalAlpha = 1; },
  sdk(st, a) { OV.field(st, a); if (!FC) return; ctx.globalAlpha = a; const p = 0, r = FC.c * Math.sqrt(FC.cnt[p]), cx = st.x + st.w * FC.quads[p][0], cy = st.y + st.h * FC.quads[p][1] - 10 - r - 12;
    const xa = cx - r * .5 - 28, xb = cx + r * .5 - 28; ctx.fillStyle = CSS.a; ctx.beginPath(); ctx.arc(xa + 5, cy - 5, 5, 0, 7); ctx.fill(); label('Saw A', xa + 15, cy, { w: 600 });
    ctx.fillStyle = CSS.b; ctx.fillRect(xb, cy - 10, 10, 10); label('Saw B', xb + 15, cy, { w: 600 }); ctx.globalAlpha = 1; },
  pipe(st, a, p) { const g = pipeGeom(st), pt = u => g.vert ? [g.c, g.a0 + u * g.len] : [g.a0 + u * g.len, g.c]; ctx.globalAlpha = a;
    const [x0, y0] = pt(.2), [x1, y1] = pt(.8); ctx.strokeStyle = CSS.rule; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const T3 = [['Gets its flip', 'SDK in the app'], ['Gets counted', 'metrics + SQL ETL'], ['Meets everyone', 'the Spark join']];
    const meU = .17 + Math.min(1, p / .94) * .66;
    [.3, .5, .7].forEach((u, k) => { const [x, y] = pt(u), on = meU >= u - .015, bw = g.vert ? g.band + 18 : 30, bh = g.vert ? 30 : g.band + 18;
      ctx.fillStyle = CSS.bg; ctx.globalAlpha = a * .6; ctx.fillRect(x - bw / 2, y - bh / 2, bw, bh); ctx.globalAlpha = a;
      ctx.strokeStyle = on ? CSS.ink : CSS.rule; ctx.lineWidth = on ? 2 : 1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 4) : ctx.rect(x - bw / 2, y - bh / 2, bw, bh); ctx.stroke();
      if (g.vert) { label(T3[k][0], x + bw / 2 + 14, y - 2, { w: 700, s: 15, c: on ? 'ink' : 'muted' }); label(T3[k][1], x + bw / 2 + 14, y + 16, { s: 14, c: 'muted' }); }
      else { const ty = k === 1 && !g.vert && g.len * .2 < 150 ? y + bh / 2 + 24 : y - bh / 2 - 30; label(T3[k][0], x, ty, { al: 'center', w: 700, s: 15, c: on ? 'ink' : 'muted' }); label(T3[k][1], x, ty + 18, { al: 'center', s: 13, c: 'muted' }); } });
    if (g.vert) { label('Waiting', g.c + g.band / 2 + 14, g.a0 + 16, { s: 14, c: 'muted' }); label('One table', g.c + g.band / 2 + 14, g.a0 + g.len - 4, { s: 14, c: 'muted' }); }
    else { label('Waiting', g.a0, g.c - g.band / 2 - 14, { s: 14, c: 'muted' }); label('One table', g.a0 + g.len, g.c - g.band / 2 - 14, { al: 'right', s: 13, c: 'muted' }); }
    ctx.globalAlpha = 1; },
  replays(st, a) { OV.card(st, a, 1); },
  scorecard(st, a) { OV.card(st, a, 3); },
  card(st, a, rows) { const g = cardGeom(st); ctx.globalAlpha = a;
    label('Simulated replays of one test', g.bx0, g.hb - g.hh - 14, { s: 14, c: 'muted' });
    ctx.strokeStyle = CSS.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(st.x, g.hb + 6); ctx.lineTo(st.x + st.w, g.hb + 6); ctx.stroke();
    const hy = g.hb + 28; label('Metric', st.x, hy, { s: 14, c: 'muted' });
    if (g.wide) { label('A', g.ax, hy, { s: 14, al: 'right', w: 700 }); label('B', g.bx, hy, { s: 14, al: 'right', w: 700 }); label('B vs A, likely range', g.bx0, hy, { s: 14, c: 'muted' }); label('Result', st.x + st.w, hy, { s: 14, c: 'muted', al: 'right' }); }
    else label('Result', st.x + st.w, hy, { s: 14, c: 'muted', al: 'right' });
    const verdict = (txt, key, xr, y) => { ctx.font = '700 14px ' + FONT; const tw = ctx.measureText(txt).width; ctx.fillStyle = CSS[key]; ctx.fillRect(xr - tw - 17, y - 10, 10, 10); label(txt, xr, y, { s: 14, w: 700, al: 'right', halo: false }); };
    ROWS.slice(0, rows).forEach((r, k) => { const y0 = hy + 12 + k * g.rh, cy = y0 + g.rh * (g.wide ? .5 : .66);
      ctx.strokeStyle = CSS.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(st.x, y0); ctx.lineTo(st.x + st.w, y0); ctx.stroke();
      label(r.name, st.x, g.wide ? cy + 5 : y0 + 20, { s: 15, w: 600, halo: false });
      if (g.wide) { label(pct(r.a) + '%', g.ax, cy + 5, { al: 'right', halo: false, mono: 1 }); label(pct(r.b) + '%', g.bx, cy + 5, { al: 'right', halo: false, mono: 1 }); }
      const win = r.lo > 0, loss = r.hi < 0, key = win ? 'win' : loss ? 'loss' : 'band', l = g.X(Math.max(-25, r.lo)), rr = g.X(Math.min(25, r.hi));
      ctx.fillStyle = dither(key, .5); ctx.fillRect(l, cy - 8, rr - l, 16);
      ctx.fillStyle = CSS[win ? 'win' : 'ink']; ctx.fillRect(g.X(r.e) - 1, cy - 11, 2, 22);
      ctx.strokeStyle = CSS.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.X(0) + .5, cy - 15); ctx.lineTo(g.X(0) + .5, cy + 15); ctx.stroke();
      const txt = win ? 'Win, ' + sgn(r.e) : loss ? 'Loss, ' + sgn(r.e) : 'Can\u2019t tell yet', vk = win ? 'win' : loss ? 'loss' : 'flat';
      verdict(txt, vk, st.x + st.w, g.wide ? cy + 5 : y0 + 20); });
    ctx.globalAlpha = 1; },
  yours(st, a) { const g = gridPos(st), y0 = g.oy - g.cell / 2, xm = g.ox - g.cell / 2 + 32 * g.cell, x1 = g.ox - g.cell / 2 + 64 * g.cell; ctx.globalAlpha = a;
    ctx.font = '700 14px ' + FONT; const lb = ctx.measureText('Group B, with a progress bar').width < x1 - xm - 8 ? 'Group B, with a progress bar' : 'Group B, progress bar';
    label('Group A', g.ox - g.cell / 2, y0 - 16, { w: 700 }); label(lb, xm + 4, y0 - 16, { w: 700 });
    ctx.fillStyle = CSS.ink; ctx.fillRect(xm + 4, y0 - 9, x1 - xm - 4, 4); ctx.globalAlpha = 1; },
  wall(st, a) { const g = wallGeom(st); ctx.globalAlpha = a;
    for (let y = 0; y < YEARS; y++) { if (!st.wide && y % 2 && y !== YEARS - 1) continue;
      label(st.wide ? String(2016 + y) : '’' + String(16 + y), g.x0 + y * (g.bw + g.gap) + g.bw / 2, g.base + 22, { al: 'center', s: 13, mono: 1, c: y === YEARS - 1 ? 'ink' : 'muted', halo: false, w: y === YEARS - 1 ? 700 : 500 }); }
    const cx = g.x0 + (YEARS - 1) * (g.bw + g.gap) + g.bw, top = g.base - Math.ceil(Math.max(yearCount[YEARS - 1], yearCount[YEARS - 2]) / g.cols) * g.cell, ly = Math.min(top - 16, D.y[ME] - 34);
    ctx.strokeStyle = CSS.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(D.x[ME], D.y[ME] - g.cell * .6 - 3); ctx.lineTo(D.x[ME], ly + 6); ctx.stroke(); label('This page', cx, ly, { s: 14, w: 700, al: 'right' });
    ctx.globalAlpha = 1; },
  threads(st, a) { OV.wall(st, a); ctx.globalAlpha = a; ctx.strokeStyle = CSS.ink; ctx.lineWidth = 1.5;
    CHAINS.forEach((c, n) => { for (let k = 0; k < 2; k++) { const p = c[k], q = c[k + 1], my = Math.min(D.y[p], D.y[q]) - 36 - n * 8;
      ctx.beginPath(); ctx.moveTo(D.x[p], D.y[p]); ctx.quadraticCurveTo((D.x[p] + D.x[q]) / 2, my, D.x[q], D.y[q]); ctx.stroke(); }
      const e = c[2]; ctx.fillStyle = CSS.bg; ctx.beginPath(); ctx.arc(D.x[e], D.y[e] - 22, 11, 0, 7); ctx.fill(); ctx.stroke();
      label(String(n + 1), D.x[e], D.y[e] - 17.5, { al: 'center', s: 13, w: 700, halo: false }); });
    ctx.globalAlpha = 1; }
};

/* ---------- engine ---------- */
const steps = [...document.querySelectorAll('.step')];
let scene = null, prog = 0, t0 = -1e9, dur = 900, dirty = true, enterAt = -1e9, bgA = 1;
const SCRUB = { pipe: 1 };
const setTargets = (sc, p) => L[sc](ST, p);
function copyNow() { for (let i = 0; i < N; i++) { D.x[i] = D.tx[i]; D.y[i] = D.ty[i]; D.r[i] = D.tr[i]; D.a[i] = D.ta[i]; D.sh[i] = D.tsh[i]; D.ho[i] = D.tho[i]; const c = PAL[KEYS[D.tc[i]]]; D.cr[i] = c[0]; D.cg[i] = c[1]; D.cb[i] = c[2]; } }
function snap() { copyNow(); t0 = -1e9; }
function enter(sc, now) {
  for (let i = 0; i < N; i++) { D.sx[i] = D.x[i]; D.sy[i] = D.y[i]; D.sr[i] = D.r[i]; D.sa[i] = D.a[i]; D.scr[i] = D.cr[i]; D.scg[i] = D.cg[i]; D.scb[i] = D.cb[i]; }
  scene = sc; PTR = null; HOV = HOVD = null; HA = 0; hideTip(); setTargets(sc, prog); t0 = now; enterAt = now; dur = RM.matches ? 150 : 950;
  for (let i = 0; i < N; i++) D.delay[i] = RM.matches ? 0 : D.rank[i] / N * 400;
  document.body.dataset.scene = sc; dirty = true;
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function update(now) {
  const el = now - t0;
  if (el > dur + 420) { if (SCRUB[scene] && dirty) { setTargets(scene, prog); copyNow(); } return false; }
  if (SCRUB[scene]) setTargets(scene, prog);
  for (let i = 0; i < N; i++) { const t = Math.min(1, Math.max(0, (el - D.delay[i]) / dur)), e = ease(t);
    D.x[i] = D.sx[i] + (D.tx[i] - D.sx[i]) * e; D.y[i] = D.sy[i] + (D.ty[i] - D.sy[i]) * e; D.r[i] = D.sr[i] + (D.tr[i] - D.sr[i]) * e; D.a[i] = D.sa[i] + (D.ta[i] - D.sa[i]) * e;
    const c = PAL[KEYS[D.tc[i]]]; D.cr[i] = D.scr[i] + (c[0] - D.scr[i]) * e; D.cg[i] = D.scg[i] + (c[1] - D.scg[i]) * e; D.cb[i] = D.scb[i] + (c[2] - D.scb[i]) * e;
    if (t > .5) { D.sh[i] = D.tsh[i]; D.ho[i] = D.tho[i]; } }
  return true;
}
/* the picture's box shows under the canvas when a phone's address bar slides away: give it the backdrop's colour */
let GB = null;
const backdrop = c => { if (c !== GB) { GB = c; cv.parentNode.style.backgroundColor = c; } };
function draw(now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); backdrop(bgA > .5 ? CSS.field : '');
  if (bgA >= .999) { ctx.fillStyle = CSS.field; ctx.fillRect(0, 0, W, H); }
  else if (bgA > .001) { const cx = D.x[ME], cy = D.y[ME], maxD = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)), E = 96, R = (1 - bgA) * (maxD + E) - E;
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, Math.max(0, R + E), 0, 7); ctx.fillStyle = CSS.field; ctx.fill('evenodd');
    for (let k = 0; k < 8; k++) { const r0 = R + k * E / 8, r1 = R + (k + 1) * E / 8; if (r1 <= 0) continue; ctx.beginPath(); ctx.arc(cx, cy, r1, 0, 7); ctx.arc(cx, cy, Math.max(0, r0), 0, 7); ctx.fillStyle = dither('field', (k + .5) / 8); ctx.fill('evenodd'); } }
  const groups = new Map(), HD = HOVD && HA > 0 && (HOVD.sel || HOVD.di != null) ? HOVD : null, dk = 1 - .4 * HA;
  for (let i = 0; i < N; i++) { if (i === ME) continue; let a = D.a[i]; if (a < .02) continue; if (HD && !(HD.sel ? HD.sel(i) : HD.di === i)) a *= dk; const r = D.r[i], x = D.x[i], y = D.y[i], ho = D.ho[i], sq = D.sh[i] || r < 1.4;
    const key = ((((D.cr[i] | 0) >> 3) << 10 | ((D.cg[i] | 0) >> 3) << 5 | ((D.cb[i] | 0) >> 3)) * 21 + Math.round(a * 20)) * 4 + (ho ? 2 : 0) + (sq ? 1 : 0);
    let p = groups.get(key); if (!p) { p = new Path2D(); groups.set(key, p); }
    if (ho) p.rect(x - r + .6, y - r + .6, 2 * r - 1.2, 2 * r - 1.2); else if (sq) p.rect(x - r, y - r, 2 * r, 2 * r); else { p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832); } }
  for (const [key, p] of groups) { const k = key >> 2, aq = k % 21, q = (k - aq) / 21, col = 'rgba(' + (((q >> 10) & 31) * 8 + 4) + ',' + (((q >> 5) & 31) * 8 + 4) + ',' + ((q & 31) * 8 + 4) + ',' + (aq / 20) + ')';
    if (key & 2) { ctx.strokeStyle = col; ctx.lineWidth = 1.25; ctx.stroke(p); } else { ctx.fillStyle = col; ctx.fill(p); } }
  const oa = Math.min(1, Math.max(0, (now - enterAt - 200) / (RM.matches ? 1 : 600))), ov = OV[scene]; if (ov) ov(ST, oa, prog);
  drawMe(now);
  drawHover();
}
function drawMe(now) {
  const i = ME, a = D.a[i]; if (a < .05) return; const r = D.r[i], x = D.x[i], y = D.y[i]; let rgb = [D.cr[i], D.cg[i], D.cb[i]], sq = D.sh[i];
  const el = now - enterAt, flipping = scene === 'flip' && !RM.matches && el < 900;
  if (flipping) { const bit = Math.floor(el / 120) % 2; rgb = PAL[bit ? 'b' : 'a']; sq = bit; label(String(bit), x, y - r - 18, { al: 'center', s: 22, w: 800 }); }
  const hero = scene === 'crowd' || scene === 'end', quiet = false;
  if (!hero && !quiet) { const pad = r + 5; ctx.fillStyle = CSS.you; ctx.globalAlpha = a; ctx.fillRect(x - pad, y - pad, pad * 2, pad * 2); }
  ctx.globalAlpha = a; ctx.fillStyle = hero ? CSS.field : CSS.bg; if (sq) ctx.fillRect(x - r - 3, y - r - 3, 2 * r + 6, 2 * r + 6); else if (!hero) { ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgb(' + rgb.map(v => v | 0).join(',') + ')';
  if (sq && D.ho[i]) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.5; ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); }
  else if (sq) ctx.fillRect(x - r, y - r, 2 * r, 2 * r); else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = hero ? CSS.onfield : CSS.ink; ctx.lineWidth = 1.5; ctx.globalAlpha = a * (quiet ? .3 : 1);
  if (hero) { ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.stroke(); }
  if (!quiet && scene !== 'wall' && scene !== 'threads') {
    const ttxt = scene === 'flip' && !flipping ? 'you, group ' + ARM : scene === 'end' ? (FLIPPED ? 'you, now group ' : 'you, still group ') + ARM + ', 1 of 4,096' : 'you'; ctx.font = '700 13px ' + FONT;
    const flipX = x + r + 30 + ctx.measureText(ttxt).width > W - 8, sx = flipX ? -1 : 1, pad = hero ? r + 5 : r + 5, ax = x + sx * pad * .75, ay = y - pad * .75, lx = x + sx * (pad + 12), ly = y - pad - 12;
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lx, ly); ctx.stroke();
    const txt = scene === 'flip' && !flipping ? 'you, group ' + ARM : scene === 'end' ? (FLIPPED ? 'you, now group ' : 'you, still group ') + ARM + ', 1 of 4,096' : 'you'; ctx.font = '700 13px ' + FONT; const tw = ctx.measureText(txt).width;
    const bx = flipX ? lx - tw - 12 : lx, by = ly - 18; ctx.fillStyle = CSS.you; ctx.fillRect(bx, by, tw + 12, 22); ctx.strokeRect(bx + .5, by + .5, tw + 11, 21);
    ctx.fillStyle = CSS.onyou; ctx.textAlign = 'left'; ctx.fillText(txt, bx + 6, by + 15.5);
  }
  ctx.globalAlpha = 1;
}
const LINE = () => W >= 900 ? H * .72 : H * .86;
function measure() {
  const line = LINE(); let k = 0;
  for (let j = 0; j < steps.length; j++) { const c = steps[j].querySelector('.card') || steps[j]; if (c.getBoundingClientRect().top <= line) k = j; }
  const el = steps[k], sc = el.dataset.scene; let p = 0;
  if (SCRUB[sc]) { const r = el.getBoundingClientRect(), loc = Math.min(1, Math.max(0, ((line - r.top) / r.height - .18) / .7)), p0 = +el.dataset.p0 || 0, p1 = el.dataset.p1 ? +el.dataset.p1 : 1; p = p0 + (p1 - p0) * loc; }
  return { sc, p, k };
}
const bar = document.getElementById('rail');
let lastK = -1;
function frame(now) {
  const m = measure();
  if (m.sc !== scene) enter(m.sc, now);
  if (Math.abs(m.p - prog) > 1e-4) { prog = m.p; dirty = true; }
  if (m.k !== lastK) { lastK = m.k; steps.forEach((s, j) => s.classList.toggle('on', j === m.k)); steps[m.k].classList.add('seen'); }
  if (bar) bar.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - H)).toFixed(4) + ')';
  const bgT = scene === 'crowd' || scene === 'end' ? 1 : 0, dt = Math.min(64, now - (frame.last || now)); frame.last = now;
  if (bgA !== bgT) { bgA = RM.matches ? bgT : bgT > bgA ? Math.min(bgT, bgA + dt / 1100) : Math.max(bgT, bgA - dt / 1100); dirty = true; }
  const moving = update(now);
  if (PTR && (moving || dirty)) hover();
  const hT = HOV ? 1 : 0; if (HA !== hT) { HA = RM.matches ? hT : hT > HA ? Math.min(1, HA + dt / 110) : Math.max(0, HA - dt / 160); dirty = true; } if (!HOV && HA <= 0) HOVD = null;
  if (moving || dirty || now - enterAt < 1100) { draw(now); dirty = false; }
  requestAnimationFrame(frame);
}

/* ---------- hover and tap: every mark explains itself ---------- */
let PTR = null, HOV = null, HOVD = null, HA = 0;
const fmtN = v => v.toLocaleString('en-US');
const WHO = ['A WordPress.com visitor', 'A WooCommerce user', 'A Pocket Casts listener', 'A Day One writer'];
const armLine = a => a ? 'Group B, the progress bar group.' : 'Group A, the group with no progress bar.';
const armTag = a => '<span class="v"><i class="k ' + (a ? 'b' : 'a') + '"></i>Saw ' + (a ? 'B' : 'A') + '</span>';
const CHAIN_TXT = [...document.querySelectorAll('.chain li > span')].map(s => s.textContent.trim().replace(/\.$/, '').split(/\.\s+/).map(t => { const j = t.lastIndexOf(': '); return [t.slice(0, j), t.slice(j + 2)]; }));
const CHAIN_AT = new Map(); CHAINS.forEach((c, n) => c.forEach((i, k) => CHAIN_AT.set(i, [n, k])));
const outCls = t => /^no change/i.test(t) ? 'm' : /^fewer/i.test(t) ? 'r' : 'g', cap = t => t.charAt(0).toUpperCase() + t.slice(1);
/* the nearest visible dot within reach of the pointer; reach grows for tiny marks so a finger can find them */
function nearest(px, py, ok, reach = 9) { let best = -1, bd = 1e9;
  for (let i = 0; i < N; i++) { if (i === ME || D.a[i] < .3 || (ok && !ok(i))) continue; const dx = D.x[i] - px, dy = D.y[i] - py, d2 = dx * dx + dy * dy, lim = Math.max(reach, D.r[i] + 3); if (d2 < lim * lim && d2 < bd) { bd = d2; best = i; } }
  return best; }
const onMe = (px, py) => D.a[ME] > .3 && Math.hypot(D.x[ME] - px, D.y[ME] - py) < D.r[ME] + 9;
const meHit = html => ({ id: 'me', di: ME, html });
const inR = (px, py, x, y, w, h, pad = 0) => px >= x - pad && px <= x + w + pad && py >= y - pad && py <= y + h + pad;
const youHTML = () => '<b>You</b>' + armLine(MY_ARM) + '<small>Your coin flip is real. Everyone else here is simulated.</small>';
const pipeStage = (i, p) => { const s = (p - D.rank[i] / N * .6) / .36; return s <= 0 ? 0 : s >= 1 ? 2 : 1; };
const HIT = {
  crowd(st, px, py) { if (onMe(px, py)) return meHit('<b>You</b><span class="n">1 of 4,096</span>Your seat came from hashing a random ID in your browser.');
    const i = nearest(px, py, null, 6); if (i < 0) return null;
    return { id: 'd' + i, di: i, html: '<b>' + WHO[D.prod[i]].replace(/^An? /, 'A simulated ') + '</b>One of 4,096 on this page.<small>Not a real person.</small>' }; },
  end(st, px, py) { if (onMe(px, py)) return meHit('<b>You, back in the deck</b>' + armLine(MY_ARM) + '<small>Filed right where you started, 1 of 4,096.</small>'); return HIT.crowd(st, px, py); },
  flip(st, px, py) { return onMe(px, py) ? meHit('<b>You</b>' + armLine(MY_ARM) + '<small>Your browser drew a random ID and hashed it to pick this.</small>') : null; },
  field(st, px, py) { if (onMe(px, py)) return meHit(youHTML()); const i = nearest(px, py, null, 7); if (i < 0) return null; const p = D.prod[i];
    return { id: 'd' + i, di: i, html: '<b>' + WHO[p] + '</b>' + armTag(D.arm[i]) + '<small>Simulated. One of ' + fmtN(FC ? FC.cnt[p] : 0) + ' in the ' + PRODS[p] + ' cluster.</small>' }; },
  sdk(st, px, py) { return HIT.field(st, px, py); },
  pipe(st, px, py) { const g = pipeGeom(st), p = prog, pt = u => g.vert ? [g.c, g.a0 + u * g.len] : [g.a0 + u * g.len, g.c];
    if (onMe(px, py)) return meHit('<b>You</b>' + armLine(MY_ARM) + '<small>' + (p >= .94 ? 'In the one table, joined to what you did next.' : 'On your way down the pipe with everyone else.') + '</small>');
    const SN = [['Gets its flip', 'The SDK inside each app asks the platform which version this person sees.', 'We wrote the SDKs.'],
      ['Gets counted', 'Raw events become metrics with one shared meaning, like “started a blog”.', 'We wrote the metric definitions and the SQL ETL that computes them.'],
      ['Meets everyone', 'Joins who saw which version to what they did next, across millions of participants.', 'We built the Spark metric layer.']];
    const bw = g.vert ? g.band + 18 : 30, bh = g.vert ? 30 : g.band + 18;
    for (let k = 0; k < 3; k++) { const [x, y] = pt([.3, .5, .7][k]); if (inR(px, py, x - bw / 2, y - bh / 2, bw, bh, 8))
      return { id: 'st' + k, rect: [x - bw / 2 - 4, y - bh / 2 - 4, bw + 8, bh + 8], html: '<b>' + SN[k][0] + '</b>' + SN[k][1] + '<span class="v">' + SN[k][2] + '</span>' }; }
    /* the waiting queue, the moving middle and the table, each boxed by where its dots are right now */
    const bb = [[1e9, 1e9, -1e9, -1e9, 0], [1e9, 1e9, -1e9, -1e9, 0], [1e9, 1e9, -1e9, -1e9, 0]];
    for (let i = 0; i < N; i++) { if (i === ME) continue; const b = bb[pipeStage(i, p)]; b[4]++; if (D.a[i] < .3) continue; const x = D.x[i], y = D.y[i]; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
    const T3 = [n => '<b>Waiting</b><span class="n">' + fmtN(n) + '</span>people already flipped into A or B, not counted yet. Discs saw A, squares saw B.<small>Simulated</small>',
      n => '<b>In the pipe</b><span class="n">' + fmtN(n) + '</span>people being counted on their way to the table.<small>Simulated</small>',
      n => '<b>One table</b><span class="n">' + fmtN(n) + '</span>people joined so far: who saw which version, and what they did next.<small>Simulated</small>'];
    for (const k of [0, 2, 1]) { const b = bb[k], pad = g.cell + 3; if (b[4] && b[2] >= b[0] && inR(px, py, b[0], b[1], b[2] - b[0], b[3] - b[1], pad))
      return { id: 'pz' + k, sel: i => pipeStage(i, p) === k, rect: [b[0] - pad, b[1] - pad, b[2] - b[0] + 2 * pad, b[3] - b[1] + 2 * pad], html: T3[k](b[4]) }; }
    return null; },
  replays(st, px, py) { return HIT.card(st, px, py, 1); },
  scorecard(st, px, py) { return HIT.card(st, px, py, 3); },
  card(st, px, py, rows) { const g = cardGeom(st), r0 = ROWS[0];
    if (onMe(px, py)) return meHit('<b>You</b>' + armLine(MY_ARM) + '<small>Your dot is standing in for one replay here.</small>');
    const hy = g.hb + 28;
    for (let k = 0; k < rows; k++) { const y0 = hy + 12 + k * g.rh; if (!inR(px, py, st.x, y0, st.w, g.rh)) continue; const r = ROWS[k], win = r.lo > 0, loss = r.hi < 0, c = win ? 'g' : loss ? 'r' : 'm';
      return { id: 'row' + k, rect: [st.x - 6, y0, st.w + 12, g.rh], html: '<b>' + r.name + '</b><span class="ab"><span>A <i>' + pct(r.a) + '%</i></span><span>B <i>' + pct(r.b) + '%</i></span></span><span class="n ' + c + '">' + sgn(r.e) + '</span>B vs A. Likely range ' + sgn(r.lo) + ' to ' + sgn(r.hi) + '.<span class="v"><i class="k ' + (win ? 'win' : loss ? 'loss' : 'flat') + '"></i>' + (win ? 'Win' : loss ? 'Loss' : 'Can’t tell yet') + '</span><small>Simulated numbers</small>' }; }
    if (px < g.bx0 || px >= g.bx1 || py < g.hb - g.hh - 6 || py > g.hb + 6) return null;
    const cw = (g.bx1 - g.bx0) / RC, c = Math.floor((px - g.bx0) / cw), n = REPL.cnt[c], v0 = -25 + c / RC * 50, v1 = v0 + 50 / RC, vm = (v0 + v1) / 2, inside = vm >= r0.lo && vm <= r0.hi, hh = Math.max(6, n * g.hh / REPL.max + 4);
    return { id: 'col' + c, sel: i => REPL.col[i] === c, rect: [g.bx0 + c * cw - 1, g.hb - hh, cw + 2, hh + 2],
      html: '<b>Lift ' + sgn(v0) + ' to ' + sgn(v1) + '</b><span class="n">' + fmtN(n) + '</span>of 4,096 replays landed here' + (REPL.col[ME] === c ? ', yours among them' : '') + '.<span class="v ' + (inside ? 'bl' : 'm') + '">' + (inside ? 'Inside' : 'Outside') + ' the likely range, ' + sgn(r0.lo) + ' to ' + sgn(r0.hi) + '</span><small>Simulated replays of one test</small>' }; },
  wall(st, px, py) { const OUT = [['m', 'flat', 'No clear change'], ['g', 'win', 'Won'], ['r', 'loss', 'Lost']];
    if (onMe(px, py)) return meHit('<b>This page, 2026</b>The experiment you’re in right now. You’re in ' + armLine(MY_ARM).replace(/^G/, 'g') + '<small>No result: nothing here counts it.</small>');
    const i = nearest(px, py, null, 6); if (i < 0) return null; const o = OUT[D.out[i]];
    return { id: 'd' + i, di: i, html: '<b>' + PRODS[D.prod[i]] + ', ' + (2016 + D.year[i]) + '</b><span class="v"><i class="k ' + o[1] + '"></i>' + o[2] + '</span>One experiment a team ran.<small>Illustrative, not a real Automattic test.</small>' }; },
  threads(st, px, py) { if (onMe(px, py)) return HIT.wall(st, px, py);
    for (let n = 0; n < CHAINS.length; n++) { const e = CHAINS[n][2]; if (Math.hypot(D.x[e] - px, D.y[e] - 22 - py) < 14 && CHAIN_TXT[n]) { const set = new Set(CHAINS[n]);
      return { id: 'th' + n, sel: i => set.has(i), html: '<b>Thread ' + (n + 1) + '</b><ol class="th">' + CHAIN_TXT[n].map(([h, r]) => '<li>' + h + ': <span class="' + outCls(r) + '">' + r + '</span></li>').join('') + '</ol><small>Made-up example, not a real Automattic test.</small>' }; } }
    const i = nearest(px, py, j => CHAIN_AT.has(j), 12); if (i < 0) return null; const [n, k] = CHAIN_AT.get(i), t = CHAIN_TXT[n] && CHAIN_TXT[n][k]; if (!t) return null;
    return { id: 'd' + i, di: i, html: '<b>Thread ' + (n + 1) + ', try ' + (k + 1) + ' of 3</b>' + t[0] + '<span class="v ' + outCls(t[1]) + '">' + cap(t[1]) + '</span><small>Made-up example, not a real Automattic test.</small>' }; },
  yours(st, px, py) { if (onMe(px, py)) return meHit('<b>You</b>' + armLine(MY_ARM) + '<small>The coin flip on this page is real.</small>');
    const g = gridPos(st), cnt = [0, 0]; for (let i = 0; i < N; i++) cnt[D.arm[i]]++;
    for (let a = 0; a < 2; a++) { const x = g.ox - g.cell / 2 + a * 32 * g.cell, y = g.oy - g.cell / 2, w = 32 * g.cell, h = Math.ceil(cnt[a] / 32) * g.cell; if (!inR(px, py, x, y, w, h)) continue;
      return { id: 'half' + a, sel: i => D.arm[i] === a, rect: [x - 3, y - 3, w + 6, h + 6], html: '<b>Group ' + (a ? 'B' : 'A') + '</b><span class="n">' + fmtN(cnt[a]) + '</span>' + (a ? 'readers. They get a thin progress bar along the top of the page.' : 'readers. They see this page with no progress bar.') + (D.arm[ME] === a ? '<span class="v">You’re in this group.</span>' : '') + '<small>Simulated, apart from you</small>' }; }
    return null; }
};
const tip = document.getElementById('tip');
let tipOn = false, tipT = 0, tipHTML = '';
function hideTip() { cv.classList.remove('hov'); if (!tipOn) return; tipOn = false; tip.classList.remove('show'); clearTimeout(tipT); tipT = setTimeout(() => { if (!tipOn) { tip.hidden = true; tipHTML = ''; } }, 200); }
function hover() { const f = PTR && HIT[scene], h = f ? f(ST, PTR.x, PTR.y) : null; if ((h && h.id) !== (HOV && HOV.id)) dirty = true; HOV = h; if (h) HOVD = h;
  if (!h) { hideTip(); return; } cv.classList.add('hov');
  if (h.html !== tipHTML) tip.innerHTML = tipHTML = h.html;
  const fresh = !tipOn; if (fresh) { clearTimeout(tipT); tip.hidden = false; }
  const w = tip.offsetWidth, hh = tip.offsetHeight; let x = PTR.x + 16, y = PTR.y - hh - 12; if (x + w > W - 8) x = PTR.x - w - 16; if (y < 8) y = PTR.y + 18; x = Math.max(8, x); y = Math.max(8, Math.min(H - hh - 8, y));
  const tf = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
  if (fresh) { tip.style.transition = 'none'; tip.style.transform = tf; void tip.offsetWidth; tip.style.transition = ''; tip.classList.add('show'); tipOn = true; } else if (tip.style.transform !== tf) tip.style.transform = tf; }
/* the hovered mark gets a ring in its own shape (others dim in draw); boxes outline stations, rows, columns and halves */
function drawHover() { const H0 = HOVD; if (!H0 || HA <= 0) return; const fieldBg = scene === 'crowd' || scene === 'end';
  ctx.globalAlpha = HA; ctx.strokeStyle = fieldBg ? CSS.onfield : CSS.ink; ctx.lineWidth = 1.5;
  if (H0.rect) { const [x, y, w, h] = H0.rect; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + .5, y + .5, w, h, 3) : ctx.rect(x + .5, y + .5, w, h); ctx.stroke(); }
  if (H0.di != null) { const i = H0.di, x = D.x[i], y = D.y[i];
    if (i === ME) { const r = D.r[i] + 9; if (fieldBg || !D.sh[i] && scene === 'flip') { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); } else ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); }
    else { const r = Math.max(2, D.r[i]) + 3.5; if (D.sh[i] || D.r[i] < 1.4) ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); } } }
  ctx.globalAlpha = 1; }
const ptrAt = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; PTR = ptrAt(e); hover(); });
cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; PTR = null; hover(); });
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; PTR = ptrAt(e); hover(); });
cv.addEventListener('pointercancel', () => { if (PTR) { PTR = null; hover(); } });
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target !== cv && PTR) { PTR = null; hover(); } });

/* ---------- interactions ---------- */
document.querySelectorAll('[data-flip]').forEach(b => b.addEventListener('click', () => {
  MY_ARM = MY_ARM ? 0 : 1; FLIPPED = true; D.arm[ME] = MY_ARM; try { localStorage.setItem('coinflip-arm', MY_ARM ? 'b' : 'a'); } catch (e) {}
  armText(); enter(scene, performance.now()); b.setAttribute('aria-pressed', 'true');
}));
document.querySelectorAll('[data-prod]').forEach(b => b.addEventListener('click', () => {
  S.prod = +b.dataset.prod; { const c = [0, 0, 0]; let n = 0; for (let i = 0; i < N; i++) if (D.out[i] < 3 && (S.prod < 0 || D.prod[i] === S.prod)) { c[D.out[i]]++; n++; }
    setText('[data-win]', pct(c[1] / n) + '%'); setText('[data-flat]', pct(c[0] / n) + '%'); setText('[data-loss]', pct(c[2] / n) + '%'); } document.querySelectorAll('[data-prod]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  if (scene === 'wall') enter('wall', performance.now());
}));
document.querySelectorAll('.term').forEach(t => t.addEventListener('click', () => { const open = t.getAttribute('aria-expanded') === 'true';
  document.querySelectorAll('.term').forEach(o => o.setAttribute('aria-expanded', 'false')); t.setAttribute('aria-expanded', open ? 'false' : 'true'); }));
document.addEventListener('click', e => { if (!e.target.closest('.term')) document.querySelectorAll('.term').forEach(o => o.setAttribute('aria-expanded', 'false')); });
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.term').forEach(o => { o.setAttribute('aria-expanded', 'false'); o.blur(); }); });

/* ---------- boot ---------- */
readPalette(); resize();
const refresh = () => { readPalette(); if (scene) { setTargets(scene, prog); snap(); } dirty = true; };
document.addEventListener('themechange', refresh); /* the header toggle or the system: see theme-head.tpl.html */
addEventListener('resize', resize);
if (document.fonts) document.fonts.ready.then(() => { FONT = getComputedStyle(probe.querySelector('.p-sans')).fontFamily; FONT_MONO = getComputedStyle(probe.querySelector('.p-mono')).fontFamily; dirty = true; });
const m0 = measure(); prog = m0.p; scene = m0.sc; setTargets(scene, prog); snap(); document.body.dataset.scene = scene; bgA = scene === 'crowd' || scene === 'end' ? 1 : 0;
requestAnimationFrame(frame);
}
