/* =====================================================================
   engine.js  (Builder A)  Everything on a bagel v2
   ---------------------------------------------------------------------
   One sticky canvas, one pool of dots with stable ids, one yellow dot.
   Scenes only say where dots should be; the engine moves them there.
   DATA is a global from src/data.js (Builder C), inlined before this file.

   API FOR SCENE AUTHORS
   registerScene(name, def)   name = the step's data-scene. def fields:
     field   bool   purple field behind the canvas (nav goes light). Paper otherwise.
     scrub   bool   documentation only: tall steps (.step.tall) get p in 0..1 from scroll.
     live    bool   redraw every frame while active. Otherwise the engine redraws only
                    while something moves (tweens, spring(), approach(), MOV = true).
     polar   bool   dots travel around the stage center (ring to ring) instead of in straight lines.
                    Or a function returning [cx, cy]: they travel around that point instead.
     td      ms     how long dots take to travel in on enter (default 900; plus up to STAG stagger).
     dur     ms     intro length: t = el / dur, and the engine keeps drawing until it ends.
     stagger(d, f)  optional per-dot delay in ms (f = the dot's angle round the stage, 0..1).
     layout(st, p, t, el, sub)  REQUIRED. Called every drawn frame. Place things:
                            put(id, x, y, r, colour, opts) for each visible pool dot.
                              colour: a key of C (see below) or an [r, g, b] array.
                              opts: a (alpha 0..1), h (1 = hollow ring), z (Bayer dither
                              density 0..1, 1 = solid), from: [x, y] spawn point if the dot
                              was hidden, eye (0..1, over 1 allowed for a pop: a googly eye
                              of radius r * eye drawn over the dot), look: [dx, dy] pupil
                              direction (unit vector or shorter; default [0, .6], resting low).
                              Every property tweens. Any dot not put this frame fades out where it is.
                            you(x, y, r, a) for the yellow dot (not calling it hides it),
                              or set YOU.free = true and move YOU.x / YOU.y yourself.
                            crop(rect | null, k, opts) to letterbox the canvas this frame (see CROP).
     tick(st, dt, el, p, sub)        optional physics before layout (dt in ms, capped at 50).
     under(st, a, t, p, el, sub)     optional drawing behind the dots.
     draw(st, a, t, p, el, sub)      optional drawing above the dots (labels, axes). a = fade-in
                            0..1; multiply everything you draw by it. Also called for the
                            previous scene, with a fading 1 to 0 and el = 1e9.
     over(st, a, t, p, el, sub)      optional drawing above the yellow dot.
       NOTE on sub: layout and tick get sub as their 5th argument; under, draw and over
       already had five (el is 5th), so sub is their 6th. The global SUB is the same number.
     hit(st, x, y)          optional. Return null or { id, html, dot: poolId | at: [x, y, r] |
                            rect: [x, y, w, h], keep: id => bool, below: bool (tip under the pointer) }.
                            The tooltip shows html; the hovered mark gets an ink ring; dots where
                            keep() is false dim. Default keep for dot: only that dot stays bright.
     tap(st, x, y)          optional click / tap on the canvas.
     drag(st, phase, x, y)  optional. phase 'start' | 'move' | 'end'. Return true from 'start' to
                            capture the pointer. Mouse: captured at once (the wheel still scrolls).
                            Touch: the page keeps scrolling unless 'start' returned true; then the
                            drag is captured after a mostly sideways move of 6px or a 220ms hold.
                            A vertical move of more than 12px before capture cancels the drag
                            ('end' is called) and the page scrolls. A tap after a real drag is
                            swallowed, so tap() does not fire at the end of a drag.
     enter(prev), leave(next)  optional hooks. Only called when the scene NAME changes.
     circle(st, sub, c)     optional (center lab). A round picture's centered place in stage st: {cx, cy, R, R2, pR, up,
                            down, kind, y0, y1}, or null when the step has none. c = live {cx, cy, R, R2}: the same for
                            the live picture. Feeds the glide (hand scenes) and the test hook window.EEAAO.circle.
     hand   bool   draw the picture at cenFor(name): the engine glides it (GW spring) to each step's centered place,
                   across a handover between two hand scenes too (concentric cross-fade, carried snapshot).

   SUB-STEPS
     Consecutive .step elements with the same data-scene are one visit: no leave, no enter, no
     snapshot. SUB = data-sub of the current step (default 0), PSUB = the previous sub in this
     visit (-1 right after enter), SUBEL = ms since SUB changed (1e9 under reduced motion).
     p is the scrub progress of the current step when it is .tall, else 0 (it eases, so a
     scene that holds its end state on a following quote step should use sub >= 1 ? 1 : p).
     The stage glides between the sub-steps' card positions instead of jumping (the same spring as the circle).

   LAYOUT (MOTION section 4)
     Space under a card or quote: 86px + safe-area inset at every size (or C's --under through #probe if
     larger). Gutter between stage and card: 28 / 40px (34px between 600 and 899 wide).
     Stage minimum height: 250px at 360x640, about 370px at 390x844, about 440px at 1440x900; the card
     yields (its sticky top is clamped) before the stage shrinks below it. Quote steps
     (.step.quote) are placed by their blockquote, the same way. Nothing a scene draws may
     fall outside ST, labels included: use fits(x, y, w, h) to check a box.
     ?debug=stage draws ST (dashed).
   Site controls (round 3): sticky cards and quotes keep the bottom 86px (plus safe-area) clear for the
     shared next arrow (56px, bottom centre, 18px up). ST stays 50px (desktop) / 26px (phones) clear of the
     right edge for the section rail. CTL is retired: it is an empty rect and inCTL() is always false.

   MOTION HELPERS
     ease, seg(t, start, dur), pop(t, start, dur), approach(cur, tgt, tauMs, eps), glide(c, target, snap) (the
       critically damped spring the stage and the circle share; c = {x, v, t}).
     spring(s, target, k = 170, c = 12): a damped spring on a state object {x, v} (create it
       as {x: start, v: 0}; add eps to change the rest threshold, default .001). Steps by DT, sets
       MOV while moving, snaps to target under reduced motion, returns s.x. Call it once per
       drawn frame per state (from tick or layout). k 170, c 12 is the shared "googly" feel:
       about 10% overshoot, settles in about 0.6s. Kick it with s.v += impulse.
     googly(x, y, R, look, a): draw a googly eye anywhere (white disc, #15171a pupil, ink edge
       on paper). Same drawing as the eye option on put.

   CROP
     crop(rect | null, k = 1, opts): call every frame you want it (it resets each frame).
       rect = {x, y, w, h}. Bars outside rect are painted in paper (field once the field shows).
       k: without opts.from, the bars' Bayer density (0 none, 1 solid), for dithering bars in
       or out. With opts.from = the previous rect, k is a left-to-right wipe from the old cut
       to the new one with a dithered seam (use 120ms). opts.inside = colour key to fill the
       inside of the cut behind everything (opts.ik = its density, default 1).

   GLOBALS
     ctx, W, H, ST (stage {x, y, w, h, wide, narrow}), CTL, C (CSS colour strings by key),
     RGB (arrays), DARK (bool), DATA, DOTS (pool, NDOT = 720; d.x d.y d.r d.a d.e are the
     drawn values), YOU, PTR (pointer {x, y, type} or null), EL, DT, SUB, PSUB, SUBEL, scene,
     prev, RM (reduced motion media query), FF (0..1 how much field is showing), kick().
     window.EEAAO (alias __eng): handle for test tools (ST, CTL, scene, SUB, p, YOU, circle; cost and dts per frame;
     perf[scene] = {n, layout, draw, worst} in ms totals) and scrollToP.
   scrollToP(scene, p, behavior): scrolls so the scene's tall step has progress p (for B's slider).
   There are no part openers (round 5): scenes change when the next card crosses 84% of the screen.
   crop() stays in the engine but no scene uses it since round 4.
   HELPERS
     cl, lerp, mix(c1, c2, k) -> [r, g, b], quiet() -> {c, a} (quiet dots: rule in light,
     p1 at 42% in dark), txt(text, x, y, {s, w, c, al, a, mono, serif, it, halo, hc}),
     tw(text, font), line(), dot(), dither(colour, density), ringGeo(st, pad), ringA,
     ringXY(g, i, n, rot, R), ringDotR(R, n), nearDot(x, y, pred, max), num(v), FONT(size, weight, kind),
     fits(x, y, w, h), inCTL(x, y).
   Colour keys: every [data-k] in #probe (C's page): ink muted rule bg card field onfield bit
     mark work deep open p1 p2 p3 quiet shadow you onyou, plus any C adds. Literal colours
     allowed only for the bagel and googly eyes: white and #15171a.
   Pool ids: 0..143 are the ten-minute slots of the day (the hero ring, the cycle ring,
     the ending). 200..399 are the find crowd (rocks hands them over). The rest are free.
   ===================================================================== */
