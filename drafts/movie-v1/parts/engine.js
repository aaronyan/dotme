/* =====================================================================
   engine.js  (Builder A)  Everything on a bagel
   ---------------------------------------------------------------------
   One sticky canvas, one pool of dots with stable ids, one yellow dot.
   Scenes only say where dots should be; the engine moves them there.

   API FOR SCENE AUTHORS
   registerScene(name, def)   name = the step's data-scene. def fields:
     field   bool   purple field behind the canvas (nav goes light). Paper otherwise.
     scrub   bool   documentation only: tall steps (.step.tall) get p in 0..1 from scroll.
     live    bool   redraw every frame while active (rotation, physics).
     polar   bool   dots travel around the stage center (ring to ring) instead of in straight lines.
     td      ms     how long dots take to travel in on enter (default 900; plus up to STAG stagger).
     dur     ms     intro length: t = el / dur, and the engine keeps drawing until it ends.
     layout(st, p, t, el)   REQUIRED. Called every drawn frame. Place things:
                            put(id, x, y, r, colourKey, opts) for each visible pool dot
                              opts: a (alpha 0..1), h (1 = hollow ring), z (Bayer dither
                              density 0..1, 1 = solid), from: [x, y] spawn point if the dot
                              was hidden. Any dot not put this frame fades out where it is.
                            you(x, y, r, a) for the yellow dot (not calling it hides it),
                              or set YOU.free = true and move YOU.x / YOU.y yourself.
     tick(st, dt, el, p)    optional physics before layout (dt in ms, capped at 50).
     under(st, a, t, p, el) optional drawing behind the dots.
     draw(st, a, t, p, el)  optional drawing above the dots (labels, axes). a = fade-in
                            0..1; multiply everything you draw by it. Also called for the
                            previous scene, with a fading 1 to 0 and el = 1e9.
     over(st, a, t, p, el)  optional drawing above the yellow dot.
     hit(st, x, y)          optional. Return null or { id, html, dot: poolId | at: [x, y, r] |
                            rect: [x, y, w, h], keep: id => bool, below: bool (tip under the pointer) }. Tooltip shows html; the
                            hovered mark gets an ink ring; dots where keep() is false dim.
                            Default keep for dot: only that dot stays bright.
     tap(st, x, y)          optional click / tap on the canvas.
     enter(prev), leave(next)  optional hooks.
   Globals you can use: ctx, W, H, ST (stage {x, y, w, h, wide, narrow}), C (CSS colour
   strings by key), RGB (arrays), DATA, DOTS (pool, NDOT = 720; d.x d.y d.r d.a are the
   drawn values), YOU, PTR (pointer {x, y} or null), EL, scene, prev, RM (reduced motion
   media query), FF (0..1 how much field is showing), kick() to request a redraw.
   Helpers: cl, lerp, ease, seg(t, start, dur), pop, approach(cur, tgt, tauMs, eps),
   txt(text, x, y, {s, w, c, al, a, mono, serif, it, halo}), tw(text, font), line(),
   dot(), dither(colour, density), ringGeo(st, pad), ringXY(g, i, n, rot, R), ringDotR(R, n),
   nearDot(x, y, pred, max), usd(v), usdM(v), num(v), FONT(size, weight, kind).
   Colour keys: ink muted rule bg card field onfield bit mark work deep open p1 p2 p3 quiet
   shadow you onyou.
   Pool id conventions: 0..138 film minutes (id = minute - 1), 139..164 the 26 cut minutes,
   0..54 box office weeks. Everything up to 719 is free to reuse.
   ===================================================================== */
