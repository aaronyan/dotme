/* =====================================================================
   scenes-a.js  (Builder A)  hero, all, tabs, jump (+ quote), rocks (+ quote)
   Shared for Builder B: youR(g), rnd(), PULL (the six tasks and their tug, reusable in
   "here" with a strength 0..1; PULL.key forces one task), crowdXY(st, j) / crowdYou(st) /
   crowdR(st) (the find crowd as rocks hands it over), framesGeo, perim, land, hopXY, hopTrail.
   Pool ids: 0..143 the day's slots (hero ring, the tabs ring, frame outlines; 0..99 the genre
   clusters), 144..243 the mind-wandering strip, 200..399 the crowd (rocks' quote step only),
   0..199 + 400..709 the rocks.
   ===================================================================== */
const N_DAY = 144, A_TAU = Math.PI * 2, A_GA = 2.399963;
const youR = g => cl(g.R * .05, 6, 10);
/* a seeded random, so every visit behaves the same way */
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const hash1 = i => { let h = Math.imul((i + 1) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const isPhone = () => W < 600;
const touchy = () => matchMedia('(hover: none)').matches;
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function hitYou(x, y, html) { return YOU.a > .3 && Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 12 ? { id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>' + html } : null; }
function say(id, t) { const o = document.getElementById(id); if (o) o.textContent = t; }
function pill(x, y, w, h, fill, edge) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fillStyle = C[fill] || fill; ctx.fill(); if (edge) { ctx.strokeStyle = C[edge] || edge; ctx.lineWidth = 1.5; ctx.stroke(); } }
/* the yellow dot when a scene drives it by hand */
function youDot(x, y, r, a = 1) { if (a <= .01 || r <= .2) return; const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a; dot(x, y, r, 'you'); ctx.strokeStyle = C.onyou; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = ga; }


/* ---------- 0. hero: a slow drum of 144 dots on the field, you in the hole ---------- */
registerScene('hero', { field: true, live: true, polar: true, td: 1100, dur: 1700,
  layout(st, p, t, el) { const g = ringGeo(st, st.wide ? 26 : 18), r = ringDotR(g.R, N_DAY) * 1.08, rot = RM.matches ? 0 : el / 1000 * (A_TAU / 120);
    for (let i = 0; i < N_DAY; i++) { const wob = RM.matches ? 0 : Math.sin(el / 900 + i * .45) * g.R * .008 * cl(g.R / 320, .3, 1), [x, y] = ringXY(g, i, N_DAY, rot, g.R + wob); put(i, x, y, r, 'bit'); }
    you(g.cx, g.cy + (RM.matches ? 0 : Math.sin(el / 1100) * 3), youR(g) * 1.2); },
  draw(st, a, t, p, el) { const e = a * seg(el, 1100, 500); if (e <= 0) return; const x = YOU.x + YOU.r + 6, y = YOU.y;
    ctx.globalAlpha = e; line(x, y + .5, x + 22, y + .5, 'onfield', 1.5); txt('you', x + 28, y + 5, { s: 14, w: 600, mono: 1, c: 'onfield', halo: false }); ctx.globalAlpha = 1; },
  hit(st, x, y) { const h = hitYou(x, y, 'More exactly, your attention.'); if (h) return h;
    const i = nearDot(x, y, d => d.i < N_DAY); return i >= 0 ? { id: 'h' + i, dot: i, keep: j => j < N_DAY, html: '<b>144 dots</b>What they count comes later.' } : null; }
});


/* ---------- 1. all: genre chips drift in like a gas and settle; they never fuse ---------- */
const N_GEN = 100;
const GEN = (() => { const G = DATA.genres || [], tot = G.reduce((s, g) => s + g.sources, 0) || 1, raw = G.map(g => N_GEN * g.sources / tot), n = raw.map(Math.floor);
  const left = N_GEN - n.reduce((s, v) => s + v, 0), ord = raw.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); for (let j = 0; j < left; j++) n[ord[j][1]]++;
  let s = 0; return G.map((g, i) => { const o = Object.assign({}, g, { n: n[i], s0: s }); s += n[i]; return o; }); })();
const NG = GEN.length, GEN_OF = []; GEN.forEach((g, j) => { for (let m = 0; m < g.n; m++) GEN_OF.push(j); });
const genSrc = j => { const g = GEN[j], names = g.sourceNames || []; return (g.sources >= 4 ? 'All four sites I checked call it this: ' : g.sources === 1 ? 'One of the four sites calls it this: ' : 'Two of the four sites call it this: ') + andList(names) + '.'; };
const ALL = { chips: [] };
const chipLabeled = j => !isPhone() || j < 6;
let CG_KEY = '', CG = [];
function chipGeo(st, j) { const key = st.w + ':' + st.wide + ':' + W + ':' + SANS; if (key !== CG_KEY) { CG_KEY = key; CG = GEN.map((g, k) => chipGeo0(st, k)); } return CG[j]; }
function chipGeo0(st, j) { const sp = st.wide ? 8.5 : 6.6, c = sp / 1.77, rc = c * Math.sqrt(GEN[j].n) + sp * .3, fs = st.wide ? 14 : 13, lab = chipLabeled(j), pw = lab ? tw(GEN[j].label, FONT(fs, 600)) + 22 : 0, ph = st.wide ? 28 : 26;
  return { sp, c, rc, fs, lab, pw, ph, R: Math.max(rc + (lab ? ph * .45 : 4), pw / 2 + 4) }; }
/* homes: a loose, staggered grid with one cell left for you; the order mixes big and small clusters */
const G_ORDER = [0, 7, 3, 9, 1, 5, 10, 2, 8, 4, 6];
function allCells(st) { const cols = st.w < 520 ? 3 : 4, rows = Math.ceil((NG + 1) / cols); return { cols, rows, cw: st.w / cols, chh: st.h / rows }; }
function allHome(st, slot) { const G = allCells(st), c = slot % G.cols, r = Math.floor(slot / G.cols), jx = (hash1(slot * 13) - .5) * G.cw * .18, jy = (hash1(slot * 17 + 3) - .5) * G.chh * .14;
  return [st.x + (c + .5) * G.cw + jx, st.y + (r + .42) * G.chh + (c % 2 ? G.chh * .1 : -G.chh * .04) + jy]; }
const youSlot = () => NG;
function chipRect(st, j) { const c = ALL.chips[j], q = chipGeo(st, j); return c ? { x: c.x - Math.max(q.rc, q.pw / 2) - 4, y: c.y - q.rc - 4, w: 2 * Math.max(q.rc, q.pw / 2) + 8, h: q.rc * 2 + (q.lab ? q.ph : 0) + 6 } : null; }
function chipAt(st, x, y) { for (let j = 0; j < NG; j++) { const R = chipRect(st, j); if (R && x > R.x && x < R.x + R.w && y > R.y && y < R.y + R.h) return j; } return -1; }
registerScene('all', { field: true, live: true, td: 1000, dur: 1200,
  enter() { const g = ringGeo(ST, ST.wide ? 26 : 18); ALL.chips = GEN.map((G, j) => { const an = ringA(G.s0 + G.n / 2, N_GEN), sp = RM.matches ? 0 : 160 + 120 * hash1(j);
      return { x: g.cx + Math.cos(an) * g.R * .8, y: g.cy + Math.sin(an) * g.R * .8, vx: Math.cos(an + 1.3) * sp, vy: Math.sin(an + 1.3) * sp, s: { x: 1, v: 0 } }; }); },
  tick(st, dt, el) { const rm = RM.matches, n = NG, G = GEN.map((g, j) => chipGeo(st, j)), amp = rm ? 0 : lerp(.05, .012, seg(el, 800, 4000));
    if (rm) { ALL.chips.forEach((c, j) => { [c.x, c.y] = allHome(st, G_ORDER.indexOf(j)); }); }
    else for (let s = dt; s > 0; s -= 16) { const h = Math.min(16, s) / 1000;
      for (let j = 0; j < n; j++) { const c = ALL.chips[j], q = G[j], [hx0, hy0] = allHome(st, G_ORDER.indexOf(j)), hx = hx0 + Math.sin(el / 1900 + j * 1.7) * st.w * amp, hy = hy0 + Math.cos(el / 2300 + j * 2.3) * st.h * amp;
        let ax = 6 * (hx - c.x) - 2.6 * c.vx, ay = 6 * (hy - c.y) - 2.6 * c.vy;
        for (let k = 0; k < n; k++) { if (k === j) continue; const o = ALL.chips[k], dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy) || 1, mn = q.R + G[k].R; if (d < mn) { const f = (mn - d) * 60 / d; ax += dx * f; ay += dy * f; } }
        const hw = Math.max(q.rc, q.pw / 2) + 3, bl = st.x + hw, br = st.x + st.w - hw, bt = st.y + q.rc + 2, bb = st.y + st.h - (q.lab ? q.rc + q.ph + 2 : q.rc + 4);
        if (c.x < bl) ax += (bl - c.x) * 60; if (c.x > br) ax -= (c.x - br) * 60; if (c.y < bt) ay += (bt - c.y) * 60; if (c.y > bb) ay -= (c.y - bb) * 60;
        c.vx += ax * h; c.vy += ay * h; } for (const c of ALL.chips) { c.x += c.vx * h; c.y += c.vy * h; } }
    for (const c of ALL.chips) spring(c.s, 1, 220, 9); },
  layout(st, p, t, el) { for (let m = 0; m < N_GEN; m++) { const j = GEN_OF[m], k = m - GEN[j].s0, ch = ALL.chips[j], q = chipGeo(st, j), rho = q.c * Math.sqrt(k + .5) * (ch ? ch.s.x : 1), th = k * A_GA + j;
      put(m, ch.x + Math.cos(th) * rho, ch.y + Math.sin(th) * rho, q.sp * .36, GEN[j].sources >= 4 ? 'onfield' : 'bit', { h: GEN[j].sources <= 1 ? 1 : 0 }); }
    const [ux, uy] = allHome(st, youSlot()); you(ux + (RM.matches ? 0 : Math.sin(el / 1300) * 3), uy + (RM.matches ? 0 : Math.cos(el / 1700) * 3), st.wide ? 8 : 7); },
  draw(st, a) { /* Geist pills hanging under each cluster (phones label six; the rest answer by tooltip) */
    for (let j = 0; j < NG; j++) { const q = chipGeo(st, j); if (!q.lab) continue; const ch = ALL.chips[j], sc = ch.s.x, y = ch.y + q.rc + q.ph * .5 - 6;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(ch.x, y); ctx.scale(sc, sc); pill(0, 0, q.pw, q.ph, 'onfield', null); txt(GEN[j].label, 0, q.fs * .36, { s: q.fs, w: 600, al: 'center', c: 'field', halo: false }); ctx.restore(); } },
  hit(st, x, y) { const h = hitYou(x, y, 'That\'s you. More exactly, your attention.'); if (h) return h;
    const j = chipAt(st, x, y); if (j < 0) return null; const c = ALL.chips[j], q = chipGeo(st, j);
    return { id: 'c' + j, at: [c.x, c.y, q.rc], keep: i => i < N_GEN && GEN_OF[i] === j, below: y < st.y + 90, html: '<b>' + GEN[j].label + '</b>' + genSrc(j) }; },
  tap(st, x, y) { const j = chipAt(st, x, y); if (j < 0) return; const c = ALL.chips[j]; c.s.v += 9; if (!RM.matches) { const an = rnd() * A_TAU; c.vx += Math.cos(an) * 260; c.vy += Math.sin(an) * 260; } kick(); }
});

/* ---------- the six tasks: shared with B's "here" (a single dot tugged between them) ---------- */
const PULL = {
  names: DATA.tasks || [],
  act: 0, since: 0, until: 0, best: 0, vx: 0, vy: 0, trail: [], forced: -1, s: 1, key: -1,
  geo(st) { const rx = st.w / 2 - (st.narrow ? 46 : st.wide ? 96 : 64), ry = st.h / 2 - 30, m = ringGeo(st, st.wide ? 46 : 34), R = Math.min(m.R, ry / 1.3, rx / 1.32), g = { cx: m.cx, cy: m.cy, R };
    g.rx = Math.min(rx, R * (st.wide ? 1.85 : 1.4)); g.ry = Math.min(ry, R * 1.32); return g; },
  pos(g, i, el) { const an = (i + .5) / 6 * A_TAU - Math.PI / 2 + (RM.matches ? 0 : el * .00011 + .12 * Math.sin(el / 1700 + i * 2)); return [g.cx + Math.cos(an) * g.rx, g.cy + Math.sin(an) * g.ry]; },
  reset(el) { this.since = el; this.until = el + 700; this.best = 0; this.trail = []; this.vx = this.vy = 0; },
  /* strength 0..1: 1 tugs fully, 0 lets you settle in the middle */
  tick(st, dt, el, strength = 1) { const g = this.geo(st); this.s = strength; let f = -1;
    if (PTR) for (let i = 0; i < 6; i++) { const [x, y] = this.pos(g, i, el); if (Math.hypot(PTR.x - x, PTR.y - y) < 60) f = i; }
    if (this.key >= 0) f = this.key; /* a task button held or focused wins the pull */
    const sw = j => { this.best = Math.max(this.best, el - this.since); this.act = j; this.since = el; };
    if (f >= 0) { if (f !== this.act) sw(f); this.until = el + 500; }
    else if (el > this.until) { sw((this.act + 1 + Math.floor(rnd() * 5)) % 6); this.until = el + 420 + rnd() * 680; }
    this.forced = f; YOU.free = true; YOU.a = RM.matches ? 1 : Math.min(1, YOU.a + dt / 300); YOU.r = youR(g);
    if (RM.matches) { const [kx, ky] = f >= 0 ? this.pos(g, f, el) : [g.cx, g.cy]; YOU.x = lerp(g.cx, kx, .6); YOU.y = lerp(g.cy, ky, .6); YOU.a = 1; return; }
    const [dx, dy] = this.pos(g, this.act, el), k = (f >= 0 ? .8 : .68) * strength, tx = g.cx + (dx - g.cx) * k, ty = g.cy + (dy - g.cy) * k;
    for (let s = dt; s > 0; s -= 16) { const h = Math.min(16, s) / 1000, ax = 70 * (tx - YOU.x) - 5.4 * this.vx, ay = 70 * (ty - YOU.y) - 5.4 * this.vy; this.vx += ax * h; this.vy += ay * h; YOU.x += this.vx * h; YOU.y += this.vy * h; }
    this.trail.push([YOU.x, YOU.y]); if (this.trail.length > 28) this.trail.shift(); },
  longest(el) { if (el > 1e8) return this.lastL || 0; return (this.lastL = Math.max(this.best, el - this.since) / 1000); },
  draw(st, a, el) { const g = this.geo(st), s = this.s; ctx.globalAlpha = a;
    this.trail.forEach(([x, y], i) => { const k = i / this.trail.length; dot(x, y, YOU.r * (.15 + .55 * k), 'you'); });
    for (let i = 0; i < 6; i++) { const [x, y] = this.pos(g, i, el), on = i === this.act && !RM.matches && s > .05;
      if (on) { const mx = (x + YOU.x) / 2, my = (y + YOU.y) / 2 + 14; ctx.globalAlpha = a * .55 * s; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, YOU.x, YOU.y); ctx.stroke(); ctx.globalAlpha = a; }
      const q = a * (.45 + .55 * s); ctx.globalAlpha = q; dot(x, y, on ? 8 : 6, on ? 'ink' : 'muted');
      if (on) { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 12 + 2 * Math.sin(el / 120), 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1; const Lb = this.labels(st, g, el)[i], lx = Lb.x, ly = Lb.y;
      txt(this.names[i], lx, ly, { s: 13, w: on ? 700 : 600, al: 'center', a: q, c: on ? 'ink' : 'muted' }); }
    ctx.globalAlpha = 1; },
  /* labels outside the ellipse, pushed apart when two on one side would touch (long names, short stages), kept inside the stage */
  labels(st, g, el) { const L = []; for (let i = 0; i < 6; i++) { const [x, y] = this.pos(g, i, el), w = tw(this.names[i] || '', FONT(13, 700)); const A = this.avoid; let ly = y < g.cy - 4 ? y - 16 : y + 25; const lx = cl(x, st.x + w / 2 + 2, st.x + st.w - w / 2 - 2);
      /* a label that would sit on the readout goes above its dot instead */
      if (A && ly > A.y0 && ly - 13 < A.y1 && lx + w / 2 > A.x0 && lx - w / 2 < A.x1) ly = y < (A.y0 + A.y1) / 2 ? Math.min(y - 16, A.y0 - 2) : Math.max(y + 25, A.y1 + 15); L.push({ w, x: lx, y: ly }); }
    /* the ring turns slowly, so any two neighbours can meet: separate every overlapping pair, sideways first, then vertically */
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const A = L[i], B = L[j]; if (Math.abs(A.y - B.y) >= 15) continue;
      const [lo, hi] = A.x <= B.x ? [A, B] : [B, A], need = (lo.w + hi.w) / 2 + 8 - (hi.x - lo.x); if (need <= 0) continue;
      const nlo = Math.max(st.x + lo.w / 2 + 2, lo.x - need / 2), nhi = Math.min(st.x + st.w - hi.w / 2 - 2, hi.x + need / 2);
      if ((lo.w + hi.w) / 2 + 8 <= nhi - nlo) { lo.x = nlo; hi.x = nhi; } else { const m = B.y >= g.cy ? 1 : -1; B.y += m * 15; } }
    return L; },
  hit(st, x, y, el) { const g = this.geo(st); for (let i = 0; i < 6; i++) { const [px, py] = this.pos(g, i, el); if (Math.hypot(px - x, py - y) < 18) return { id: 'd' + i, at: [px, py, 8], keep: () => false, html: '<b>' + this.names[i] + '</b>One of the six things pulling at Evelyn at once. ' + (touchy() ? 'Tap near it' : 'Get close') + ' and it tugs harder.' }; } return null; }
};