const root = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)');
const DEBUG = /[?&]debug=stage\b/.test(location.search);

/* ---------- canvas, palette and fonts (read from CSS through #probe, so the theme flows in) ---------- */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), probe = document.getElementById('probe'), tip = document.getElementById('tip');
const C = {}, RGB = {};
let SANS = 'sans-serif', SERIF = 'serif', MONO = 'monospace', DARK = false;
const parseRGB = s => { const m = String(s).match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; };
function pal() { for (const el of probe.querySelectorAll('[data-k]')) { const s = getComputedStyle(el).color; C[el.dataset.k] = s; RGB[el.dataset.k] = parseRGB(s); }
  const f = (sel, d) => { const el = probe.querySelector(sel); return el ? getComputedStyle(el).fontFamily : d; };
  SANS = f('.p-sans', SANS); SERIF = f('.p-serif', SERIF); MONO = f('.p-mono', MONO);
  const b = RGB.bg || [255, 255, 255]; DARK = (b[0] * .299 + b[1] * .587 + b[2] * .114) < 128; }
const FONT = (s, w = 500, kind) => (kind === 'it' ? 'italic ' : '') + w + ' ' + s + 'px ' + (kind === 'mono' ? MONO : kind === 'serif' || kind === 'it' ? SERIF : SANS);
const EYE_WHITE = '#ffffff', EYE_INK = '#15171a';