const root = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- DATA, inlined from data/research.json (each figure's source is in that file) ---------- */
const DATA = {
  runtime: 139, firstCut: 165, cutMin: 26, cutPct: 16, shootDays: 38, shootDates: 'January to early March 2020',
  /* the title appears only on three part cards (IMDb crazy credits); part starts from Aaron's own viewing (approximate):
     12:09, 1:28:11, 2:10:02. Part 3 runs about 2 minutes, then the title card and about 7 minutes of credits (approximate) */
  parts: [
    { key: 'open', name: 'Opening, before Part 1', short: 'Opening', from: 1, to: 12, at: '0:00' },
    { key: 'p1', name: 'Part 1: Everything', short: 'Everything', from: 13, to: 88, at: '12:09' },
    { key: 'p2', name: 'Part 2: Everywhere', short: 'Everywhere', from: 89, to: 130, at: '1:28:11' },
    { key: 'p3', name: 'Part 3: All at Once', short: 'All at Once', from: 131, to: 132, at: '2:10:02', approx: 'About 2 minutes, approximate.' },
    { key: 'cred', name: 'Title card and end credits', short: 'Credits', from: 133, to: 139, approx: 'About 7 minutes, approximate.' }
  ],
  notes: { 86: 'A fake ending: "The End" and credits roll', 109: 'Laundry and taxes', 133: 'The full title, run together as one word, over the Chinese title' },
  /* which universe used which frame shape, each with its source */
  ratios: [
    { label: '4:3', r: 4 / 3, name: 'Memories and flashbacks', short: 'Memories', icon: 'rewind', note: 'Cinematographer Larkin Seiple wanted the flashbacks in 4:3 "to feel like a memory" (Awards Radar).' },
    { label: '1.85:1', r: 1.85, name: 'Everyday life: laundromat and taxes', short: 'Everyday life', icon: 'washer', note: 'The film\'s main frame: the disc lists 1.85:1 with some 2.39:1 scenes (Sound & Vision).' },
    { label: '2:1', r: 2, name: 'Hot dog fingers universe', short: 'Hot dog fingers', icon: 'hotdog', note: 'Ketchup and mustard tones in a 2:1 frame (CineD, on the film\'s cinematography).' },
    { label: '2.39:1', r: 2.39, name: 'The big action moments', short: 'Big action', icon: 'film', note: 'Seiple says the frame widens to about 2.35:1 during Waymond\'s fight. 2.39:1 is CinemaScope, as the disc lists it.' }
  ],
  box: {
    budget: 25e6, budgetLow: 14e6, domestic: 77169474, international: 67816884, worldwide: 144986358, worldwideLow: 143.4e6,
    openingWeekend: 501305, openingTheaters: 10, widest: 2220, biggestWeekend: 6187118, legs: 12.5, budgetWeek: 5,
    /* [week, Friday start, gross USD, cinemas, running total]; weeks 29 to 44 not reported */
    weeks: [[1,'2022-03-25',747080,10,747080],[2,'2022-04-01',1640098,38,2387178],[3,'2022-04-08',9121763,1250,11508941],[4,'2022-04-15',10009949,2220,21518890],[5,'2022-04-22',8430773,2133,29949663],[6,'2022-04-29',8292936,2213,38242599],[7,'2022-05-06',5558261,1542,43800860],[8,'2022-05-13',5326696,1726,49127556],[9,'2022-05-20',5186086,1576,54313642],[10,'2022-05-27',4227401,1187,58541043],[11,'2022-06-03',3219527,1434,61760570],[12,'2022-06-10',2199985,1014,63960555],[13,'2022-06-17',1594545,679,65555100],[14,'2022-06-24',908083,524,66463183],[15,'2022-07-01',928376,607,67391559],[16,'2022-07-08',391951,286,67783510],[17,'2022-07-15',241071,170,68024581],[18,'2022-07-22',173889,170,68198470],[19,'2022-07-29',1165837,1490,69364307],[20,'2022-08-05',250648,347,69614955],[21,'2022-08-12',116882,111,69731837],[22,'2022-08-19',62253,72,69794090],[23,'2022-08-26',45342,39,69839432],[24,'2022-09-02',68757,46,69908189],[25,'2022-09-09',52186,46,69960375],[26,'2022-09-16',24037,43,69984412],[27,'2022-09-23',15972,28,70000384],[28,'2022-09-30',8209,28,70008593],[45,'2023-01-27',1477546,1400,71486139],[46,'2023-02-03',712272,935,72198411],[47,'2023-02-10',479219,636,72677630],[48,'2023-02-17',231528,390,72909158],[49,'2023-02-24',181295,309,73090453],[50,'2023-03-03',345749,636,73436202],[51,'2023-03-10',898092,584,74334294],[52,'2023-03-17',1896779,1633,76231073],[53,'2023-03-24',621316,607,76852389],[54,'2023-03-31',227020,253,77079409],[55,'2023-04-07',90065,129,77169474]],
    weekends12: [[ '2022-03-25',501305,10],['2022-04-01',1078529,38],['2022-04-08',6059263,1250],['2022-04-15',6187118,2220],['2022-04-22',5425446,2133],['2022-04-29',5542515,2213],['2022-05-06',3528416,1542],['2022-05-13',3319646,1726],['2022-05-20',3135928,1576],['2022-05-27',2463491,1187],['2022-06-03',2020893,1434],['2022-06-10',1306056,1434]],
    milestones: [['2022-03-11','SXSW premiere'],['2022-03-25','Opened in 10 cinemas'],['2022-04-08','Went wide: 1,250 cinemas'],['2022-05-21',"Passed Uncut Gems as A24's top film in the US"],['2022-06-09',"Passed Hereditary as A24's highest-grossing film worldwide ($80M)"],['2022-07-29','Re-release, 1,490 cinemas'],['2022-07-31',"Crossed $100M worldwide, A24's first"],['2023-01-27','Re-release after Oscar nominations, 1,400 cinemas'],['2023-03-12','Won 7 Oscars'],['2023-03-17','Post-Oscars return, 1,633 cinemas']],
    returns: [19, 45, 52]
  },
  oscars: [['Best Picture', true], ['Best Director', true], ['Best Actress (Michelle Yeoh)', true], ['Best Supporting Actor (Ke Huy Quan)', true], ['Best Supporting Actress (Jamie Lee Curtis)', true], ['Best Supporting Actress (Stephanie Hsu)', false], ['Best Original Screenplay', true], ['Best Film Editing (Paul Rogers)', true], ['Best Original Score', false], ['Best Original Song', false], ['Best Costume Design', false]],
  awards: { wins: 343, noms: 684, sag: 4 },
  reception: { letterboxd: 4.6, rt: 93, metacritic: 81 }
};

/* ---------- canvas, palette and fonts (read from CSS through #probe, so the theme flows in) ---------- */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), probe = document.getElementById('probe'), tip = document.getElementById('tip');
const KEYS = ['ink', 'muted', 'rule', 'bg', 'card', 'field', 'onfield', 'bit', 'mark', 'work', 'deep', 'open', 'p1', 'p2', 'p3', 'quiet', 'shadow', 'you', 'onyou'];
const C = {}, RGB = {};
let SANS = 'sans-serif', SERIF = 'serif', MONO = 'monospace';
const parseRGB = s => { const m = String(s).match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; };
function pal() { for (const k of KEYS) { const s = getComputedStyle(probe.querySelector('[data-k="' + k + '"]')).color; C[k] = s; RGB[k] = parseRGB(s); }
  SANS = getComputedStyle(probe.querySelector('.p-sans')).fontFamily; SERIF = getComputedStyle(probe.querySelector('.p-serif')).fontFamily; MONO = getComputedStyle(probe.querySelector('.p-mono')).fontFamily; }