/* ---------- 3. tabs: v1's pull. Six tasks tug you around on springs; the readout keeps your longest stay ---------- */
const SCR = () => (DATA.attention && DATA.attention.screen) || [];
registerScene('tabs', { live: true, polar: true, td: 1000, dur: 1400,
  enter() { PULL.reset(0); },
  leave() { PULL.avoid = null; if (PULL.key >= 0) { PULL.key = -1; tabsSay(); } },
  tick(st, dt, el) { const g = PULL.geo(st), y = g.cy + g.R * .3; PULL.avoid = RM.matches ? null : { x0: g.cx - 76, x1: g.cx + 76, y0: y - 14, y1: y + 32 }; PULL.tick(st, dt, el, seg(el, 500, 500)); },
  layout(st) { const g = PULL.geo(st), r = ringDotR(g.R, N_DAY), Q = quiet(); for (let i = 0; i < N_DAY; i++) { const [x, y] = ringXY(g, i, N_DAY); put(i, x, y, r, Q.c, { a: Q.a }); } },
  draw(st, a, t, p, el) { PULL.draw(st, a * seg(el, 300, 500), el); },
  /* the readout sits inside the ring on a halo, so the tug lines never cut it; the 47 s average only where it fits */
  over(st, a, t, p, el) { if (RM.matches) return; const g = PULL.geo(st), e = a * (el > 1e8 ? 1 : seg(el, 700, 500)); if (e <= 0) return; const y = g.cy + g.R * .3;
    txt('Longest on one thing', g.cx, y, { s: 13, w: 500, al: 'center', c: 'muted', a: e });
    txt(PULL.longest(el).toFixed(1) + 's', g.cx, y + 26, { s: 22, w: 600, mono: 1, al: 'center', a: e });
    const avg = (SCR()[2] || [0, 47])[1], lab = 'average on a screen: ' + avg + ' s', lw = tw(lab, FONT(13, 500)), yy = y + 45, room = 2 * Math.sqrt(Math.max(0, g.R * g.R - (yy - g.cy + 4) ** 2)) - 16;
    if (lw <= room && fits(g.cx - lw / 2, yy - 12, lw, 16)) txt(lab, g.cx, yy, { s: 13, w: 500, al: 'center', c: 'muted', a: e }); },
  hit(st, x, y) { const d = PULL.hit(st, x, y, EL); if (d) return d; const h = hitYou(x, y, 'Getting pulled around.'); if (h) return h;
    const g = PULL.geo(st); if (Math.abs(y - (g.cy + g.R * .3 + 14)) < 34 && Math.abs(x - g.cx) < 90) return { id: 'ro', keep: () => false, html: '<b>Longest on one thing</b>How long you stayed on one task before another one won. The average time on one screen before switching is about 47 s.<span class="m">' + (DATA.attention.screenSource || '') + '.</span>' };
    return null; }
});
function tabsSay() { say('tabs-out', 'Longest on one thing: ' + PULL.longest(EL).toFixed(1) + ' s.'); }
/* the six task buttons: pressing or focusing one makes that task win the pull; letting go reports your longest stay */
document.querySelectorAll('#tabs-tasks button[data-task]').forEach(b => { const i = +b.dataset.task;
  b.setAttribute('aria-pressed', 'false');
  const on = () => { PULL.key = i; document.querySelectorAll('#tabs-tasks button[data-task]').forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false')); say('tabs-out', (PULL.names[i] || 'One task') + ' wins the pull.'); kick(); };
  const off = () => { if (PULL.key !== i) return; PULL.key = -1; b.setAttribute('aria-pressed', 'false'); tabsSay(); kick(); };
  b.addEventListener('focus', on); b.addEventListener('pointerdown', on); b.addEventListener('click', on); b.addEventListener('blur', off);
  b.addEventListener('keydown', e => { if (e.key === 'Escape') off(); }); });

const FR = DATA.frames || [];
const STRIP_N = 100, STRIP0 = 144;
const WANDER = () => (DATA.attention && DATA.attention.wanderPct) || 46.9;
const stripBand = () => isPhone() ? 40 : 34;
function stripGeo(st) { const ph = isPhone(), rows = ph ? 2 : 1, per = STRIP_N / rows, w = Math.min(st.w - 4, ph ? 999 : 900), dx = w / per, r = cl(dx * .32, 2.2, 3.2), x0 = st.x + (st.w - w) / 2 + dx / 2, yb = st.y + st.h - r - 2;
  return { rows, per, dx, r, x0, y0: yb - (rows - 1) * (r * 2 + 4), rowH: r * 2 + 4, top: yb - (rows - 1) * (r * 2 + 4) - r - 20 }; }
function stripXY(G, k) { const row = Math.floor(k / G.per), c = k % G.per; return [G.x0 + c * G.dx, G.y0 + row * G.rowH]; }
/* the four frames, 2 by 2, named: the rest state on every screen (phones too, smaller) */
let FG_KEY = '', FG = null;
/* memoised per stage size: restXY asks for it once per dot */
function framesGeo(st) { const key = st.x + ',' + st.y + ',' + st.w + ',' + st.h + ',' + W + ',' + SANS; if (key !== FG_KEY) { FG_KEY = key; FG = framesGeo0(st); } return FG; }
function framesGeo0(st) { const ph = isPhone(), gap = st.wide ? 44 : ph ? 18 : 22, edge = st.wide ? 0 : ph ? 4 : 12, avail = st.h - stripBand() - 12, fs = st.wide ? 24 : ph ? 16 : 20, lab = fs + 30, chMax = (avail - 6 - gap - 2 * lab) / 2,
    fh = Math.max(30, Math.min(chMax, (st.w - gap - 2 * edge) / 2 / 2.39, st.wide ? 210 : 999)), cw = fh * 2.39, x0 = st.x + (st.w - 2 * cw - gap) / 2, used = 2 * fh + 2 * lab + gap, y0 = st.y + 6 + Math.max(0, (avail - 6 - used) / 2);
  if (ph) { /* phones pack each row by its own widths, so the frames come out about 15% bigger */
    const rw = [0, 1].map(r => FR.slice(r * 2, r * 2 + 2).reduce((s, R) => s + R.r, 0)), fp = Math.max(30, Math.min(chMax, (st.w - gap - 2 * edge) / Math.max(...rw))), usedP = 2 * fp + 2 * lab + gap + 8, yP = st.y + 6 + Math.max(0, (avail - 6 - usedP) / 2);
    /* each frame gets a cell at least as wide as its name, so short stages never run two names together */
    const cellW = FR.map(R => Math.max(fp * R.r, tw(R.short, FONT(fs, 700)) + 10));
    return FR.map((R, k) => { const row = k >> 1, col = k % 2, c0 = cellW[row * 2], c1 = cellW[row * 2 + 1], rowW = c0 + c1 + gap, left = st.x + (st.w - rowW) / 2, cx = col ? left + c0 + gap + c1 / 2 : left + c0 / 2, w = fp * R.r, x = cx - w / 2, y = yP + row * (fp + lab + gap + 8);
      return Object.assign({ k, x, y, w, h: fp, cx, cy: y + fp / 2, fs, ry: 22 }, R); }); }
  return FR.map((R, k) => { const col = k % 2, row = k >> 1, w = fh * R.r, cx = x0 + col * (cw + gap) + cw / 2, y = y0 + row * (fh + lab + gap); return Object.assign({ k, x: cx - w / 2, y, w, h: fh, cx, cy: y + fh / 2, fs, ry: 24 }, R); }); }
const FRAME_N = (() => { const per = FR.map(R => 2 * (R.r + 1)), tot = per.reduce((s, v) => s + v, 0) || 1, n = per.map(v => Math.round(N_DAY * v / tot)); if (n.length) n[n.length - 1] += N_DAY - n.reduce((s, v) => s + v, 0); return n; })();
const land = f => [f.cx + f.w * .32, f.cy + f.h * .2];
const frameOf = i => { let s = 0; for (let k = 0; k < 4; k++) { if (i < s + FRAME_N[k]) return [k, i - s]; s += FRAME_N[k]; } return [3, 0]; };
function perim(f, u) { const P = 2 * (f.w + f.h); let d = (u - Math.floor(u)) * P; if (d < f.w) return [f.x + d, f.y]; d -= f.w; if (d < f.h) return [f.x + f.w, f.y + d]; d -= f.h; if (d < f.w) return [f.x + f.w - d, f.y + f.h]; d -= f.w; return [f.x, f.y + f.h - d]; }
/* small original icons in the dot style: dotted outlines of everyday things, no stills or likenesses */
function frameIcon(f, a) { const s = f.h * .42, cx = f.cx, cy = f.cy, gap = Math.max(3.6, s * .11); ctx.save(); ctx.globalAlpha = a * .9; ctx.strokeStyle = C.p2; ctx.fillStyle = C.p2; ctx.lineWidth = Math.max(2, s * .06); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([.01, gap]);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.stroke(); };
  if (f.icon === 'rewind') { for (const ox of [-s * .5, 0]) { ctx.beginPath(); ctx.moveTo(cx + ox, cy); ctx.lineTo(cx + ox + s * .5, cy - s * .36); ctx.lineTo(cx + ox + s * .5, cy + s * .36); ctx.closePath(); ctx.stroke(); } }
  else if (f.icon === 'washer') { rr(cx - s * .52, cy - s * .55, s * 1.04, s * 1.1, s * .12); ctx.beginPath(); ctx.arc(cx, cy + s * .1, s * .3, 0, 7); ctx.stroke(); ctx.setLineDash([]); dot(cx - s * .32, cy - s * .38, s * .06, 'p2'); dot(cx - s * .16, cy - s * .38, s * .06, 'p2'); }
  else if (f.icon === 'hotdog') { rr(cx - s * 1.05, cy - s * .12, s * 2.1, s * .24, s * .12); rr(cx - s * .9, cy - s * .3, s * 1.8, s * .6, s * .3); ctx.setLineDash([]); ctx.lineWidth = Math.max(1.5, s * .04); ctx.beginPath();
    for (let k = 0; k <= 8; k++) { const x = cx - s * .7 + k * s * .175, y = cy + (k % 2 ? -1 : 1) * s * .06; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
  else { const w = s * 2.3, h = s * .9; rr(cx - w / 2, cy - h / 2, w, h, s * .06); ctx.setLineDash([]); for (let k = 0; k < 9; k++) { const x = cx - w / 2 + w * (k + .5) / 9; dot(x, cy - h / 2 + s * .12, s * .045, 'p2'); dot(x, cy + h / 2 - s * .12, s * .045, 'p2'); }
    ctx.setLineDash([.01, gap]); for (const k of [-1, 0, 1]) rr(cx + k * w * .3 - w * .13, cy - h * .25, w * .26, h * .5, 2); }
  ctx.restore(); }
/* a hop arcs to the side of its path (upward for sideways hops) */
const hopXY = (A, B, e) => { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, hh = Math.min(70, d * .28) * Math.sin(Math.PI * e), s = dx < 0 ? -1 : 1;
  return [lerp(A[0], B[0], e) + s * dy / d * hh, lerp(A[1], B[1], e) - s * dx / d * hh]; };
function hopTrail(A, B, upto, r) { const d = Math.hypot(B[0] - A[0], B[1] - A[1]) * 1.3, n = Math.max(2, Math.floor(d / 11)); for (let j = 1; j < n; j++) { const e = j / n; if (e > upto) break; const [x, y] = hopXY(A, B, e); dot(x, y, r, 'you'); } }
/* ---------- 4. jump: four still frames, named; the dot hops between them; the strip of 100 moments ---------- */
const JUMP = { cur: 1, from: -1, fromXY: null, t0: 0, n: 0, user: -1e9, hist: [],
  go(k, el, user) { if (k === this.cur && this.n) return; this.hist.push([this.fromXY || [YOU.x, YOU.y], this.cur]); if (this.hist.length > 3) this.hist.shift();
    this.fromXY = [YOU.x, YOU.y]; this.from = this.cur; this.cur = k; this.t0 = el; this.n++; if (user) { this.user = el; announceJump(k); } kick(); } };
function announceJump(k) { const f = FR[k]; if (f) say('jump-out', 'Jumps: ' + JUMP.n + '. Now in the ' + f.label + ' frame: ' + f.name.toLowerCase() + '.'); }
function restXY(st, i) { const Fs = framesGeo(st), [k, j] = frameOf(i), f = Fs[k]; return perim(f, j / FRAME_N[k]); }
const restYou = st => land(framesGeo(st)[JUMP.cur]);
function frameAt(st, x, y) { for (const f of framesGeo(st)) if (x > f.x - 10 && x < f.x + f.w + 10 && y > f.y - 10 && y < f.y + f.h + f.fs + 30) return f; return null; }
registerScene('jump', { live: true, td: 1000, dur: 1500,
  enter() { JUMP.from = -1; JUMP.fromXY = [YOU.x || ST.x + ST.w / 2, YOU.y || ST.y + ST.h / 2]; JUMP.t0 = 0; JUMP.n = 0; JUMP.hist = []; JUMP.user = -1e9; },
  tick(st, dt, el, p, sub) { const rm = RM.matches; YOU.free = true; YOU.a = rm ? 1 : Math.min(1, YOU.a + dt / 300); YOU.r = st.wide ? 8 : 7;
    /* left alone for a few seconds, the dot wanders off by itself */
    if (!rm && sub < 1 && el > 1500 && el - Math.max(JUMP.t0, JUMP.user) > 3000) JUMP.go((JUMP.cur + 1 + Math.floor(rnd() * 3)) % 4, el, false);
    const e = rm ? 1 : ease(cl((el - JUMP.t0) / 650)), A = JUMP.fromXY || restYou(st), B = restYou(st), [x, y] = hopXY(A, B, e); YOU.x = x; YOU.y = y; },
  layout(st) { const G = stripGeo(st), Fs = framesGeo(st);
    for (let i = 0; i < N_DAY; i++) { const [x, y] = restXY(st, i), [k] = frameOf(i), f = Fs[k]; put(i, x, y, cl(2 * (f.w + f.h) / FRAME_N[k] * .3, 1.7, 3.6), 'p2'); }
    /* the strip: 100 moments, the share where minds were elsewhere hollow */
    const nH = Math.round(WANDER()); for (let k = 0; k < STRIP_N; k++) { const [x, y] = stripXY(G, k); put(STRIP0 + k, x, y, G.r, 'ink', { h: k < nH ? 1 : 0 }); } },
  under(st, a) { for (const f of framesGeo(st)) frameIcon(f, a * .8); },
  draw(st, a, t, p, el) { const G = stripGeo(st), rm = RM.matches;
    /* hop trails between the frames (none under reduced motion: the dot just moves) */
    if (!rm) { ctx.globalAlpha = a; JUMP.hist.forEach(([A, k], i) => { if (k !== JUMP.cur) hopTrail(A, land(framesGeo(st)[k]), 1, 1 + i * .4); });
      if (el < 1e8 && JUMP.fromXY && JUMP.from >= 0) hopTrail(JUMP.fromXY, restYou(st), ease(cl((el - JUMP.t0) / 650)), 2.1); ctx.globalAlpha = 1; }
    /* names big, ratios small and grey, under each frame */
    for (const f of framesGeo(st)) { const on = f.k === JUMP.cur; txt(f.short, f.cx, f.y + f.h + f.fs + 6, { s: f.fs, w: 700, al: 'center', a: a * (on ? 1 : .8) }); txt(f.label, f.cx, f.y + f.h + f.fs + f.ry, { s: 13, w: 500, mono: 1, al: 'center', c: 'muted', a }); }
    const nH = Math.round(WANDER()), cap = isPhone() ? nH + ' of 100 moments: mind elsewhere' : nH + ' of 100 moments, the mind is somewhere else';
    txt(cap, G.x0 - G.r, G.top + 13, { s: 13, w: 500, mono: 1, c: 'muted', a }); },
  hit(st, x, y) { const G = stripGeo(st);
    if (y > G.top - 2 && y < st.y + st.h + 4) { const nH = Math.round(WANDER()); return { id: 'strip', keep: i => i >= STRIP0 && i < STRIP0 + nH, html: '<b>Minds somewhere else</b>Minds were somewhere else in ' + WANDER() + '% of moments sampled. Each dot is 1 in 100 moments; ' + nH + ' are hollow.<span class="m">' + (DATA.attention.wanderSource || 'Killingsworth and Gilbert, 2010') + '.</span>' }; }
    const h = hitYou(x, y, 'Your attention, hopping from frame to frame.'); if (h) return h;
    const f = frameAt(st, x, y); if (!f) return null; let s = 0; for (let k = 0; k < f.k; k++) s += FRAME_N[k]; const lo = s, hi = s + FRAME_N[f.k];
    return { id: 'f' + f.k, rect: [f.x - 6, f.y - 6, f.w + 12, f.h + 12], keep: i => i >= lo && i < hi, html: '<b>' + f.name + '</b><span class="n">' + f.label + '</span>' + f.note + '<span class="m">' + (touchy() ? 'Tap' : 'Click') + ' to jump here.</span>' }; },
  tap(st, x, y) { const f = frameAt(st, x, y); if (f) JUMP.go(f.k, EL, true); }
});
document.getElementById('jump-btn')?.addEventListener('click', () => { if (scene === 'jump') JUMP.go((JUMP.cur + 1) % 4, EL, true); });

/* ---------- 5. rocks: dots drain into two rocks on a horizon; they have googly eyes, and one laughs ---------- */
const ROCK_IDS = [[], []], ROCK_SET = [new Set(), new Set()]; for (let i = 0; i < 200; i++) ROCK_IDS[0].push(i); for (let i = 400; i < 540; i++) ROCK_IDS[0].push(i); for (let i = 540; i < 710; i++) ROCK_IDS[1].push(i); ROCK_IDS.forEach((a, k) => a.forEach(i => ROCK_SET[k].add(i)));
const ROCKS = { r: [0, 1].map(() => ({ eyes: 0, e: [{ x: 0, v: 0 }, { x: 0, v: 0 }], off: { x: 0, v: 0 }, hop: { x: 0, v: 0 }, lx: { x: 0, v: 0 }, ly: { x: .5, v: 0 }, taps: 0 })), zq: 0, bub: { x: 0, v: 0 }, wob: { x: 0, v: 0 }, bubOn: false, nextWob: 0, next: 0 };
const BUBBLE = 'hahaha', T_EYES = 1150, T_BUB = 2250;
const CROWD_N = 200, CROWD0 = 200;
function rocksGeo(st) { const ph = isPhone(), gy = ph ? st.y + st.h * .72 : st.y + st.h - 46, R = Math.max(30, Math.min(st.h * .36, ph ? (st.w - 34) / 3.5 : st.w * .17, 190)), Rs = R * .6, gap = R * .3, tot = 2 * R + gap + 2 * Rs, yg = Math.max(16, R * .16), left = st.x + st.w / 2 - (tot + yg + 8) / 2;
  /* the pair plus you fit inside the stage, so nothing reaches the rail */
  return { gy, rocks: [{ cx: left + R, R, dir: -1 }, { cx: left + 2 * R + gap + Rs, R: Rs, dir: 1 }], youX: left + tot + yg, r: ph ? 5 : 6 }; }
function rockShape(rk, th) { return rk.R * (1 + .06 * Math.sin(2 * th + .7 + rk.dir) + .05 * Math.sin(3 * th + 2.1) + .03 * Math.sin(5 * th + .3 * rk.dir)); }
function rockXY(g, k, j, n, ox) { const rk = g.rocks[k], rho = Math.sqrt((j + .5) / n), th = j * A_GA + k, R = rockShape(rk, th), s = Math.sin(th), cy = g.gy - rk.R * .44;
  return [rk.cx + ox + Math.cos(th) * R * rho, cy + s * R * rho * (s > 0 ? .42 : .8)]; }
function eyeXY(g, k, e, ox) { const rk = g.rocks[k], cy = g.gy - rk.R * .44, dx = (e ? .2 : -.17) * rk.R - (k ? .05 : -.05) * rk.R; return [rk.cx + ox + dx, cy - rk.R * (e ? .4 : .37)]; }
const eyeR = (g, k) => g.rocks[k].R * (k ? .2 : .16);
/* the find crowd, as rocks leaves it: 200 dots as even noise across the stage (B starts find from here) */
const crowdR = st => st.wide ? 3 : 2.4;
function crowdXY(st, j) { const fx = (.37 + j * .7548776662) % 1, fy = (.61 + j * .5698402910) % 1, jx = (hash1(j * 5) - .5) * .6 / 14, jy = (hash1(j * 9 + 2) - .5) * .6 / 14;
  return [st.x + 14 + cl(fx + jx) * (st.w - 28), st.y + 14 + cl(fy + jy) * (st.h - 28)]; }
const crowdYou = st => [st.x + 14, st.y + st.h / 2];
function speckOf(st, g, k) { const rk = g.rocks[k], cy = g.gy - rk.R * .5; let best = 0, bd = 1e9; for (let j = 2; j < CROWD_N; j++) { const [x, y] = crowdXY(st, j), d = Math.hypot(x - rk.cx, y - cy); if (d < bd && j !== ROCKS.sk0) { bd = d; best = j; } } return best; }
/* the bubble: a plain rounded box with a small tail, over the small rock (who is the one laughing) */
function bubbleGeo(st, g) { const rk = g.rocks[1], fs = st.wide ? 20 : 17, w = tw(BUBBLE, FONT(fs, 700)) + 28, h = fs + 20, ox = ROCKS.r[1].off.x, hy = ROCKS.r[1].hop.x;
  let cx = rk.cx + ox + rk.R * .35, by = g.gy - rk.R * 1.25 + hy - h - 14; cx = cl(cx, st.x + w / 2 + 4, st.x + st.w - w / 2 - 4); by = Math.max(st.y + 4, by);
  return { cx, y: by, w, h, fs, tx: rk.cx + ox + rk.R * .12, ty: g.gy - rk.R * 1.02 + hy }; }
function rocksHop(k, say_) { const R = ROCKS.r[k]; R.taps++; if (!RM.matches) { R.hop.v -= 330; R.e.forEach(e => { e.v += 5; }); R.lx.v += (rnd() - .5) * 10; R.ly.v -= 6; if (R.taps % 3 === 0) R.off.v += (k ? 1 : -1) * 90; if (k === 1) ROCKS.wob.v += 9; }
  if (say_ !== false) say('rocks-out', 'The ' + (k ? 'small' : 'big') + ' rock hops.' + (RM.matches ? '' : '')); kick(); }
let rocksTurn = 0;
document.getElementById('rocks-btn')?.addEventListener('click', () => { if (scene !== 'rocks') return; rocksHop(rocksTurn); rocksTurn = 1 - rocksTurn; });
registerScene('rocks', { td: 1100, dur: 1300,
  stagger(d) { return d.i >= 200 && d.i < 400 ? 0 : cl((ST.y + ST.h - d.ty) / ST.h) * 520 + hash1(d.i) * 90; },
  enter() { const rm = RM.matches; ROCKS.r.forEach(R => { R.eyes = rm ? 2 : 0; R.e.forEach(e => { e.x = rm ? 1 : 0; e.v = 0; }); R.hop = { x: 0, v: 0 }; });
    ROCKS.bubOn = rm; ROCKS.bub = { x: rm ? 1 : 0, v: 0 }; ROCKS.zq = SUB >= 1 ? 1 : 0; ROCKS.nextWob = 4500; },
  tick(st, dt, el, p, sub) { const g = rocksGeo(st), rm = RM.matches;
    ROCKS.zq = rm ? (sub >= 1 ? 1 : 0) : approach(ROCKS.zq, sub >= 1 ? 1 : 0, 420, 1e-3);
    /* the eyes pop on as the rocks settle, one after the other; the laugh comes a second later */
    ROCKS.r.forEach((R, k) => { for (let e = 0; e < 2; e++) { const at = T_EYES + k * 240 + e * 120; if (R.eyes <= e && (rm || el > at)) { R.eyes = e + 1; R.e[e].v = rm ? 0 : 14; } spring(R.e[e], R.eyes > e ? 1 : 0, 170, 9); }
      const rk = g.rocks[k], room = k ? st.x + st.w - (g.youX + 12) - 4 : rk.cx - rk.R - st.x - 4; spring(R.off, cl(R.off.x, -Math.max(0, k ? 0 : Math.min(rk.R * .45, room)), Math.max(0, k ? Math.min(rk.R * .45, room) : 0)), 60, 9);
      spring(R.hop, 0, 140, 8);
      let tx = k ? -1 : 1, ty = .35; if (PTR && PTR.type === 'mouse') { const [ex, ey] = eyeXY(g, k, 0, R.off.x), dx = PTR.x - ex, dy = PTR.y - ey, m = Math.hypot(dx, dy) || 1; tx = dx / m; ty = dy / m; }
      spring(R.lx, tx * .9, 90, 5); spring(R.ly, ty * .9, 90, 5); });
    if (!ROCKS.bubOn && (rm || el > T_BUB)) { ROCKS.bubOn = true; ROCKS.bub.v = rm ? 0 : 9; }
    spring(ROCKS.bub, ROCKS.bubOn ? 1 : 0, 170, 9);
    if (!rm && el > ROCKS.nextWob && ROCKS.zq < .05) { ROCKS.wob.v += 7; ROCKS.nextWob = el + 3200 + rnd() * 1600; }
    spring(ROCKS.wob, 0, 120, 6);
    if (ROCKS.sk0 === undefined || ROCKS.skW !== st.w) { ROCKS.skW = st.w; ROCKS.sk0 = -1; ROCKS.sk0 = speckOf(st, g, 0); ROCKS.sk1 = speckOf(st, g, 1); }
    if (!rm && ROCKS.zq < .05 && el > T_BUB) MOV = true; /* keep the wobble ticking */ },
  layout(st, p, t, el, sub) { const g = rocksGeo(st), z = ease(ROCKS.zq), cr = crowdR(st);
    for (let k = 0; k < 2; k++) { const ids = ROCK_IDS[k], n = ids.length, area = 1.22 * g.rocks[k].R * g.rocks[k].R, r = Math.sqrt(area / n) * .42, R = ROCKS.r[k], ox = R.off.x * (1 - z), hy = R.hop.x * (1 - z), [sx, sy] = crowdXY(st, k ? ROCKS.sk1 : ROCKS.sk0);
      for (let j = 0; j < n; j++) { const [x, y] = rockXY(g, k, j, n, ox); put(ids[j], lerp(x, sx, z), lerp(y + hy, sy, z), lerp(r, cr * .5, z), hash1(ids[j]) < .22 ? 'muted' : 'open', { a: 1 - seg(z, .6, .4) }); } }
    /* the crowd arrives from beyond the edges as the camera pulls back (quote step only) */
    if (z > .001) { const cx = st.x + st.w / 2, cy = st.y + st.h / 2; for (let j = 0; j < CROWD_N; j++) { const [x, y] = crowdXY(st, j), sc = lerp(3.2, 1, z), spk = j === ROCKS.sk0 || j === ROCKS.sk1;
        put(CROWD0 + j, spk ? x : cx + (x - cx) * sc, spk ? y : cy + (y - cy) * sc, cr, 'muted', { a: spk ? seg(z, .5, .5) : seg(z, .1, .6) }); } }
    const [ux, uy] = crowdYou(st); you(lerp(g.youX, ux, z), lerp(g.gy - g.r, uy, z), lerp(g.r, crowdR(st) * 2.2, z)); },
  under(st, a) { const g = rocksGeo(st), z = ease(ROCKS.zq); if (z >= .99) return; ctx.globalAlpha = a * (1 - z); line(st.x + 4, g.gy + 1, st.x + st.w - 4, g.gy + 1, 'rule', 1.5); ctx.globalAlpha = 1; },
  over(st, a) { const g = rocksGeo(st), z = ease(ROCKS.zq); if (z > .6) return; const fa = a * (1 - cl(z / .6));
    ROCKS.r.forEach((R, k) => { for (let e = 0; e < 2; e++) { const s = R.e[e].x; if (s <= .01) continue; const [x, y] = eyeXY(g, k, e, R.off.x * (1 - z)), er = eyeR(g, k) * s * (1 - z);
      googly(x, y + R.hop.x * (1 - z), Math.max(0, er), [R.lx.x, R.ly.x], fa); } });
    /* the laugh fades first when the camera pulls back */
    const ba = fa * (1 - cl(z / .25)), bs = ROCKS.bub.x; if (ba > .01 && bs > .01) { const B = bubbleGeo(st, g), rot = ROCKS.wob.x * .02;
      ctx.save(); ctx.globalAlpha = ba; ctx.translate(B.cx, B.y + B.h); ctx.rotate(rot); ctx.scale(bs, bs); ctx.translate(-B.cx, -(B.y + B.h));
      const x0 = B.cx - B.w / 2, tx = cl(B.tx, x0 + 14, x0 + B.w - 14); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, B.y, B.w, B.h, 12); else ctx.rect(x0, B.y, B.w, B.h);
      ctx.moveTo(tx - 7, B.y + B.h); ctx.lineTo(lerp(tx, B.tx, .5), Math.min(B.ty - 4, B.y + B.h + 12)); ctx.lineTo(tx + 7, B.y + B.h);
      ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = C.card; ctx.fillRect(tx - 5.5, B.y + B.h - 2.5, 11, 3.5); /* open the box where the tail joins */
      txt(BUBBLE, B.cx, B.y + B.h / 2 + B.fs * .36, { s: B.fs, w: 700, al: 'center', c: 'ink', halo: false }); ctx.restore(); } },
  hit(st, x, y) { const g = rocksGeo(st), z = ROCKS.zq;
    if (z > .5) { const h = hitYou(x, y, 'Small, like the rest of us.'); if (h) return h; const i = nearDot(x, y, d => d.i >= CROWD0 && d.i < CROWD0 + CROWD_N, 10); return i >= 0 ? { id: 'cr', dot: i, keep: j => j >= CROWD0 && j < CROWD0 + CROWD_N, html: '<b>200 dots</b>Two of them were rocks a moment ago.' } : null; }
    const h = hitYou(x, y, 'Small, next to two rocks.'); if (h) return h;
    const B = bubbleGeo(st, g); if (ROCKS.bub.x > .5 && x > B.cx - B.w / 2 && x < B.cx + B.w / 2 && y > B.y && y < B.y + B.h) return { id: 'bub', keep: i => ROCK_SET[1].has(i), html: '<b>hahaha</b>The small rock finds all of this very funny.' };
    const k = rockAt(g, x, y); if (k < 0) return null;
    return { id: 'r' + k, keep: i => ROCK_SET[k].has(i), html: '<b>A rock</b>' + (touchy() ? 'Tap' : 'Click') + ' it and it hops.' }; },
  tap(st, x, y) { if (ROCKS.zq > .5) return; const k = rockAt(rocksGeo(st), x, y); if (k >= 0) rocksHop(k); }
});
function rockAt(g, x, y) { for (let k = 0; k < 2; k++) { const rk = g.rocks[k], ox = ROCKS.r[k].off.x, cy = g.gy - rk.R * .44 + ROCKS.r[k].hop.x; if (y < g.gy + 4 && Math.hypot((x - rk.cx - ox) / 1.02, (y - cy) / .8) < rk.R * 1.05) return k; } return -1; }
if (window.__eng) Object.assign(window.__eng, { rocks: () => { const g = rocksGeo(ST); return g.rocks.map((rk, k) => ({ x: rk.cx + ROCKS.r[k].off.x, y: g.gy - rk.R * .44, R: rk.R })); }, bubble: () => bubbleGeo(ST, rocksGeo(ST)), tasks: () => { const g = PULL.geo(ST); return [0, 1, 2, 3, 4, 5].map(i => PULL.pos(g, i, EL)); }, frames: () => framesGeo(ST).map(f => ({ x: f.x, y: f.y, w: f.w, h: f.h })), chips: () => ALL.chips.map(c => ({ x: c.x, y: c.y })) });