/* ---------- motion: one cubic ease, one gentle overshoot, one spring ---------- */
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const seg = (t, s, d) => ease(cl((t - s) / d));
const pop = (t, s, d) => { const x = cl((t - s) / d), c = 1.3; return x >= 1 ? 1 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const mix = (a, b, k) => { a = typeof a === 'string' ? RGB[a] : a; b = typeof b === 'string' ? RGB[b] : b; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
const quiet = () => DARK ? { c: 'p1', a: .42 } : { c: 'rule', a: 1 };
let EL = 0, DT = 16, MOV = false;
function approach(cur, tgt, tau, eps) { if (RM.matches || cur == null || !isFinite(cur)) return tgt; const v = cur + (tgt - cur) * (1 - Math.exp(-DT / tau)); if (Math.abs(v - tgt) <= eps) return tgt; MOV = true; return v; }
function spring(s, target, k = 170, c = 12) {
  if (RM.matches || s.x == null || !isFinite(s.x)) { s.x = target; s.v = 0; return s.x; }
  if (!isFinite(s.v)) s.v = 0;
  let t = Math.min(DT, 64) / 1000; while (t > 1e-6) { const h = Math.min(t, 1 / 120), acc = -k * (s.x - target) - c * s.v; s.v += acc * h; s.x += s.v * h; t -= h; }
  const eps = s.eps || 1e-3; if (Math.abs(s.x - target) < eps && Math.abs(s.v) < eps * 10) { s.x = target; s.v = 0; } else MOV = true;
  return s.x; }

/* ---------- drawing helpers ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dcache = new Map();
/* the cache is keyed by colour and density. Tweening colours would mint a new key per dot per frame, so rgb() colours are
   quantised to steps of 8 per channel, and the cache is cleared if it ever passes 256 patterns */
const qcol = c => /^rgb\(/.test(c) ? 'rgb(' + parseRGB(c).map(v => Math.min(255, Math.round(v / 8) * 8)).join(',') + ')' : c;
function dither(col, d) { d = Math.round(cl(d) * 16) / 16; col = qcol(col); const id = col + d; if (dcache.has(id)) return dcache.get(id); if (dcache.size > 256) dcache.clear(); const t = document.createElement('canvas'); t.width = t.height = 8; const g = t.getContext('2d'); g.fillStyle = col;
  for (let i = 0; i < 16; i++) if (d > (BAYER[i] + .5) / 16) g.fillRect((i % 4) * 2, Math.floor(i / 4) * 2, 2, 2); const p = ctx.createPattern(t, 'repeat'); dcache.set(id, p); return p; }
const HALO = () => FF > .5 ? C.field : C.bg;
function txt(t, x, y, o = {}) { const ga = ctx.globalAlpha, a = o.a === undefined ? 1 : o.a; if (a <= 0) return; ctx.globalAlpha = ga * a;
  ctx.font = (o.it ? 'italic ' : '') + (o.w || 500) + ' ' + (o.s || 14) + 'px ' + (o.serif || o.it ? SERIF : o.mono ? MONO : SANS); ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'alphabetic';
  if (o.halo !== false) { ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = o.hc ? (C[o.hc] || o.hc) : HALO(); ctx.strokeText(t, x, y); } ctx.fillStyle = C[o.c || (FF > .5 ? 'onfield' : 'ink')] || o.c; ctx.fillText(t, x, y); ctx.globalAlpha = ga; }
const tw = (t, f) => { ctx.font = f; return ctx.measureText(t).width; };
const line = (x0, y0, x1, y1, c, w = 1, dash) => { ctx.strokeStyle = C[c] || c; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); };
const dot = (x, y, r, c) => { ctx.fillStyle = C[c] || c; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fill(); };
const num = v => Math.round(v).toLocaleString('en-US');
/* a googly eye: white disc, ink pupil that sits toward look (resting low), ink edge on paper */
function googly(x, y, R, look, a = 1) { if (R < .4 || a <= 0) return; const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a;
  ctx.fillStyle = EYE_WHITE; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
  if (FF < .5) { ctx.strokeStyle = C.ink; ctx.lineWidth = cl(R * .12, 1, 2); ctx.stroke(); }
  const lx = look ? look[0] : 0, ly = look ? look[1] : .6, m = Math.hypot(lx, ly), k = m > 1 ? 1 / m : 1, pr = R * .52, off = R - pr - Math.max(.8, R * .1);
  ctx.fillStyle = EYE_INK; ctx.beginPath(); ctx.arc(x + lx * k * off, y + ly * k * off, pr, 0, 7); ctx.fill(); ctx.globalAlpha = ga; }

/* ---------- stage and card placement (MOTION section 4) ---------- */
let W = 0, H = 0, DPR = 1, ST = { x: 0, y: 0, w: 100, h: 100, wide: true, narrow: false }, STT = ST, CTL = { x: 0, y: 0, w: 64, h: 64 };
const steps = [...document.querySelectorAll('.step')];
const cardOf = s => s.querySelector('.card') || s.querySelector('blockquote.q') || s.querySelector('blockquote');
let lastK = -1, lastKC = -1;
/* safe-area insets, measured from a fixed probe (env() only resolves in CSS) */
const SAFE = document.createElement('div'); SAFE.setAttribute('aria-hidden', 'true');
SAFE.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) 0';
document.body.appendChild(SAFE);
function insets() { const s = getComputedStyle(SAFE); return { b: parseFloat(s.paddingBottom) || 0, r: parseFloat(s.paddingRight) || 0 }; }
/* the numbers every placement uses: space under a card, gutter, stage top and minimum height */
/* the page CSS owns --under, --gut and --ctl and exposes them through #probe (.p-under, .p-gut, .p-ctl), so the measure tool,
   the CSS and this placement agree; the JS fallbacks are the same numbers */
const probePx = sel => { const el = probe.querySelector(sel); return el ? el.offsetHeight : 0; };
function LAY() { const ph = W < 600, dk = W >= 900, sa = insets();
  /* site rule: sticky cards keep the bottom 86px clear (plus the safe-area inset) for the shared next arrow */
  const under = Math.max(probePx('.p-under'), 86 + sa.b);
  const gut = probePx('.p-gut') || (dk ? 40 : ph ? 28 : 34), top = dk ? 76 : 62;
  const minSt = dk ? H * .49 : ph ? cl(246 + (H - 640) * .6, Math.min(240, H * .4), H * .5) : H * .46;
  /* the shared section rail sits at the right edge: the stage stays 50px (desktop) or 26px (phones) clear of it */
  const rail = W >= 600 ? 50 : 26;
  return { under, gut, top, minSt, sa, rail }; }
function placeCards() { const L = LAY();
  /* a card with data-fit (the sign-off, which can carry the Like button) stays whole on screen: the picture gives up
     a third of its least room for it (the end scene is the ring, which scales to the room it has) */
  for (const s of steps) { const c = cardOf(s); if (!c) continue; const ch = c.offsetHeight, ms = c.hasAttribute('data-fit') ? L.minSt * .65 : L.minSt;
    c.style.top = Math.round(Math.max(H - L.under - ch, L.top + ms + L.gut)) + 'px'; }
  CTL = { x: W, y: H, w: 0, h: 0 }; /* the bottom right reserve is retired (site rule: next arrow at bottom centre, under the 86px) */ }
function stageFor(k) { const L = LAY(), wide = W >= 900, c = k >= 0 && steps[k] ? cardOf(steps[k]) : null;
  const T = c ? (parseFloat(c.style.top) || H * .6) : H * (wide ? .58 : .56), gx = wide ? Math.max(24, W * .05) : 16, gr = Math.max(gx, L.rail + L.sa.r), w = Math.min(W - gx - gr, 1120);
  return { x: gx + (W - gx - gr - w) / 2, y: L.top, w, h: Math.max(120, T - L.gut - L.top), wide, narrow: W < 560 }; }
/* the one glide (center lab): a critically damped spring, w = 8 per second. A move of D peaks at about 4.9% of D a frame,
   starts soft (the first frame is under 1% of D), never overshoots, is 90% there in about 490ms and within a pixel by about
   830ms (a 100px move; 885ms for 150px). A new target mid-glide carries on from where it is: speed toward the new target is kept but capped (so it can
   never overshoot or spike), speed away from it is dropped. Snaps under reduced motion and when asked (resize). c = {x, v, t}. */
const GW = 8;
function glide(c, tgt, snap) {
  if (snap || RM.matches || c.x == null || !isFinite(c.x) || !isFinite(c.v) || !isFinite(tgt)) { c.x = c.t = tgt; c.v = 0; return c.x; }
  if (tgt !== c.t) { const d = tgt - c.x, m = .25 * GW * Math.abs(d); if (c.v * d < 0) c.v = 0; else if (Math.abs(c.v) > m) c.v = Math.sign(c.v) * m; c.t = tgt; }
  let e = c.x - tgt; if (Math.abs(e) < .05 && Math.abs(c.v) < 1) { c.x = tgt; c.v = 0; return c.x; }
  const t = Math.min(DT, 64) / 1000, k = Math.exp(-GW * t), b = c.v + GW * e;
  e = (e + b * t) * k; c.v = (c.v - GW * b * t) * k; c.x = tgt + e; MOV = true; return c.x; }
const SG = { y: { x: null, v: 0, t: null }, h: { x: null, v: 0, t: null } };
function stage(snap) { STT = stageFor(lastK); if (snap || !ST || ST.w !== STT.w) { ST = Object.assign({}, STT); glide(SG.y, ST.y, true); glide(SG.h, ST.h, true); } }
/* the stage glides between sub-steps whose cards differ in height, so nothing jumps (same spring as the circle) */
function easeStage() { if (ST.y === STT.y && ST.h === STT.h && !SG.y.v && !SG.h.v) return; ST = Object.assign({}, STT, { y: glide(SG.y, STT.y), h: glide(SG.h, STT.h) }); }
const fits = (x, y, w, h) => x >= ST.x - .5 && y >= ST.y - .5 && x + w <= ST.x + ST.w + .5 && y + h <= ST.y + ST.h + .5;
const inCTL = (x, y) => CTL.w > 0 && x >= CTL.x && y >= CTL.y;
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); placeCards(); stage(true); CEN.snap = true; dirty = true; }