const FONT = (s, w = 500, kind) => (kind === 'it' ? 'italic ' : '') + w + ' ' + s + 'px ' + (kind === 'mono' ? MONO : kind === 'serif' || kind === 'it' ? SERIF : SANS);

/* ---------- motion: one cubic ease, one gentle overshoot ---------- */
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const seg = (t, s, d) => ease(cl((t - s) / d));
const pop = (t, s, d) => { const x = cl((t - s) / d), c = 1.3; return x >= 1 ? 1 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let EL = 0, DT = 16, MOV = false;
function approach(cur, tgt, tau, eps) { if (RM.matches || cur == null || !isFinite(cur)) return tgt; const v = cur + (tgt - cur) * (1 - Math.exp(-DT / tau)); if (Math.abs(v - tgt) <= eps) return tgt; MOV = true; return v; }

/* ---------- drawing helpers ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dcache = new Map();
function dither(col, d) { d = Math.round(cl(d) * 16) / 16; const id = col + d; if (dcache.has(id)) return dcache.get(id); const t = document.createElement('canvas'); t.width = t.height = 8; const g = t.getContext('2d'); g.fillStyle = col;
  for (let i = 0; i < 16; i++) if (d > (BAYER[i] + .5) / 16) g.fillRect((i % 4) * 2, Math.floor(i / 4) * 2, 2, 2); const p = ctx.createPattern(t, 'repeat'); dcache.set(id, p); return p; }
const HALO = () => FF > .5 ? C.field : C.bg;
function txt(t, x, y, o = {}) { const ga = ctx.globalAlpha, a = o.a === undefined ? 1 : o.a; if (a <= 0) return; ctx.globalAlpha = ga * a;
  ctx.font = (o.it ? 'italic ' : '') + (o.w || 500) + ' ' + (o.s || 14) + 'px ' + (o.serif || o.it ? SERIF : o.mono ? MONO : SANS); ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'alphabetic';
  if (o.halo !== false) { ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = o.hc || HALO(); ctx.strokeText(t, x, y); } ctx.fillStyle = C[o.c || (FF > .5 ? 'onfield' : 'ink')] || o.c; ctx.fillText(t, x, y); ctx.globalAlpha = ga; }
const tw = (t, f) => { ctx.font = f; return ctx.measureText(t).width; };
const line = (x0, y0, x1, y1, c, w = 1, dash) => { ctx.strokeStyle = C[c] || c; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); };
const dot = (x, y, r, c) => { ctx.fillStyle = C[c] || c; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fill(); };
const usd = v => '$' + Math.round(v).toLocaleString('en-US');
const usdM = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(v >= 1e7 ? 1 : 2).replace(/\.0+$/, '') + 'M' : v >= 1e3 ? '$' + Math.round(v / 1e3) + 'k' : '$' + Math.round(v);
const num = v => Math.round(v).toLocaleString('en-US');

/* ---------- stage: graphic centered on top, card centered below, on every screen ---------- */
let W = 0, H = 0, DPR = 1, ST = { x: 0, y: 0, w: 100, h: 100, wide: true, narrow: false };
const steps = [...document.querySelectorAll('.step')];
let lastK = -1;
function stage() { const wide = W >= 900, card = lastK >= 0 ? steps[lastK].querySelector('.card') : null;
  const T = card ? (parseFloat(card.style.top) || H * .6) : H * (wide ? .58 : .56), top = wide ? 76 : 62, gx = wide ? Math.max(24, W * .05) : 12, w = Math.min(W - 2 * gx, 1120);
  ST = { x: (W - w) / 2, y: top, w, h: Math.max(150, T - top - (wide ? 22 : 12)), wide, narrow: W < 560 }; }
function placeCards() { document.querySelectorAll('.step .card').forEach(c => { const ch = c.offsetHeight, st = c.closest('.step'); c.style.top = Math.round(Math.max(H * (W >= 900 ? .5 : .56), H - ch - 86)) + 'px';
  /* a tall card on a short phone needs a longer step, so it can stick while you read it */
  st.style.minHeight = Math.round(Math.max(H * (st.classList.contains('tall') ? 2.5 : 1.18), H * .62 + ch + H * (st.classList.contains('tall') ? 1.5 : .45))) + 'px'; }); }
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); placeCards(); stage(); dirty = true; }