/* ---------- the circle (center lab): one center and radius that glide to the active step's centered place ----------
   A scene with a round picture gives circle(st, sub, c): its centered place in stage st ({cx, cy, R, R2, up, down, kind,
   y0, y1}; up/down = how far the picture reaches above and below cy; R2 = a second radius, the end's ring). With c = live
   {cx, cy, R, R2} it gives the same for the live picture. Scenes with hand: true (cycle, bagel, letgo, here, end) draw at
   cenFor(name): the engine glides that toward the target computed from the active step's stage (STT), within a scene
   and across a handover between two of them, so the outgoing picture and the incoming one share the live center
   while they cross-fade (the snapshot the dots travel from is carried along with it). Any other change snaps.
   Read only, for the test tools: window.EEAAO.circle. */
const CEN = { ok: false, sc: null, snap: true, hand: false, c0: null, out: null, tg: null, info: null, live: { cx: 0, cy: 0, R: 0, R2: 0 },
  ch: { cx: { x: null, v: 0, t: null }, cy: { x: null, v: 0, t: null }, R: { x: null, v: 0, t: null }, R2: { x: null, v: 0, t: null } } };
function cenFor(name) { if (CEN.ok && CEN.sc === name) return CEN.live; if (CEN.out && CEN.out.name === name) return CEN.hand && CEN.ok ? CEN.live : CEN.out; return null; }
function cenUpdate(S) {
  if (CEN.sc !== scene) { const was = CEN.sc && SC[CEN.sc], I = CEN.info;
    CEN.out = CEN.ok ? Object.assign({ name: CEN.sc }, CEN.live) : I && I.scene === CEN.sc ? { name: CEN.sc, cx: I.cx, cy: I.cy, R: I.R, R2: I.R } : null;
    CEN.hand = !!(CEN.ok && was && was.hand && S.hand && !RM.matches && !CEN.snap);
    CEN.c0 = CEN.hand ? Object.assign({}, CEN.live) : null; if (!CEN.hand) CEN.ok = false; CEN.sc = scene; }
  CEN.tg = S.circle ? S.circle(STT, SUB) : null;
  if (!CEN.tg || !S.hand) { CEN.ok = false; CEN.snap = false; return; }
  const snap = CEN.snap || !CEN.ok, L = CEN.live, T = CEN.tg; CEN.snap = false; CEN.ok = true;
  L.cx = glide(CEN.ch.cx, T.cx, snap); L.cy = glide(CEN.ch.cy, T.cy, snap); L.R = glide(CEN.ch.R, T.R, snap); L.R2 = glide(CEN.ch.R2, T.R2 === undefined ? T.R : T.R2, snap); }
/* where a snapshot point starts while the circle glides through a handover: carried with the center (and scaled with R) */
const cenCarry = () => { if (!CEN.hand || !CEN.ok || !CEN.c0) return null; const c0 = CEN.c0, L = CEN.live, s = c0.R > 1 && L.R > 1 ? L.R / c0.R : 1;
  return Math.abs(L.cx - c0.cx) < .01 && Math.abs(L.cy - c0.cy) < .01 && Math.abs(s - 1) < 1e-4 ? null : { x0: c0.cx, y0: c0.cy, x1: L.cx, y1: L.cy, s }; };
/* the hook: the frame just drawn (fo = the outgoing scene's fade) */
function cenInfo(S, fo) { const T = CEN.tg; if (!S.circle || !T) { CEN.info = null; return; }
  const L = S.hand && CEN.ok ? S.circle(ST, SUB, CEN.live) : S.circle(ST, SUB), o = { scene, sub: SUB, kind: L.kind, cx: L.cx, cy: L.cy, R: L.pR === undefined ? L.R : L.pR, top: L.cy - L.up, bottom: L.cy + L.down,
    box: { y0: T.y0, y1: T.y1 }, target: { cy: T.cy, R: T.pR === undefined ? T.R : T.pR } };
  /* the outgoing picture while it fades: its own scene says where (the live center during a gliding handover) and how big */
  const P = fo > 0 && prev && CEN.out && CEN.out.name === prev ? SC[prev] : null, Q = P && P.circle ? P.circle(OST || ST, -1, cenFor(prev) || CEN.out) : null;
  if (Q && Q.fades !== false) o.out = { cx: Q.cx, cy: Q.cy, R: Q.pR === undefined ? Q.R : Q.pR, alpha: fo };
  CEN.info = Object.freeze(o); }

/* ring geometry shared by many scenes */
function ringGeo(st, pad) { pad = pad === undefined ? (st.wide ? 30 : 22) : pad; const cx = st.x + st.w / 2, cy = st.y + st.h / 2; return { cx, cy, R: Math.max(40, Math.min(st.w, st.h) / 2 - pad) }; }
const ringA = (i, n, rot = 0) => -Math.PI / 2 + (i / n) * Math.PI * 2 + rot;
const ringXY = (g, i, n, rot = 0, R = g.R) => { const a = ringA(i, n, rot); return [g.cx + Math.cos(a) * R, g.cy + Math.sin(a) * R]; };
const ringDotR = (R, n) => cl(Math.PI * 2 * R / n * .34, 1.7, 6);

/* ---------- the dot pool ---------- */
const NDOT = 720, DOTS = [], TD_DEFAULT = 900, STAG = 280;
for (let i = 0; i < NDOT; i++) DOTS.push({ i, x: 0, y: 0, r: 0, cr: 0, cg: 0, cb: 0, a: 0, h: 0, z: 1, e: 0, lx: 0, ly: .6,
  sx: 0, sy: 0, sr: 0, sc: [0, 0, 0], sa: 0, sh: 0, sz: 1, se: 0, slx: 0, sly: .6,
  tx: 0, ty: 0, tr: 0, tc: [0, 0, 0], ta: 0, th: 0, tz: 1, te: 0, tlx: 0, tly: .6, fx: null, fy: null, del: 0 });
const YOU = { x: 0, y: 0, r: 7, a: 0, sx: 0, sy: 0, sr: 7, sa: 0, tx: 0, ty: 0, tr: 7, ta: 0, free: false };
function put(i, x, y, r, c, o) { const d = DOTS[i]; if (!d) return; d.tx = x; d.ty = y; d.tr = r; d.tc = typeof c === 'string' ? (RGB[c] || RGB.ink) : c;
  if (o) { d.ta = o.a !== undefined ? o.a : 1; d.th = o.h || 0; d.tz = o.z !== undefined ? o.z : 1; d.te = o.eye || 0; if (o.look) { d.tlx = o.look[0]; d.tly = o.look[1]; } else { d.tlx = 0; d.tly = .6; } if (o.from) { d.fx = o.from[0]; d.fy = o.from[1]; } }
  else { d.ta = 1; d.th = 0; d.tz = 1; d.te = 0; d.tlx = 0; d.tly = .6; } }
function you(x, y, r = 7, a = 1) { YOU.tx = x; YOU.ty = y; YOU.tr = r; YOU.ta = a; }
function snapshot() { for (const d of DOTS) { d.sx = d.x; d.sy = d.y; d.sr = d.r; d.sc = [d.cr, d.cg, d.cb]; d.sa = d.a; d.sh = d.h; d.sz = d.z; d.se = d.e; d.slx = d.lx; d.sly = d.ly; }
  YOU.sx = YOU.x; YOU.sy = YOU.y; YOU.sr = YOU.r; YOU.sa = YOU.a; YOU.free = false; }