/* ring geometry shared by many scenes */
function ringGeo(st, pad) { pad = pad === undefined ? (st.wide ? 30 : 22) : pad; const cx = st.x + st.w / 2, cy = st.y + st.h / 2; return { cx, cy, R: Math.max(40, Math.min(st.w, st.h) / 2 - pad) }; }
const ringA = (i, n, rot = 0) => -Math.PI / 2 + (i / n) * Math.PI * 2 + rot;
const ringXY = (g, i, n, rot = 0, R = g.R) => { const a = ringA(i, n, rot); return [g.cx + Math.cos(a) * R, g.cy + Math.sin(a) * R]; };
const ringDotR = (R, n) => cl(Math.PI * 2 * R / n * .34, 1.7, 6);

/* ---------- the dot pool ---------- */
const NDOT = 720, DOTS = [], TD_DEFAULT = 900, STAG = 280;
for (let i = 0; i < NDOT; i++) DOTS.push({ i, x: 0, y: 0, r: 0, cr: 0, cg: 0, cb: 0, a: 0, h: 0, z: 1, sx: 0, sy: 0, sr: 0, sc: [0, 0, 0], sa: 0, sh: 0, sz: 1, tx: 0, ty: 0, tr: 0, tc: [0, 0, 0], ta: 0, th: 0, tz: 1, fx: null, fy: null, del: 0 });
const YOU = { x: 0, y: 0, r: 7, a: 0, sx: 0, sy: 0, sr: 7, sa: 0, tx: 0, ty: 0, tr: 7, ta: 0, free: false };
function put(i, x, y, r, c, o) { const d = DOTS[i]; if (!d) return; d.tx = x; d.ty = y; d.tr = r; d.tc = typeof c === 'string' ? (RGB[c] || RGB.ink) : c;
  d.ta = o && o.a !== undefined ? o.a : 1; d.th = o && o.h || 0; d.tz = o && o.z !== undefined ? o.z : 1; if (o && o.from) { d.fx = o.from[0]; d.fy = o.from[1]; } }