function delays() { const S = SC[scene], cx = ST.x + ST.w / 2, cy = ST.y + ST.h / 2;
  for (const d of DOTS) { const vis = d.sa > .02, x = vis ? d.sx : d.tx, y = vis ? d.sy : d.ty, f = ((Math.atan2(y - cy, x - cx) + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 2); d.del = FIRST ? 0 : S.stagger ? S.stagger(d, f) : f * STAG; } }
function updateDots(el, td, pol) { let busy = false; const pc = typeof pol === 'function' ? pol() : null; if (typeof pol === 'function' && !pc) pol = false; /* a polar function may return null: straight travel this frame */
  const pcx = pc ? pc[0] : ST.x + ST.w / 2, pcy = pc ? pc[1] : ST.y + ST.h / 2, cc = cenCarry();
  for (const d of DOTS) { const k = RM.matches ? 1 : ease(cl((el - d.del) / td)); if (k < 1 && (d.ta > 0 || d.sa > 0)) busy = true;
    let sx = d.sx, sy = d.sy, sr = d.sr, sc = d.sc, sh = d.sh, sz = d.sz, se = d.se, slx = d.slx, sly = d.sly;
    if (cc && k < 1) { sx = cc.x1 + (sx - cc.x0) * cc.s; sy = cc.y1 + (sy - cc.y0) * cc.s; }
    if (d.sa < .02) { if (d.fx !== null) { sx = d.fx; sy = d.fy; sr = FIRST ? d.tr : d.tr * .6; } else { sx = d.tx; sy = d.ty; sr = FIRST ? d.tr : 0; } sc = d.tc; sh = d.th; sz = d.tz; se = 0; slx = d.tlx; sly = d.tly; }
    if (pol && d.sa >= .02 && k < 1) { const r0 = Math.hypot(sx - pcx, sy - pcy), r1 = Math.hypot(d.tx - pcx, d.ty - pcy), a0 = Math.atan2(sy - pcy, sx - pcx), a1 = Math.atan2(d.ty - pcy, d.tx - pcx), da = ((a1 - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI, an = a0 + da * k, rr = r0 + (r1 - r0) * k;
      d.x = pcx + Math.cos(an) * rr; d.y = pcy + Math.sin(an) * rr; } else { d.x = sx + (d.tx - sx) * k; d.y = sy + (d.ty - sy) * k; }
    d.r = sr + (d.tr - sr) * k; d.a = d.sa + (d.ta - d.sa) * k; d.h = sh + (d.th - sh) * k; d.z = sz + (d.tz - sz) * k;
    d.e = se + (d.te - se) * k; d.lx = slx + (d.tlx - slx) * k; d.ly = sly + (d.tly - sly) * k;
    d.cr = sc[0] + (d.tc[0] - sc[0]) * k; d.cg = sc[1] + (d.tc[1] - sc[1]) * k; d.cb = sc[2] + (d.tc[2] - sc[2]) * k; }
  return busy; }
function updateYou(el, td) { if (YOU.free) return false; const k = RM.matches ? 1 : ease(cl(el / td)), cc = k < 1 ? cenCarry() : null; let sx = YOU.sx, sy = YOU.sy, sr = YOU.sr;
  if (cc) { sx = cc.x1 + (sx - cc.x0) * cc.s; sy = cc.y1 + (sy - cc.y0) * cc.s; }
  if (YOU.sa < .02) { sx = YOU.tx; sy = YOU.ty; sr = FIRST ? YOU.tr : 0; }
  YOU.x = sx + (YOU.tx - sx) * k; YOU.y = sy + (YOU.ty - sy) * k; YOU.r = sr + (YOU.tr - sr) * k; YOU.a = YOU.sa + (YOU.ta - YOU.sa) * k; return k < 1; }
function drawDots() { const keep = HOVD && HA > 0 ? HOVD.keep : null, dk = keep ? .62 * HA : 0;
  for (const d of DOTS) { if (d.a < .004 || d.r < .15) continue; let al = d.a; if (dk && !keep(d.i)) al *= 1 - dk;
    const col = 'rgb(' + (d.cr | 0) + ',' + (d.cg | 0) + ',' + (d.cb | 0) + ')';
    if (d.h < .999) { ctx.globalAlpha = al * (1 - d.h); ctx.fillStyle = d.z < .97 ? dither(col, d.z) : col; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
    if (d.h > .001) { ctx.globalAlpha = al * d.h; ctx.strokeStyle = col; ctx.lineWidth = Math.min(1.5, d.r * .6); ctx.beginPath(); ctx.arc(d.x, d.y, Math.max(.5, d.r - .7), 0, 7); ctx.stroke(); }
    if (d.e > .02) { ctx.globalAlpha = 1; googly(d.x, d.y, d.r * d.e, [d.lx, d.ly], al); } }
  ctx.globalAlpha = 1; }
function drawYou() { if (YOU.a < .01 || YOU.r < .2) return; ctx.globalAlpha = YOU.a; dot(YOU.x, YOU.y, YOU.r, 'you'); ctx.strokeStyle = C.onyou; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1; }
function nearDot(px, py, pred, max = 16) { let best = -1, bd = max; for (const d of DOTS) { if (d.a < .3 || (pred && !pred(d))) continue; const dd = Math.hypot(d.x - px, d.y - py) - d.r; if (dd < bd) { bd = dd; best = d.i; } } return best; }

/* ---------- crop: letterbox the canvas (jump), with a dithered wipe between cuts ---------- */
let CROP = null;
function crop(rect, k = 1, o) { CROP = rect ? { r: rect, k: cl(k), from: o && o.from || null, inside: o && o.inside || null, ik: o && o.ik !== undefined ? o.ik : 1 } : null; }
const WIPE_BAND = 48;
function cropSplit(fn) { const c = CROP; if (!c.from || c.k >= 1) { fn(c.r); return; } if (c.k <= 0) { fn(c.from); return; }
  const fx = lerp(-WIPE_BAND, W + WIPE_BAND, c.k);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, fx), H); ctx.clip(); fn(c.r); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(fx, 0, W - fx, H); ctx.clip(); fn(c.from); ctx.restore(); }
function cropInside() { if (!CROP || !CROP.inside) return; const col = C[CROP.inside] || CROP.inside;
  cropSplit(r => { ctx.fillStyle = CROP.ik >= .97 ? col : dither(col, CROP.ik); ctx.fillRect(r.x, r.y, r.w, r.h); }); }
function cropBars() { if (!CROP) return; const col = FF > .5 ? C.field : C.bg, dens = CROP.from ? 1 : CROP.k; if (dens <= .01) return;
  ctx.globalAlpha = 1; const fill = dens >= .97 ? col : dither(col, dens);
  cropSplit(r => { ctx.fillStyle = fill; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(r.x + r.w, r.y, -r.w, r.h); ctx.fill('evenodd'); });
  if (CROP.from && CROP.k > 0 && CROP.k < 1) { const fx = lerp(-WIPE_BAND, W + WIPE_BAND, CROP.k); /* the seam: a dithered band, no flash */
    ctx.fillStyle = dither(col, .5); ctx.fillRect(fx - WIPE_BAND / 2, 0, WIPE_BAND / 2, H); ctx.fillStyle = dither(col, .25); ctx.fillRect(fx, 0, WIPE_BAND / 2, H); } }

/* ---------- scenes ---------- */
const SC = {};
function registerScene(name, def) { SC[name] = Object.assign({ td: TD_DEFAULT, dur: 0, field: false, live: false }, def); }

/* ---------- hover and tap: every chart explains itself ---------- */
let PTR = null, HOV = null, HOVD = null, HA = 0, tipOn = false, tipT = 0, tipHTML = '', DRAG = null, SWALLOW = false;
function hideTip() { cv.classList.remove('hov'); if (!tipOn) return; tipOn = false; tip.classList.remove('show'); clearTimeout(tipT); tipT = setTimeout(() => { if (!tipOn) { tip.hidden = true; tipHTML = ''; } }, 200); }
function hover() { const S = SC[scene]; HOV = PTR && !(DRAG && DRAG.cap) && !inCTL(PTR.x, PTR.y) && S && S.hit ? S.hit(ST, PTR.x, PTR.y) : null;
  if (HOV) { if (!HOV.keep && HOV.dot !== undefined) { const k = HOV.dot; HOV.keep = i => i === k; } HOVD = HOV; }
  if (!HOV) { hideTip(); return; } cv.classList.add('hov');
  if (HOV.html !== tipHTML) tip.innerHTML = tipHTML = HOV.html;
  const fresh = !tipOn; if (fresh) { clearTimeout(tipT); tip.hidden = false; }
  const w = tip.offsetWidth, h = tip.offsetHeight; let x = PTR.x + 16, y = HOV.below ? PTR.y + 22 : PTR.y - h - 14; if (x + w > W - 8) x = PTR.x - w - 16; if (y < 8) y = PTR.y + 20;
  x = cl(x, 8, Math.max(8, W - w - 8)); y = Math.min(H - h - 8, y);
  const tf = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
  if (fresh) { tip.style.transition = 'none'; tip.style.transform = tf; void tip.offsetWidth; tip.style.transition = ''; tip.classList.add('show'); tipOn = true; } else if (tip.style.transform !== tf) tip.style.transform = tf; }
function drawHover() { const D = HOVD; if (!D || HA <= 0) return; ctx.globalAlpha = HA; ctx.strokeStyle = FF > .5 ? C.onfield : C.ink; ctx.lineWidth = 1.5;
  let ring = null; if (D.dot !== undefined && DOTS[D.dot]) { const d = DOTS[D.dot]; ring = [d.x, d.y, d.r]; } else if (D.at) ring = D.at;
  if (ring) { ctx.beginPath(); ctx.arc(ring[0], ring[1], ring[2] + 4, 0, 7); ctx.stroke(); }
  if (D.rect) { const [x, y, w, h] = D.rect; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x + .5, y + .5, w, h, 4); else ctx.rect(x + .5, y + .5, w, h); ctx.stroke(); }
  ctx.globalAlpha = 1; }
const ptrAt = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, type: e.pointerType }; };
function dragCapture() { if (!DRAG || DRAG.cap) return; DRAG.cap = true; try { cv.setPointerCapture(DRAG.id); } catch (err) { /* pointer already gone */ } HOV = null; hideTip(); dirty = true; }
function dragEnd(p) { if (!DRAG) return; const S = SC[DRAG.scene], d = DRAG; DRAG = null; if (d.cap && d.moved) SWALLOW = true;
  try { if (cv.hasPointerCapture && cv.hasPointerCapture(d.id)) cv.releasePointerCapture(d.id); } catch (err) { /* ignore */ }
  if (S && S.drag) S.drag(ST, 'end', p ? p.x : d.lx, p ? p.y : d.ly); dirty = true; }