function you(x, y, r = 7, a = 1) { YOU.tx = x; YOU.ty = y; YOU.tr = r; YOU.ta = a; }
function snapshot() { for (const d of DOTS) { d.sx = d.x; d.sy = d.y; d.sr = d.r; d.sc = [d.cr, d.cg, d.cb]; d.sa = d.a; d.sh = d.h; d.sz = d.z; }
  YOU.sx = YOU.x; YOU.sy = YOU.y; YOU.sr = YOU.r; YOU.sa = YOU.a; YOU.free = false; }
function delays() { const S = SC[scene], cx = ST.x + ST.w / 2, cy = ST.y + ST.h / 2;
  for (const d of DOTS) { const vis = d.sa > .02, x = vis ? d.sx : d.tx, y = vis ? d.sy : d.ty, f = ((Math.atan2(y - cy, x - cx) + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 2); d.del = S.stagger ? S.stagger(d, f) : f * STAG; } }
function updateDots(el, td, pol) { let busy = false; const pcx = ST.x + ST.w / 2, pcy = ST.y + ST.h / 2;
  for (const d of DOTS) { const k = RM.matches ? 1 : ease(cl((el - d.del) / td)); if (k < 1 && (d.ta > 0 || d.sa > 0)) busy = true;
    let sx = d.sx, sy = d.sy, sr = d.sr, sc = d.sc, sh = d.sh, sz = d.sz;
    if (d.sa < .02) { if (d.fx !== null) { sx = d.fx; sy = d.fy; sr = d.tr * .6; } else { sx = d.tx; sy = d.ty; sr = 0; } sc = d.tc; sh = d.th; sz = d.tz; }
    if (pol && d.sa >= .02 && k < 1) { const r0 = Math.hypot(sx - pcx, sy - pcy), r1 = Math.hypot(d.tx - pcx, d.ty - pcy), a0 = Math.atan2(sy - pcy, sx - pcx), a1 = Math.atan2(d.ty - pcy, d.tx - pcx), da = ((a1 - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI, an = a0 + da * k, rr = r0 + (r1 - r0) * k;
      d.x = pcx + Math.cos(an) * rr; d.y = pcy + Math.sin(an) * rr; } else { d.x = sx + (d.tx - sx) * k; d.y = sy + (d.ty - sy) * k; }
    d.r = sr + (d.tr - sr) * k; d.a = d.sa + (d.ta - d.sa) * k; d.h = sh + (d.th - sh) * k; d.z = sz + (d.tz - sz) * k;
    d.cr = sc[0] + (d.tc[0] - sc[0]) * k; d.cg = sc[1] + (d.tc[1] - sc[1]) * k; d.cb = sc[2] + (d.tc[2] - sc[2]) * k; }
  return busy; }
function updateYou(el, td) { if (YOU.free) return false; const k = RM.matches ? 1 : ease(cl(el / td)); let sx = YOU.sx, sy = YOU.sy, sr = YOU.sr;
  if (YOU.sa < .02) { sx = YOU.tx; sy = YOU.ty; sr = 0; }
  YOU.x = sx + (YOU.tx - sx) * k; YOU.y = sy + (YOU.ty - sy) * k; YOU.r = sr + (YOU.tr - sr) * k; YOU.a = YOU.sa + (YOU.ta - YOU.sa) * k; return k < 1; }
function drawDots() { const keep = HOVD && HA > 0 ? HOVD.keep : null, dk = keep ? .62 * HA : 0;
  for (const d of DOTS) { if (d.a < .004 || d.r < .15) continue; let al = d.a; if (dk && !keep(d.i)) al *= 1 - dk;
    const col = 'rgb(' + (d.cr | 0) + ',' + (d.cg | 0) + ',' + (d.cb | 0) + ')';
    if (d.h < .999) { ctx.globalAlpha = al * (1 - d.h); ctx.fillStyle = d.z < .97 ? dither(col, d.z) : col; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
    if (d.h > .001) { ctx.globalAlpha = al * d.h; ctx.strokeStyle = col; ctx.lineWidth = Math.min(1.5, d.r * .6); ctx.beginPath(); ctx.arc(d.x, d.y, Math.max(.5, d.r - .7), 0, 7); ctx.stroke(); } }
  ctx.globalAlpha = 1; }
function drawYou() { if (YOU.a < .01 || YOU.r < .2) return; ctx.globalAlpha = YOU.a; dot(YOU.x, YOU.y, YOU.r, 'you'); ctx.strokeStyle = C.onyou; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1; }
function nearDot(px, py, pred, max = 16) { let best = -1, bd = max; for (const d of DOTS) { if (d.a < .3 || (pred && !pred(d))) continue; const dd = Math.hypot(d.x - px, d.y - py) - d.r; if (dd < bd) { bd = dd; best = d.i; } } return best; }

/* ---------- scenes ---------- */
const SC = {};
function registerScene(name, def) { SC[name] = Object.assign({ td: TD_DEFAULT, dur: 0, field: false, live: false }, def); }

/* ---------- hover and tap: every chart explains itself ---------- */
let PTR = null, HOV = null, HOVD = null, HA = 0, tipOn = false, tipT = 0, tipHTML = '';
function hideTip() { cv.classList.remove('hov'); if (!tipOn) return; tipOn = false; tip.classList.remove('show'); clearTimeout(tipT); tipT = setTimeout(() => { if (!tipOn) { tip.hidden = true; tipHTML = ''; } }, 200); }
function hover() { const S = SC[scene]; HOV = PTR && S && S.hit ? S.hit(ST, PTR.x, PTR.y) : null;
  if (HOV) { if (!HOV.keep && HOV.dot !== undefined) { const k = HOV.dot; HOV.keep = i => i === k; } HOVD = HOV; }
  if (!HOV) { hideTip(); return; } cv.classList.add('hov');
  if (HOV.html !== tipHTML) tip.innerHTML = tipHTML = HOV.html;
  const fresh = !tipOn; if (fresh) { clearTimeout(tipT); tip.hidden = false; }
  const w = tip.offsetWidth, h = tip.offsetHeight; let x = PTR.x + 16, y = HOV.below ? PTR.y + 22 : PTR.y - h - 14; if (x + w > W - 8) x = PTR.x - w - 16; if (y < 8) y = PTR.y + 20; x = Math.max(8, x); y = Math.min(H - h - 8, y);
  const tf = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
  if (fresh) { tip.style.transition = 'none'; tip.style.transform = tf; void tip.offsetWidth; tip.style.transition = ''; tip.classList.add('show'); tipOn = true; } else if (tip.style.transform !== tf) tip.style.transform = tf; }
function drawHover() { const D = HOVD; if (!D || HA <= 0) return; ctx.globalAlpha = HA; ctx.strokeStyle = FF > .5 ? C.onfield : C.ink; ctx.lineWidth = 1.5;
  let ring = null; if (D.dot !== undefined && DOTS[D.dot]) { const d = DOTS[D.dot]; ring = [d.x, d.y, d.r]; } else if (D.at) ring = D.at;
  if (ring) { ctx.beginPath(); ctx.arc(ring[0], ring[1], ring[2] + 4, 0, 7); ctx.stroke(); }
  if (D.rect) { const [x, y, w, h] = D.rect; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x + .5, y + .5, w, h, 4); else ctx.rect(x + .5, y + .5, w, h); ctx.stroke(); }
  ctx.globalAlpha = 1; }
const ptrAt = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, type: e.pointerType }; };
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; PTR = ptrAt(e); hover(); dirty = true; });
cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; PTR = null; hover(); dirty = true; });
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; PTR = ptrAt(e); hover(); dirty = true; });
cv.addEventListener('click', e => { const S = SC[scene]; if (S && S.tap) { const p = ptrAt(e); S.tap(ST, p.x, p.y); dirty = true; } });
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target !== cv && PTR) { PTR = null; hover(); dirty = true; } });

/* ---------- scroll: which step is on, and how far through a tall one ---------- */
let scene = null, prev = null, OST = null, OP = 0, enterAt = 0, prog = 0, sp = 0, dirty = true, moving = false, lastNow = 0, needDel = false, FF = 0, FF0 = 0;
const kick = () => { dirty = true; };
const PARTS = [...document.querySelectorAll('.part')].map(el => [el, steps.findIndex(s => el.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)]).filter(x => x[1] >= 0);
function measure() { const ln = H * .84; let k = 0;
  for (let j = 0; j < steps.length; j++) { const c = steps[j].querySelector('.card') || steps[j]; if (c.getBoundingClientRect().top <= ln) k = j; }
  /* a part opener hides the swap: once its middle passes the middle of the screen, the next scene starts arriving behind it (Builder B) */
  for (const [el, nk] of PARTS) { if (nk > k) { const r = el.getBoundingClientRect(); if (r.top + r.height / 2 < H * .5) k = nk; } }
  const el = steps[k]; let p = 0;
  if (el.classList.contains('tall')) { const r = el.getBoundingClientRect(), c = el.querySelector('.card'), T = parseFloat(c.style.top) || H * .6;
    p = cl((-r.top + H * .04) / Math.max(1, r.height - T - c.offsetHeight - H * .12)); if (p > .996) p = 1; if (p < .004) p = 0; }
  return { sc: el.dataset.scene, p, k }; }