cv.addEventListener('pointerdown', e => { const p = ptrAt(e), S = SC[scene]; SWALLOW = false;
  if (!inCTL(p.x, p.y) && S && S.drag && !DRAG && (e.button === 0 || e.pointerType !== 'mouse') && S.drag(ST, 'start', p.x, p.y)) {
    DRAG = { id: e.pointerId, type: e.pointerType, scene, x0: p.x, y0: p.y, lx: p.x, ly: p.y, t0: performance.now(), cap: false, moved: false };
    if (e.pointerType === 'mouse') dragCapture(); }
  if (e.pointerType !== 'mouse') { PTR = p; hover(); } dirty = true; });
cv.addEventListener('pointermove', e => { const p = ptrAt(e);
  if (DRAG && e.pointerId === DRAG.id) { const dx = p.x - DRAG.x0, dy = p.y - DRAG.y0;
    if (!DRAG.cap) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { dragEnd(p); return; } if (Math.hypot(dx, dy) > 6 && Math.abs(dx) >= Math.abs(dy)) dragCapture(); }
    if (DRAG && DRAG.cap) { DRAG.lx = p.x; DRAG.ly = p.y; if (Math.hypot(dx, dy) > 3) DRAG.moved = true; const S = SC[DRAG.scene]; if (S && S.drag) S.drag(ST, 'move', p.x, p.y); PTR = p; dirty = true; return; } }
  if (e.pointerType !== 'mouse') return; PTR = p; hover(); dirty = true; });
cv.addEventListener('pointerup', e => { if (DRAG && e.pointerId === DRAG.id) dragEnd(ptrAt(e)); });
cv.addEventListener('pointercancel', e => { if (DRAG && e.pointerId === DRAG.id) dragEnd(null); });
cv.addEventListener('lostpointercapture', e => { if (DRAG && e.pointerId === DRAG.id && DRAG.cap) dragEnd(null); });
/* a captured touch drag stops the page from scrolling; nothing else ever does */
cv.addEventListener('touchmove', e => { if (DRAG && DRAG.cap && e.cancelable) e.preventDefault(); }, { passive: false });
cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || (DRAG && DRAG.cap)) return; PTR = null; hover(); dirty = true; });
cv.addEventListener('click', e => { if (SWALLOW) { SWALLOW = false; return; } const S = SC[scene], p = ptrAt(e); if (inCTL(p.x, p.y)) return; if (S && S.tap) { S.tap(ST, p.x, p.y); dirty = true; } });
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.target !== cv && PTR) { PTR = null; hover(); dirty = true; } });

/* ---------- scroll: which step is on, and how far through a tall one ---------- */
let scene = null, prev = null, OST = null, OP = 0, enterAt = 0, prog = 0, sp = 0, dirty = true, moving = false, lastNow = 0, needDel = false, FF = 0, FF0 = 0, FIRST = false;
/* the first scene after load opens on its own colour (no dissolve), with its dots fading in where they stand */
const FADE_IN = 400;
let SUB = 0, PSUB = -1, SUBEL = 0, subAt = 0;
const kick = () => { dirty = true; };
function measure() { const ln = H * .84; let k = 0;
  /* a card is on once it crosses 84% of the screen, or reaches its stuck place if that sits lower (short quote cards) */
  for (let j = 0; j < steps.length; j++) { const c = cardOf(steps[j]), T = c ? parseFloat(c.style.top) || 0 : 0; if ((c || steps[j]).getBoundingClientRect().top <= Math.max(ln, T + 1)) k = j; }
  const kc = k; /* the step whose card has arrived (gets .on, which the shared arrow reads) */
  const el = steps[k]; let p = 0;
  if (el.classList.contains('tall')) { const r = el.getBoundingClientRect(), c = cardOf(el), T = c ? parseFloat(c.style.top) || H * .6 : H * .6, ch = c ? c.offsetHeight : 0;
    p = cl((-r.top + H * .04) / Math.max(1, r.height - T - ch - H * .12)); if (p > .996) p = 1; if (p < .004) p = 0; }
  return { sc: el.dataset.scene, p, k, kc, sub: +(el.dataset.sub || 0) || 0 }; }
function switchScene(name, now, p, ost) { const old = scene && SC[scene]; if (old && old.leave) old.leave(name);
  if (DRAG) dragEnd(null);
  if (PTR && PTR.type !== 'mouse') PTR = null; /* a finger's last tap does not follow you into the next scene */
  FIRST = !scene;
  prev = scene; OST = ost || ST; OP = sp; scene = name; enterAt = now; document.body.dataset.scene = name; snapshot(); FF0 = FIRST ? (SC[name] && SC[name].field ? 1 : 0) : FF; needDel = true;
  HOV = HOVD = null; HA = 0; hideTip(); prog = sp = p; const S = SC[name]; if (S && S.enter) S.enter(prev); dirty = true; }

/* the picture's box shows under the canvas when a phone's address bar slides away: give it the backdrop's colour */
let GB = null;
const backdrop = c => { if (c !== GB) { GB = c; cv.parentNode.style.backgroundColor = c; } };
function render(now) { const S = SC[scene]; if (!S) return; const el = RM.matches ? 1e9 : now - enterAt; EL = el; SUBEL = RM.matches ? 1e9 : now - subAt; MOV = false;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); sp = approach(sp, prog, 85, 2e-4); easeStage(); cenUpdate(S);
  const ft = S.field ? 1 : 0; FF = RM.matches ? ft : FF0 + (ft - FF0) * seg(el, 0, 700);
  ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); if (FF > .004) { ctx.fillStyle = FF > .996 ? C.field : dither(C.field, FF); ctx.fillRect(0, 0, W, H); }
  backdrop(FF > .5 ? C.field : C.bg);
  const t = cl(el / (S.dur || 1200)), dt = Math.min(DT, 50); CROP = null;
  if (S.tick) S.tick(ST, dt, el, sp, SUB);
  for (const d of DOTS) { d.ta = 0; d.fx = null; } YOU.ta = 0;
  const tl0 = performance.now(); S.layout(ST, sp, t, el, SUB); const tl1 = performance.now();
  if (needDel) { delays(); needDel = false; }
  const b1 = updateDots(el, FIRST ? FADE_IN : S.td, S.polar), b2 = updateYou(el, FIRST ? FADE_IN : S.td);
  const P = prev && SC[prev], fo = P && !RM.matches && el < 440 ? 1 - ease(cl(el / 420)) : 0, a = RM.matches ? 1 : seg(el, 120, 420);
  cropInside();
  if (fo > 0 && P.under) { ctx.save(); P.under(OST || ST, fo, 1, OP, 1e9, -1); ctx.restore(); }
  if (S.under) { ctx.save(); S.under(ST, a, t, sp, el, SUB); ctx.restore(); }
  drawDots();
  if (fo > 0 && P.draw) { ctx.save(); P.draw(OST || ST, fo, 1, OP, 1e9, -1); ctx.restore(); }
  if (S.draw) { ctx.save(); S.draw(ST, a, t, sp, el, SUB); ctx.restore(); }
  drawYou();
  if (S.over) { ctx.save(); S.over(ST, a, t, sp, el, SUB); ctx.restore(); }
  ctx.globalAlpha = 1; cropBars(); if (DBG) { const q = DBG.perf[scene] || (DBG.perf[scene] = { n: 0, layout: 0, draw: 0, worst: 0 }), td = performance.now() - tl1; q.n++; q.layout += tl1 - tl0; q.draw += td; q.worst = Math.max(q.worst, tl1 - tl0 + td); }
  if (PTR) hover(); HA = approach(HA, HOV ? 1 : 0, 70, .01); if (!HOV && HA <= 0) HOVD = null;
  drawHover();
  if (DEBUG) debugStage();
  cenInfo(S, fo);
  moving = MOV || b1 || b2 || el < Math.max(S.dur || 0, S.td + STAG, 760) + 80; }
function debugStage() { ctx.save(); ctx.globalAlpha = 1; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.strokeStyle = C.work; ctx.strokeRect(ST.x + 1, ST.y + 1, ST.w - 2, ST.h - 2); ctx.setLineDash([]);
  txt('ST ' + Math.round(ST.w) + 'x' + Math.round(ST.h) + ' sub ' + SUB, ST.x + 6, ST.y + 16, { s: 13, mono: 1, c: 'work' }); ctx.restore(); }

function frame(now) { DT = cl(now - (lastNow || now - 16), 1, 64); lastNow = now; const m = measure();
  if (DRAG && !DRAG.cap && DRAG.type !== 'mouse' && now - DRAG.t0 > 220) dragCapture();
  const ost = ST; let switched = false;
  if (m.sc !== scene) { lastK = m.k;  stage(true); SUB = m.sub; PSUB = -1; subAt = now; switchScene(m.sc, now, m.p, ost); switched = true; }
  else if (m.k !== lastK) { lastK = m.k;  stage(false); if (m.sub !== SUB) { PSUB = SUB; SUB = m.sub; subAt = now; if (steps[m.k].classList.contains('tall')) sp = m.p; /* a quote step has p = 0: coming back up into the tall step, start from its real progress, not by easing up from 0 */ if (PTR && PTR.type !== 'mouse') { PTR = null; hover(); } } dirty = true; }
  if (m.kc !== lastKC) { lastKC = m.kc; steps.forEach((s, j) => s.classList.toggle('on', j === m.kc)); }
  if (Math.abs(m.p - prog) > 1e-4) { prog = m.p; if (switched) sp = prog; dirty = true; }
  const S = SC[scene];
  if (dirty || moving || (S && S.live && !RM.matches)) { dirty = false; const t0 = performance.now(); render(now); if (DBG) { DBG.cost.push(performance.now() - t0); DBG.dts.push(DT); if (DBG.cost.length > 2000) { DBG.cost.shift(); DBG.dts.shift(); } } }
  requestAnimationFrame(frame); }
/* window.EEAAO (alias __eng): a read-only handle for the test tools (stage, reserved zone, scene, sub, render cost per frame) */
const DBG = (window.EEAAO = window.__eng = { get ST() { return ST; }, get CTL() { return CTL; }, get scene() { return scene; }, get SUB() { return SUB; }, get p() { return sp; }, get YOU() { return { x: YOU.x, y: YOU.y, r: YOU.r, a: YOU.a }; }, get circle() { return CEN.info; }, cost: [], dts: [], perf: {}, scrollToP: (sc, p, b) => scrollToP(sc, p, b) });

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
  const refresh = () => { pal(); dcache.clear(); placeCards(); stage(true); CEN.snap = true; dirty = true; };
  new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('themechange', refresh);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh);
  RM.addEventListener('change', () => { dirty = true; });
  if (document.fonts) document.fonts.ready.then(refresh);
  /* cards change height when fonts or copy settle; re-place them */
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { placeCards(); stage(false); dirty = true; }); steps.forEach(s => { const c = cardOf(s); if (c) ro.observe(c); }); }
  requestAnimationFrame(frame);
  /* the canvas paints the first scene's colour from here on, so the page itself goes back to paper */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('boot-field'))); }
/* scrollToP(scene, p, behavior): scroll so that the first tall step of `scene` has progress p (same formula as measure()).
   For B's perspective slider; returns the target scrollY, or null if the scene has no tall step */
function scrollToP(sc, p, behavior) { const el = steps.find(s => s.dataset.scene === sc && s.classList.contains('tall')); if (!el) return null;
  const r = el.getBoundingClientRect(), c = cardOf(el), T = c ? parseFloat(c.style.top) || H * .6 : H * .6, ch = c ? c.offsetHeight : 0, den = Math.max(1, r.height - T - ch - H * .12);
  const y = Math.round(scrollY + r.top + cl(p) * den - H * .04); scrollTo({ top: y, behavior: behavior || 'instant' }); return y; }