function switchScene(name, now, p, ost) { const old = scene && SC[scene]; if (old && old.leave) old.leave(name);
  prev = scene; OST = ost || ST; OP = sp; scene = name; enterAt = now; document.body.dataset.scene = name; snapshot(); FF0 = FF; needDel = true;
  HOV = HOVD = null; HA = 0; hideTip(); prog = sp = p; const S = SC[name]; if (S && S.enter) S.enter(prev); dirty = true; }

function render(now) { const S = SC[scene]; if (!S) return; const el = RM.matches ? 1e9 : now - enterAt; EL = el; MOV = false;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); sp = approach(sp, prog, 85, 2e-4);
  const ft = S.field ? 1 : 0; FF = RM.matches ? ft : FF0 + (ft - FF0) * seg(el, 0, 700);
  ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); if (FF > .004) { ctx.fillStyle = FF > .996 ? C.field : dither(C.field, FF); ctx.fillRect(0, 0, W, H); }
  const t = cl(el / (S.dur || 1200)), dt = Math.min(DT, 50);
  if (S.tick) S.tick(ST, dt, el, sp);
  for (const d of DOTS) { d.ta = 0; d.fx = null; } YOU.ta = 0;
  S.layout(ST, sp, t, el);
  if (needDel) { delays(); needDel = false; }
  const b1 = updateDots(el, S.td, S.polar), b2 = updateYou(el, S.td);
  const P = prev && SC[prev], fo = P && !RM.matches && el < 440 ? 1 - ease(cl(el / 420)) : 0, a = RM.matches ? 1 : seg(el, 120, 420);
  if (fo > 0 && P.under) { ctx.save(); P.under(OST || ST, fo, 1, OP, 1e9); ctx.restore(); }
  if (S.under) { ctx.save(); S.under(ST, a, t, sp, el); ctx.restore(); }
  drawDots();
  if (fo > 0 && P.draw) { ctx.save(); P.draw(OST || ST, fo, 1, OP, 1e9); ctx.restore(); }
  if (S.draw) { ctx.save(); S.draw(ST, a, t, sp, el); ctx.restore(); }
  drawYou();
  if (S.over) { ctx.save(); S.over(ST, a, t, sp, el); ctx.restore(); }
  ctx.globalAlpha = 1;
  if (PTR) hover(); HA = approach(HA, HOV ? 1 : 0, 70, .01); if (!HOV && HA <= 0) HOVD = null;
  drawHover();
  moving = MOV || b1 || b2 || el < Math.max(S.dur || 0, S.td + STAG, 760) + 80; }

function frame(now) { DT = cl(now - (lastNow || now - 16), 1, 64); lastNow = now; const m = measure();
  const ost = ST; if (m.k !== lastK) { lastK = m.k; steps.forEach((s, j) => s.classList.toggle('on', j === m.k)); stage(); }
  if (m.sc !== scene) switchScene(m.sc, now, m.p, ost);
  if (Math.abs(m.p - prog) > 1e-4) { prog = m.p; dirty = true; }
  const S = SC[scene];
  if (dirty || moving || (S && S.live && !RM.matches)) { dirty = false; render(now); }
  requestAnimationFrame(frame); }

/* the googly eyes on the cards look at the cursor; they settle back to rest when it leaves, on touch, and stay still for reduced motion */
{ const eyes = [...document.querySelectorAll('.card .eye')], rest = e => { e.style.removeProperty('--ex'); e.style.removeProperty('--ey'); }; let raf = 0, last = null;
  const look = () => { raf = 0; if (!last || RM.matches) return; for (const e of eyes) { const b = e.getBoundingClientRect(); if (b.bottom < -40 || b.top > H + 40) continue;
      const dx = last.x - (b.left + b.width / 2), dy = last.y - (b.top + b.height / 2), m = Math.hypot(dx, dy) || 1, k = Math.min(4.5, m / 18) / m;
      e.style.setProperty('--ex', (dx * k).toFixed(1) + 'px'); e.style.setProperty('--ey', (dy * k).toFixed(1) + 'px'); } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; last = { x: e.clientX, y: e.clientY }; if (!raf) raf = requestAnimationFrame(look); }, { passive: true });
  addEventListener('scroll', () => { if (last && !raf) raf = requestAnimationFrame(look); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { last = null; eyes.forEach(rest); });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { last = null; eyes.forEach(rest); } }, { passive: true });
  RM.addEventListener('change', () => eyes.forEach(rest)); }

function boot() { pal(); resize(); addEventListener('resize', resize);
  const refresh = () => { pal(); dcache.clear(); placeCards(); stage(); dirty = true; };
  new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh);
  RM.addEventListener('change', () => { dirty = true; });
  if (document.fonts) document.fonts.ready.then(refresh);
  requestAnimationFrame(frame); }
