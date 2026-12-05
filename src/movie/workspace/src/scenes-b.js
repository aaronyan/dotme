/* =====================================================================
   scenes-b.js  (Builder B)  find, cycle, bagel, kind, oscars, letgo, here, end
   ---------------------------------------------------------------------
   The second half. The other dot (pool id OTH, bit fill, ink ring) first
   shows up in "find" and is on screen in every scene after it. Yellow is
   only ever the reader.
   Centerpiece chain: find's pair walks to the left end of the day strip;
   in "cycle" the 144 ten-minute slots of an average day roll out of a coil
   into a strip, bend back into a ring (bendPos), a porthole closes over it
   and scrolling spins it like a drum; the drum becomes the bagel; the
   bagel flips into the googly eye.
   Everything lives in one block so no name here can collide with A's file.
   ===================================================================== */
{
const TAU = Math.PI * 2, GA = 2.399963, OTH = 719, NB = 700;
/* site layout guard: nothing of mine within the section rail on the right (54px desktop, 30px phones)
   or the shared next arrow's bottom 86px. Every scene here gets this stage; when the engine's own ST
   already keeps clear, it changes nothing. */
const RAIL = () => W >= 900 ? 54 : 30, ARROW = 86;
function safeSt(st) { if (!st) return st; const w = Math.min(st.w, W - RAIL() - st.x), h = Math.min(st.h, H - ARROW - 6 - st.y); return w >= st.w && h >= st.h ? st : Object.assign({}, st, { w, h }); }
function regB(name, def) { for (const k of ['layout', 'tick', 'under', 'draw', 'over', 'hit', 'tap', 'drag', 'circle']) { const f = def[k]; if (f) def[k] = function (st, ...a) { return f.call(this, safeSt(st), ...a); }; } registerScene(name, def); if (def.liveWhen) Object.defineProperty(SC[name], 'live', { get: def.liveWhen, configurable: true }); }
const subOf = s => s !== undefined ? s : (typeof SUB !== 'undefined' ? SUB : 0);
const hash = i => { let h = Math.imul((i + 1) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const wrapPi = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const mixRGB = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const dimK = () => HOVD && HA > 0 && HOVD.keep ? HOVD.keep : null;
function fitLines(t, max, font) { const ws = t.split(' '), out = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (cur && tw(n, font) > max) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
const inCTL = (x, y) => typeof CTL !== 'undefined' && CTL && x >= CTL.x && x <= CTL.x + CTL.w && y >= CTL.y && y <= CTL.y + CTL.h;
const say = (id, t) => { const el = document.getElementById(id); if (el && el.textContent !== t) el.textContent = t; };
/* center lab: every round picture sits at the vertical center of its step's box, and the engine glides it between steps.
   A scene's nominal place comes from its own stage; while it is on screen it is drawn at cenFor(name), the engine's live
   center and radius (the outgoing picture of a handover shares it, so the two stay concentric). */
const liveGeo = (name, n) => { const c = cenFor(name); return c ? Object.assign({}, n, { cx: c.cx, cy: c.cy, R: c.R, R2: c.R2 }) : n; };
/* the engine's googly spring (k 170, c 12 by default) */
const spr = (s, target, k = 170, c = 12) => spring(s, target, k, c);

const EYE_K = EYE_INK, EYE_W = EYE_WHITE;
const lookAt = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; };

/* ---------- the other dot: bit fill, an ink ring, and a small pupil that looks somewhere ---------- */
const OL = { x: 1, y: 0, sx: { x: 1, v: 0 }, sy: { x: 0, v: 0 } };
function othLook(tx, ty) { const d = DOTS[OTH], [lx, ly] = lookAt(d.x, d.y, tx, ty); spr(OL.sx, lx, 120, 14); spr(OL.sy, ly, 120, 14); OL.x = OL.sx.x; OL.y = OL.sy.x; }
function othDraw(a) { const d = DOTS[OTH]; if (d.a < .05 || d.r < 1) return; ctx.globalAlpha = a * d.a; ctx.strokeStyle = FF > .5 ? C.deep : C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.stroke();
  const m = Math.hypot(OL.x, OL.y) || 1; ctx.fillStyle = FF > .5 ? C.deep : C.ink; ctx.beginPath(); ctx.arc(d.x + OL.x / m * d.r * .42, d.y + OL.y / m * d.r * .42, d.r * .36, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
const youRad = st => st.wide ? 7 : 6;
const OTH_HTML = '<b>The other dot</b>Someone who sees what you see.';
function pairHit(x, y) { if (Math.hypot(x - YOU.x, y - YOU.y) < YOU.r + 8) return 'you'; const d = DOTS[OTH]; if (d.a > .3 && Math.hypot(x - d.x, y - d.y) < d.r + 8) return 'oth'; return null; }
const othHit = () => { const d = DOTS[OTH]; return { id: 'oth', at: [d.x, d.y, d.r], keep: () => false, html: OTH_HTML }; };
const youHit = html => ({ id: 'you', at: [YOU.x, YOU.y, YOU.r], keep: () => false, html: '<b>You</b>' + html });

/* =====================================================================
   find: a crowd of 200 (one dot = 0.5% of US adults); the lonely share turns hollow; two dots find each other
   ===================================================================== */
const NC = 200, C0 = 200;
const LONE = () => (typeof DATA !== 'undefined' && DATA.real && DATA.real.loneliness) || null;
const nHollow = () => { const L = LONE(); return L && isFinite(L.pct) ? Math.round(L.pct * NC / 100) : 0; };
/* hollow dots spread evenly: one per stratum of the crowd, at a seeded spot inside it (a mask, built once per value) */
const HMASK = new Uint8Array(NC); let HMASKn = -1;
function hollowMask() { const n = nHollow(); if (n !== HMASKn) { HMASKn = n; HMASK.fill(0); for (let b = 0; b < n; b++) HMASK[Math.min(NC - 1, Math.floor((b + .15 + .7 * hash(b + 900)) * NC / n))] = 1; } return HMASK; }
/* performance (round 4): the crowd lives in typed arrays, is computed once per frame at most, is drawn by this scene
   in a handful of batched paths (no dither patterns), and the scene stops redrawing once the pair has settled */
const BX = new Float32Array(NC), BY = new Float32Array(NC), FX = new Float32Array(NC), FY = new Float32Array(NC), NZ = new Float32Array(NC * 4);
for (let j = 0; j < NC; j++) { NZ[j * 4] = 1.7 + hash(j * 3 + 3) * 2.1; NZ[j * 4 + 1] = hash(j * 3 + 1) * 9; NZ[j * 4 + 2] = 1.3 + hash(j * 3 + 1) * 1.9; NZ[j * 4 + 3] = hash(j * 3 + 2) * 9; }
const FIND = { gx: null, gy: null, S: null, key: '', bkey: '', th: 0, w: .55, idle: 0, lp: -1, lx: 0, ly: 0, self: false };
/* the crowd at rest: A's crowdXY, where rocks leaves it, so the hand-off is a match cut (a jittered grid if A's is absent) */
function crowdBase(st) { const k = st.x + ',' + st.y + ',' + st.w + ',' + st.h; if (k === FIND.bkey) return; FIND.bkey = k;
  const pad = st.wide ? 26 : 14, w = st.w - 2 * pad, h = st.h - 2 * pad, cols = Math.max(8, Math.round(Math.sqrt(NC * w / h))), rows = Math.ceil(NC / cols);
  for (let j = 0; j < NC; j++) { if (typeof crowdXY === 'function') { const q = crowdXY(st, j); BX[j] = q[0]; BY[j] = q[1]; }
    else { BX[j] = st.x + pad + (j % cols + .5 + (hash(j * 3 + 1) - .5) * .7) * w / cols; BY[j] = st.y + pad + (Math.floor(j / cols) + .5 + (hash(j * 3 + 2) - .5) * .7) * h / rows; } } }
function findState(st, p, el, sub) { const s = subOf(sub), P = s > 0 || RM.matches ? 1 : p, quiet = seg(P, .05, .45), amp = RM.matches ? 0 : 1 - quiet;
  const key = st.x + ',' + st.y + ',' + st.w + ',' + st.h + ',' + P + ',' + s + ',' + FIND.th; if (key === FIND.key && FIND.S) return FIND.S;
  crowdBase(st); const cx = st.x + st.w / 2, cy = st.y + st.h / 2, cw = Math.sqrt(st.w * st.h / NC);
  const meet = seg(P, .12, .5), hol = seg(P, .3, .3), clear = seg(P, .2, .5), r0 = typeof crowdR === 'function' ? crowdR(st) : 3;
  const t = 1.2 + P * 9, R = (st.wide ? 64 : 46) * clear, R18 = R * 1.8; /* the jitter's phase follows the scroll, so a still reader sees a still crowd */
  for (let j = 0; j < NC; j++) { let x = BX[j], y = BY[j];
    if (amp > 0) { x += Math.sin(t * NZ[j * 4] + NZ[j * 4 + 1]) * cw * .32 * amp; y += Math.cos(t * NZ[j * 4 + 2] + NZ[j * 4 + 3]) * cw * .32 * amp; }
    /* the crowd makes a little room around the pair */
    if (R > 0) { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; if (d < R18) { const k = (R18 - d) / R18 * R * .9; x += dx / d * k; y += dy / d * k; } }
    FX[j] = x; FY[j] = y; }
  const rO = st.wide ? 13 : 11, ox = Math.cos(FIND.th) * rO, oy = Math.sin(FIND.th) * rO * .7, yS = typeof crowdYou === 'function' ? crowdYou(st) : [st.x + 14, cy], oS = [st.x + st.w - 10, cy - st.h * .12];
  const bz = (S0, ex, ey, kx, ky, k) => [(1 - k) * (1 - k) * S0[0] + 2 * (1 - k) * k * kx + k * k * ex, (1 - k) * (1 - k) * S0[1] + 2 * (1 - k) * k * ky + k * k * ey];
  FIND.key = key;
  return (FIND.S = { P, s, quiet, amp, meet, hol, clear, cx, cy, r: r0 * lerp(1, st.wide ? 1.5 : 1.35, quiet), af: lerp(1, .5, quiet) * (s > 0 ? .8 : 1), rs: st.wide ? 64 : 48, pr: youRad(st) * 1.5,
    you: bz(yS, cx - ox, cy - oy, cx - st.w * .18, cy + st.h * .38, meet), oth: bz(oS, cx + ox, cy + oy, cx + st.w * .18, cy - st.h * .38, meet) }); }
/* the crowd in five batched paths: filled, filled but dimmed by a hover, the hollow dots' fading fill, their rings, and the dots you are looking at */
const CROWD = { cv: null, key: '' };
function crowdLayer(st, S) { const lit = FIND.gx !== null && S.meet > .9, K = dimK();
  if (S.P < .7 || lit || K) return false; /* still moving, or something on it is lit: draw it directly */
  const key = st.x + ',' + st.y + ',' + st.w + ',' + st.h + ',' + W + ',' + H + ',' + DPR + ',' + C.muted + C.ink + ',' + S.s + ',' + HMASKn;
  if (key !== CROWD.key || !CROWD.cv) { const pad = 8, w = Math.ceil((st.w + 2 * pad) * DPR), h = Math.ceil((st.h + 2 * pad) * DPR);
    if (!CROWD.cv) CROWD.cv = document.createElement('canvas'); if (CROWD.cv.width !== w || CROWD.cv.height !== h) { CROWD.cv.width = w; CROWD.cv.height = h; }
    const g = CROWD.cv.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, (pad - st.x) * DPR, (pad - st.y) * DPR); g.clearRect(st.x - pad, st.y - pad, st.w + 2 * pad, st.h + 2 * pad);
    drawCrowdDirect(st, 1, S, g); CROWD.key = key; CROWD.ox = st.x - pad; CROWD.oy = st.y - pad; CROWD.w = st.w + 2 * pad; CROWD.h = st.h + 2 * pad; }
  ctx.drawImage(CROWD.cv, CROWD.ox, CROWD.oy, CROWD.w, CROWD.h); return true; }
function drawCrowd(st, a, S) { if (crowdLayer(st, S)) return; drawCrowdDirect(st, a, S); }
function drawCrowdDirect(st, a, S, g = ctx) { const H = hollowMask(), K = dimK(), dk = K ? 1 - .62 * HA : 1, r = S.r, lit = FIND.gx !== null && S.meet > .9, rs2 = S.rs * S.rs, rr = Math.max(.5, r - .7);
  const P0 = new Path2D(), P1 = new Path2D(), PF = new Path2D(), PR = new Path2D(), PL = new Path2D(), PRd = new Path2D();
  for (let j = 0; j < NC; j++) { const x = FX[j], y = FY[j], on = lit && (x - FIND.gx) ** 2 + (y - FIND.gy) ** 2 < rs2, kept = !K || K(C0 + j);
    if (H[j] && S.hol > 0) { const R = kept ? PR : PRd; R.moveTo(x + rr, y); R.arc(x, y, rr, 0, TAU); if (S.hol < 1) { PF.moveTo(x + r, y); PF.arc(x, y, r, 0, TAU); } continue; }
    const P = on ? PL : kept ? P0 : P1; P.moveTo(x + r, y); P.arc(x, y, r, 0, TAU); }
  g.fillStyle = C.muted; g.globalAlpha = a * S.af; g.fill(P0); g.globalAlpha = a * S.af * dk; g.fill(P1);
  if (S.hol < 1) { g.globalAlpha = a * S.af * (1 - S.hol); g.fill(PF); }
  g.strokeStyle = C.ink; g.lineWidth = Math.min(1.5, r * .6); g.globalAlpha = a * .95 * S.hol * (S.s > 0 ? .8 : 1); g.stroke(PR); g.globalAlpha *= dk; g.stroke(PRd);
  g.fillStyle = C.ink; g.globalAlpha = a; g.fill(PL); g.globalAlpha = 1; }
regB('find', { scrub: true, td: 1000,
  /* redraw every frame only while something moves by itself: the noise (p under .5) or the pair's orbit, which winds down after 4 s of nothing */
  liveWhen() { return !RM.matches && (!FIND.self || FIND.w > .002); },
  enter() { FIND.gx = null; FIND.self = false; FIND.idle = 0; FIND.w = .55; FIND.key = ''; },
  leave() { /* hand the crowd back to the pool exactly as drawn, so the next scene's travel starts from here */
    const S = FIND.S; if (!S || !FIND.self) return; const H = hollowMask();
    for (let j = 0; j < NC; j++) { const d = DOTS[C0 + j], c = RGB.muted; d.x = FX[j]; d.y = FY[j]; d.r = S.r; d.a = S.af; d.h = H[j] ? S.hol : 0; d.z = 1; d.cr = c[0]; d.cg = c[1]; d.cb = c[2]; } FIND.self = false; },
  tick(st, dt, el, p) { if (PTR && PTR.x >= st.x && PTR.x <= st.x + st.w && PTR.y >= st.y && PTR.y <= st.y + st.h) { FIND.gx = PTR.x; FIND.gy = PTR.y; } else if (!PTR) FIND.gx = null;
    const moved = Math.abs(p - FIND.lp) > 1e-4 || (PTR && (PTR.x !== FIND.lx || PTR.y !== FIND.ly)); FIND.lp = p; if (PTR) { FIND.lx = PTR.x; FIND.ly = PTR.y; }
    FIND.idle = moved ? 0 : FIND.idle + dt; FIND.w = RM.matches ? 0 : .55 * (1 - seg(FIND.idle, 4000, 1500)); FIND.th += FIND.w * dt / 1000;
    FIND.self = RM.matches || el > 1400; },
  layout(st, p, t, el, sub) { const S = findState(st, p, el, sub), H = hollowMask();
    if (!FIND.self) for (let j = 0; j < NC; j++) put(C0 + j, FX[j], FY[j], S.r, H[j] && S.hol > .5 ? 'ink' : 'muted', { h: H[j] ? S.hol : 0, a: S.af });
    you(S.you[0], S.you[1], S.pr); put(OTH, S.oth[0], S.oth[1], S.pr, 'bit'); },
  under(st, a, t, p, el, sub) { const S = el > 1e8 ? findState(st, p, 0, sub) : FIND.S || findState(st, p, el, sub); if (scene === 'find' && FIND.self) drawCrowd(st, 1, S);
    const k = a * seg(S.meet, .85, .15); if (k <= 0) return;
    /* a soft clear ring round the pair once they meet, so the eye lands on them */
    const cx = (S.you[0] + S.oth[0]) / 2, cy = (S.you[1] + S.oth[1]) / 2, R = (st.wide ? 34 : 26);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.globalAlpha = k * .55; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.globalAlpha = k * .25; ctx.beginPath(); ctx.arc(cx, cy, R + 7, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; },
  draw(st, a, t, p, el) { const S = FIND.S; if (el < 1e8 && FIND.gx !== null && S && S.meet > .9) { ctx.globalAlpha = a * .7; ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(FIND.gx, FIND.gy, S.rs, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } },
  over(st, a, t, p, el) { if (el < 1e8) { if (FIND.gx !== null) othLook(FIND.gx, FIND.gy); else othLook(YOU.x, YOU.y); } othDraw(a); },
  hit(st, x, y) { const ph = pairHit(x, y); if (ph === 'you') return youHit('Looking around. Move your pointer and she looks where you do.'); if (ph === 'oth') return othHit();
    const S = FIND.S; if (!S) return null; let i = -1, bd = 81; for (let j = 0; j < NC; j++) { const d = (FX[j] - x) ** 2 + (FY[j] - y) ** 2; if (d < bd) { bd = d; i = j; } } if (i < 0) return null;
    const L = LONE(), H = hollowMask(), hol = L && H[i] && S.hol > .5;
    const html = L ? (hol ? '<b>Lonely a lot of yesterday</b>' : '<b>One dot in a crowd of 200</b>') + 'Hollow dots are the ' + Math.round(L.pct) + '% who felt lonely a lot of yesterday.<span class="m">' + (L.source || 'Gallup') + '.</span>'
      : '<b>One dot in a crowd of 200</b>A crowd, and two dots looking for each other.';
    return { id: hol ? 'hollow' : 'crowd' + (hol ? '' : i), at: [FX[i], FY[i], S.r], keep: hol ? (k => k >= C0 && k < C0 + NC && H[k - C0] === 1) : (k => k === C0 + i), html }; }
});

/* =====================================================================
   cycle: the average day (ATUS 2025), 144 ten-minute slots
   ===================================================================== */
const N = 144;
/* four fills, each a token, validated with the dataviz checker in both themes (see NOTES-B) */
/* dark mode swaps the pale chores fill for p2 (validated: every pair dE 17.4 or more, all four 3:1 against paper) */
/* no legend on the picture (Aaron, round 7): each slot's group is named in its tooltip and in the day table */
const GROUPS = [{ name: 'Sleep and personal care', c: 'p3' }, { name: 'Work and school', c: 'open' }, { name: 'Chores, meals and the rest', get c() { return DARK ? 'p2' : 'quiet'; } }, { name: 'TV and free time', c: 'p1' }];
const DAYD = () => (typeof DATA !== 'undefined' && DATA.day) || { rows: [] };
const DAY = (() => { const D = DAYD(), rows = (D.rows || []).filter(r => r && r.slots > 0), by = {}; rows.forEach(r => { by[r.key] = r; });
  const g = r => { const s = ((r.group || '') + ' ' + r.key + ' ' + (r.label || '')).toLowerCase();
    if (r.key === D.laundryKey || r.key === D.adminKey) return 2; if (/sleep|personal/.test(s)) return 0; if (/\bwork\b|educ|school|class/.test(s)) return 1; if (/leisure|tv|telev|social|game|relax|sport|exercis|computer|free/.test(s)) return 3; return 2; };
  const keys = (D.order && D.order.length ? D.order : rows.map(r => r.key)).filter(k => by[k]); rows.forEach(r => { if (!keys.includes(r.key)) keys.push(r.key); });
  /* ring order: by colour group (adjacent groups always differ), the data's order inside a group; laundry opens the chores arc and admin closes it, so their labels never meet */
  const ord = [0, 1, 2, 3].flatMap(G => { let ks = keys.filter(k => g(by[k]) === G); if (G === 2) { ks = ks.filter(k => k !== D.laundryKey && k !== D.adminKey); if (by[D.laundryKey]) ks.unshift(D.laundryKey); if (by[D.adminKey]) ks.push(D.adminKey); } return ks; });
  const slot = [], first = {}; ord.forEach(k => { const r = by[k]; first[k] = slot.length; for (let s = 0; s < r.slots; s++) slot.push({ r, g: g(r), s }); });
  while (slot.length < N) slot.push(null); slot.length = N;
  const mid = k => first[k] === undefined ? -1 : first[k] + (by[k].slots - 1) / 2;
  const findKey = re => { const r = rows.find(r => re.test((r.key + ' ' + (r.label || '')).toLowerCase())); return r ? r.key : null; };
  return { D, slot, by, first, mid, laundry: first[D.laundryKey] ?? -1, admin: first[D.adminKey] ?? -1, social: D.socialKey,
    /* no TV label (Aaron, round 9: the ordinary is the point, not the screen); TV slots still name themselves on hover */
    big: [[findKey(/sleep/), 'Sleep'], [findKey(/^work|working/), 'Work']].filter(b => b[0]) }; })();
const fmtMin = m => m >= 90 ? 'about ' + (Math.round(m / 6) / 10).toString() + ' hours (' + Math.round(m) + ' minutes)' : 'about ' + Math.round(m) + ' minutes';
const slotColour = j => { const s = DAY.slot[j]; return s ? GROUPS[s.g].c : 'rule'; };
const isGlow = j => j === DAY.laundry || j === DAY.admin;
const glowLabel = j => j === DAY.laundry ? (DAY.by[DAY.D.laundryKey].label || 'Laundry') : (DAY.D.adminLabel || 'Bills and household admin');
function slotHTML(j) { const s = DAY.slot[j]; if (!s) return null; const r = s.r, D = DAY.D, lab = r.key === D.adminKey ? (D.adminLabel || r.label) : r.label;
  let h = '<b>' + lab + '</b>' + fmtMin(r.minutes).replace(/^a/, 'A') + ' a day.';
  if (r.key === D.adminKey && D.adminNote) h += '<span class="m">' + D.adminNote + '</span>';
  if (r.key === D.socialKey && D.socialNote) h += '<span class="m">' + D.socialNote + '</span>';
  return h + '<span class="m">' + GROUPS[s.g].name + '. ' + (D.source || 'American Time Use Survey 2025, BLS') + '.</span>'; }
/* one radius for the whole laundry run (the ordinary card, the Waymond quote and the bagel): Aaron, round 7, the drum
   changed size because each step sized it from its own stage. The radius is the largest that fits all three boxes: the
   drum keeps room for its labels and porthole, the bagel for its scale (the bottom BAND px) and its rim 12px clear of the
   top. The center is per step (Aaron, center lab: centered beats "doesn't move"): the drum at the middle of its box, the
   bagel at the middle of its box minus the scale's band. The engine glides between them, and the drum becomes the bagel
   while they glide together. The radius is cached per screen and card tops. */
const BAND = 46, LAUN = { key: '', R: 0 };
function launR() { const ks = []; steps.forEach((s, k) => { if (s.dataset.scene === 'cycle' || s.dataset.scene === 'bagel') ks.push(k); });
  const key = W + ',' + H + ',' + ks.map(k => { const c = cardOf(steps[k]); return c ? c.style.top : ''; }).join(',');
  if (key === LAUN.key && LAUN.R) return LAUN.R;
  let R = 1e9; for (const k of ks) { const F = safeSt(stageFor(k)), wide = F.wide, labW = wide ? Math.min(210, F.w * .19) : 0;
    R = Math.min(R, F.w / 2 - (wide ? labW : 18), F.h / 2 - (wide ? 48 : 34)); if (steps[k].dataset.scene === 'bagel') R = Math.min(R, ((F.h - BAND) / 2 - 12 - 3) / 1.035); }
  LAUN.key = key; return (LAUN.R = Math.max(50, R)); }
const launNom = (st, bag) => ({ cx: st.x + st.w / 2, cy: bag ? st.y + (st.h - BAND) / 2 : st.y + st.h / 2, R: launR() });
const launGeo = (st, name) => liveGeo(name, launNom(st, name === 'bagel'));
/* geometry: the strip, the coil it rolls out of, and the ring it bends into */
function cyGeo(st) { const wide = st.wide, L = launGeo(st, 'cycle'), R = L.R;
  const pad = wide ? 22 : 12, sp = (st.w - 2 * pad) / N, Rc = N * sp / TAU, base = L.cy - (wide ? 72 : 56); /* the line sits above the centre text, so its middle rises to the ring's top and its ends curl down round the text: nothing sweeps across it */
  return { wide, R, sp, x0: st.x + pad + sp / 2, base, Rc, cx: L.cx, cy: L.cy, rS: cl(sp * .46, 1.5, 3), rR: cl(TAU * R / N * .36, 1.6, 4.4), mid: (N - 1) / 2 }; }
/* any slot j (fractional ok) at radial offset v (px, along the outward normal) and bend b (0 strip, 1 ring), turned by phi */
function bendPos(G, j, v, b, phi) { const bl = b * b, /* curl first, then grow to the ring's spacing, so the ends stay on stage */ spB = lerp(G.sp, TAU * G.R / N, bl), u = (j - G.mid) * spB;
  let x, y, nx = 0, ny = -1;
  if (b < 1e-4) { x = G.ax + u; y = G.ay; }
  else { const kap = b * TAU / (N * spB), thm = Math.min(Math.PI, kap * N / 2 * spB), drop = (1 - Math.cos(thm)) / kap, ax = lerp(G.ax, G.cx, b), ay = lerp(G.ay, G.cy, b) - drop / 2, th = kap * u;
    x = ax + Math.sin(th) / kap; y = ay + (1 - Math.cos(th)) / kap; nx = Math.sin(th); ny = -Math.cos(th); }
  x += nx * v; y += ny * v;
  if (phi) { const c = Math.cos(phi), s = Math.sin(phi), dx = x - G.cx, dy = y - G.cy; x = G.cx + dx * c - dy * s; y = G.cy + dx * s + dy * c; const n0 = nx; nx = n0 * c - ny * s; ny = n0 * s + ny * c; }
  return [x, y, nx, ny]; }
function bpath(G, v, j0, j1, b, phi, move) { const n = b > 1e-4 ? Math.max(2, Math.ceil(Math.abs(j1 - j0) / 2)) : 1;
  for (let i = 0; i <= n; i++) { const [x, y] = bendPos(G, j0 + (j1 - j0) * i / n, v, b, phi); if (i === 0 && move !== false) ctx.moveTo(x, y); else ctx.lineTo(x, y); } }
/* where slot j is (offset v along its outward normal): laid slots go through bendPos, the rest sit on the coil */
function cyAt(S, j, v) { if (j < S.k) return bendPos(S.G, j, v, S.b, S.b > 0 ? S.phi : 0); const c = S.coil, an = Math.PI / 2 + (j - S.k) * TAU / Math.max(N - S.k, 1e-3), nx = Math.cos(an), ny = Math.sin(an);
  return [c.cx + nx * (c.R + v), c.cy + ny * (c.R + v), nx, ny]; }
/* scroll phases */
/* Aaron, round 6: the day starts as a straight line of 144 slots, rolls into a ring, then goes into the drum.
   The line holds until p .34 (the card sticks at p .11 to .17 and lands from the next arrow before .31), bends .36 to .58,
   the porthole closes .58 to .68, and after that scrolling spins the drum. */
const CY_B0 = .36, CY_B1 = .58, CY_P0 = .58, CY_P1 = .68;
const CY = { phi: 0, w: 0, ly: null, S: null, lbl: {} };
/* what under and draw use: this frame's state, or, fading out after the scene changed (el > 1e8), the last frame's state
   (rebuilt from the next scene's p it fell back to the straight strip, a bar across the drum), moved to the live center
   while the handover glides, so the porthole and labels fade where the bagel is forming */
function cyDraw(st, p, el) { const S = CY.S || cyState(st, p, el); if (el < 1e8) return S; const c = cenFor('cycle'); if (!c) return S;
  const dx = c.cx - S.g.cx, dy = c.cy - S.g.cy; if (Math.abs(dx) < .01 && Math.abs(dy) < .01) return S;
  const g = Object.assign({}, S.g, { cx: S.g.cx + dx, cy: S.g.cy + dy, x0: S.g.x0 + dx, base: S.g.base + dy });
  return Object.assign({}, S, { g, G: Object.assign({}, S.G, { cx: g.cx, cy: g.cy, x0: g.x0, base: g.base, ax: S.G.ax + dx, ay: S.G.ay + dy }), coil: Object.assign({}, S.coil, { cx: g.cx, cy: g.cy }) }); }
/* read-only, for the test tools: the cycle labels' fade state */
window.EEAAO_B = { get cycleLabels() { return Object.entries(CY.lbl).map(([j, L]) => ({ j: +j, a: +L.a.toFixed(3), on: L.on })); } };
function cyState(st, p, el, sub) { const g = cyGeo(st), s = subOf(sub), P = s > 0 || RM.matches ? 1 : p;
  /* the whole day is laid from the first frame: no coil any more (a0 = 1, k = N keep the shared label and hit code simple) */
  const a0 = 1, k = N, Rk = 0, off = 0, b = seg(P, CY_B0, CY_B1 - CY_B0), port = seg(P, CY_P0, CY_P1 - CY_P0), coil = { cx: g.cx, cy: g.cy, R: g.R, r: g.rS };
  const G = Object.assign({}, g, { ax: g.x0 + g.mid * g.sp + off, ay: g.base }), spin = P >= CY_P1 - 1e-6, phi = RM.matches ? 0 : CY.phi;
  const T = RM.matches ? 0 : cl((Math.abs(CY.w) - .5) / 4);
  return { g, G, P, s, a0, k, Rk, off, b, port, spin, phi, T, coil, la: 1 - cl((Math.abs(CY.w) - 1.2) / 1.5) }; }
regB('cycle', { scrub: true, live: true, td: 1000, hand: true,
  /* the drum: the nominal ring of slots, out to the porthole once it closes (the drooping dots stay inside it) */
  circle(st, sub, c) { const n = c || launNom(st, false), rR = cl(TAU * n.R / N * .36, 1.6, 4.4), P = subOf(sub) > 0 || RM.matches ? 1 : sp, b = seg(P, CY_B0, CY_B1 - CY_B0),
      ext = n.R + rR + (seg(P, CY_P0, CY_P1 - CY_P0) > 0 ? (st.wide ? 17 : 12) : 0);
    return { cx: n.cx, cy: n.cy, R: n.R, up: ext, down: ext, kind: b >= 1 ? 'drum' : b > 0 ? 'bend' : 'line', y0: st.y, y1: st.y + st.h }; },
  enter() { CY.ly = null; CY.w = 0; CY.lbl = {}; },
  stagger(d, f) { return d.i < N ? 0 : f * STAG; },
  tick(st, dt, el, p) { if (CY.ly === null) CY.ly = scrollY; const dy = scrollY - CY.ly; CY.ly = scrollY; const P = subOf() > 0 ? 1 : p;
    if (RM.matches) { CY.phi = 0; CY.w = 0; return; }
    if (P >= CY_P1 - 1e-6) { /* after the bend: scroll velocity spins the drum, then it settles back to a slow turn */
      /* a pointer resting on the drum stops it, so a slot can be read */
      const S = CY.S, onRing = S && PTR && Math.abs(Math.hypot(PTR.x - S.G.cx, PTR.y - S.G.cy) - S.G.R) < 26;
      CY.w += cl(dy, -120, 120) * .03; const w0 = onRing ? 0 : .16; CY.w = w0 + (CY.w - w0) * Math.exp(-dt / (onRing ? 220 : 900)); CY.w = cl(CY.w, -9, 9); CY.phi += CY.w * dt / 1000; }
    else { CY.w = 0; CY.phi = wrapPi(CY.phi) * Math.exp(-dt / 260); if (Math.abs(CY.phi) < 1e-3) CY.phi = 0; } },
  layout(st, p, t, el, sub) { const S = CY.S = cyState(st, p, el, sub), { g, G, a0, k, off, b, phi, T, coil } = S, rd = lerp(g.rS, g.rR, b);
    for (let j = 0; j < N; j++) { const glow = isGlow(j), c = slotColour(j), big = glow ? 1.45 : 1;
      if (j < k) { let [x, y, , ny] = bendPos(G, j, 0, b, phi);
        /* the load's weight (the original droop, restored): spinning fast, the slots near the top sag in a little, heavier
           ones more, and are caught again on the way round. They never leave the ring's line; the drum keeps its center and size */
        if (T > 0 && ny < 0) { const f = T * g.R * .2 * (-ny) ** 3 * (.55 + .45 * hash(j + 31)); [x, y] = bendPos(G, j, -f, b, phi); }
        put(j, x, y, rd * big, c); }
      else { const [x, y] = cyAt(S, j, 0); put(j, x, y, coil.r * big, c); } }
    /* the pair: inside the ring at rest, at the strip's start while it rolls, then inside the drum */
    const r0 = youRad(st), iy = g.cy + g.R * (st.wide ? .42 : .45), sx = lerp(g.cx, Math.max(st.x + 16, g.x0 + off - 18), a0), sy = lerp(iy, g.base + 16, a0), e = ease(cl(b * 1.3 - .3));
    you(lerp(sx - 9, g.cx - 9, e), lerp(sy, iy, e), r0); put(OTH, lerp(sx + 9, g.cx + 9, e), lerp(sy, iy, e), r0, 'bit'); },
  /* fading out after the scene has changed (el > 1e8) it keeps its last frame's state: rebuilt from the engine's p and SUB
     (the next scene's, so P was 0) it fell back to the straight strip, which phones drew as a bar across the drum */
  under(st, a, t, p, el) { const S = cyDraw(st, p, el), { G, b, port, phi } = S;
    /* the porthole closes over the ring once it is round */
    if (port > 0) { const R = G.R + G.rR + (st.wide ? 12 : 8); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.strokeStyle = C.rule; ctx.lineWidth = st.wide ? 6 : 4;
      ctx.beginPath(); ctx.arc(G.cx, G.cy, R, -Math.PI / 2 + phi, -Math.PI / 2 + phi + TAU * port); ctx.stroke(); ctx.strokeStyle = C.muted; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(G.cx, G.cy, R + (st.wide ? 4.5 : 3.5), -Math.PI / 2 + phi, -Math.PI / 2 + phi + TAU * port); ctx.stroke(); ctx.lineCap = 'butt'; ctx.globalAlpha = 1; }
    /* phones: while the strip is straight each slot is a 14px tick, so the colours read at 360 */
    const th = S.g.sp < 6 ? 14 * (1 - S.b) ** 2 : 0;
    if (th > 1) { ctx.globalAlpha = a; ctx.lineWidth = Math.max(1.3, S.g.sp * .8); ctx.lineCap = 'butt';
      for (let j = 0; j < N && j < S.k; j++) { const [x, y, nx, ny] = bendPos(G, j, 0, b, phi); ctx.strokeStyle = C[slotColour(j)]; ctx.beginPath(); ctx.moveTo(x - nx * th / 2, y - ny * th / 2); ctx.lineTo(x + nx * th / 2, y + ny * th / 2); ctx.stroke(); }
      /* the pale chores run gets one outline, as the dots get their edge */
      if (!DARK && b < .05) { let j0 = -1, j1 = -1; for (let j = 0; j < N && j < S.k; j++) if (DAY.slot[j] && DAY.slot[j].g === 2) { if (j0 < 0) j0 = j; j1 = j; }
        if (j0 >= 0) { const [x0, y0] = bendPos(G, j0, 0, 0, 0), [x1] = bendPos(G, j1, 0, 0, 0), hw = ctx.lineWidth / 2; ctx.strokeStyle = C.p1; ctx.lineWidth = 1; ctx.strokeRect(x0 - hw - .5, y0 - th / 2 - .5, x1 - x0 + 2 * hw + 1, th + 1); } } }
    /* light mode: the chores arc is the palest fill, so a thin p1 edge keeps it visible */
    if (!DARK) { ctx.globalAlpha = a * .8; ctx.strokeStyle = C.p1; ctx.lineWidth = 1;
      for (let j = 0; j < N; j++) { const s = DAY.slot[j]; if (!s || s.g !== 2) continue; const d = DOTS[j]; if (d.a < .1 || d.r < 1.4) continue; ctx.beginPath(); ctx.arc(d.x, d.y, d.r + .4, 0, 7); ctx.stroke(); } }
    ctx.globalAlpha = 1; },
  draw(st, a, t, p, el) { const S = cyDraw(st, p, el), { g, G, b, k, phi } = S, K = dimK(), boxes = [];
    /* the two slots that glow: an ink ring, then a plain label */
    const f13 = FONT(13, 600), f14 = FONT(14, 700), lab = [];
    /* labels show on the resting ring, fade while it rolls up, and return slot by slot as the strip is laid */
    const rest = 1 - S.a0, vis = j => j < k ? seg(k, 1, 3) : rest;
    for (const j of [DAY.laundry, DAY.admin]) { if (j < 0 || vis(j) <= 0) continue; const d = DOTS[j]; if (d.a < .1) continue; ctx.globalAlpha = a * vis(j) * (K && !K(j) ? .4 : 1);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 3.5, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; lab.push([j, glowLabel(j), true]); }
    for (const [key, name] of DAY.big) { if (!st.wide) break; const j = DAY.mid(key); if (j < 0 || (j >= k - 1 && rest <= 0)) continue; lab.push([j, name, false]); }
    const la = a * S.la;
    /* the centre text: decided once per stage size (on when the ring is big enough), always in the same place, and its box
       plus 12px is reserved, so no label can ever push it off. It never blinks. */
    const showC = st.wide || g.R >= 150, fsC = st.wide ? 20 : 17, t1 = 'An average day', t2 = '144 slots of 10 minutes', yC = g.cy - (st.wide ? 10 : 6), wC = Math.max(tw(t1, FONT(fsC, 700)), tw(t2, FONT(13, 500, 'mono')));
    if (showC) boxes.push([g.cx - wC / 2 - 12, yC - 20 - 12, wC + 24, 46 + 24]);
    if (b < .25) { const [lx0, ly0] = bendPos(G, 0, 0, b, 0), [lx1] = bendPos(G, N - 1, 0, b, 0); boxes.push([lx0 - 4, ly0 - 9, lx1 - lx0 + 8, 18]); } /* the straight line itself */
    boxes.push([Math.min(YOU.x, DOTS[OTH].x) - 12, Math.min(YOU.y, DOTS[OTH].y) - 12, Math.abs(YOU.x - DOTS[OTH].x) + 24, Math.abs(YOU.y - DOTS[OTH].y) + 24]); /* and the two of you */
    const isect = q => box => q[0] < box[0] + box[2] && box[0] < q[0] + q[2] && q[1] < box[1] + box[3] && box[1] < q[1] + q[3];
    const frozen = Math.abs(CY.w) > 1.2 && !RM.matches; /* spinning: keep the last decisions, they fade with the spin anyway */
    for (const [j, name, glow] of lab) { const font = glow ? f14 : f13, gap = (b > .5 || rest > .5 ? (st.wide ? 26 : 14) : 14) + (glow ? 4 : 0);
      const lines = !st.wide && tw(name, font) > Math.min(100, g.R * .7) ? fitLines(name, Math.min(100, g.R * .7), font) : [name], w = Math.max(...lines.map(l => tw(l, font))), hh = lines.length * 17;
      /* placements in order of preference: desktop outside the ring; phones inside, else just outside */
      const opts = st.wide ? [[1, 0], [1, 16], [1, 32], [1, 48]] : [[0, 0], [0, 16], [0, 0, -44], [0, 0, 44], [0, 0, -64], [0, 0, 64], [0, 32], [1, 0], [1, 10], [1, 26], [1, 42]];
      const place = ([out, step, dy = 0]) => { const v = out ? gap + step : -(gap + step), [x, y, nx, ny] = cyAt(S, j, v), sgn = out ? 1 : -1,
          al = nx * sgn > .35 ? 'left' : nx * sgn < -.35 ? 'right' : 'center', lx = al === 'left' ? x : al === 'right' ? x - w : x - w / 2,
          ty = (ny * sgn < -.35 ? y - hh + 4 : ny * sgn > .35 ? y + 13 : y - hh / 2 + 12) + dy; return { x, y, al, lx, ty, box: [lx - 3, ty - 13, w + 6, hh + 2], out, step: step || Math.abs(dy) }; };
      const ok = q => !boxes.some(isect(q.box)) && q.box[0] >= st.x && q.box[0] + q.box[2] <= st.x + st.w && q.box[1] >= st.y && q.box[1] + q.box[3] <= st.y + st.h;
      const L = CY.lbl[j] || (CY.lbl[j] = { a: 0, on: false, t: 0, pi: -1 });
      let pi = -1;
      if (frozen) pi = L.pi; else { if (L.pi >= 0 && ok(place(opts[L.pi]))) pi = L.pi; else for (let i = 0; i < opts.length; i++) if (ok(place(opts[i]))) { pi = i; break; } }
      /* hysteresis: a label needs 600ms of clear room before it shows, survives 200ms of being crowded, and fades over 200ms either way */
      if (!frozen) { if (pi >= 0) { L.pi = pi; L.bad = 0; if (!L.on) { L.t += DT; if (L.t >= 600 || RM.matches) L.on = true; } } else { L.bad = (L.bad || 0) + DT; if (L.bad > 200 || RM.matches) { L.on = false; L.t = 0; } } }
      L.a = RM.matches ? (L.on ? 1 : 0) : cl(L.a + (L.on ? 1 : -1) * DT / 200); if (L.a > 0 || L.on) MOV = MOV || (L.a > 0 && L.a < 1) || (!L.on && L.t > 0);
      if (L.pi < 0 || L.a <= 0) continue; const q = place(opts[L.pi]); boxes.push(q.box);
      const cx = cl(q.lx, st.x + 2, st.x + st.w - w - 2), cy = cl(q.ty, st.y + 13, st.y + st.h - hh + 13), A = la * vis(j) * L.a;
      if (q.step > 0 || !q.out) { const [qx, qy] = cyAt(S, j, q.out ? (st.wide ? 7 : 6) : -7), ex = cl(q.x, cx, cx + w), ey = cl(q.y, cy - 12, cy + hh - 12); if (Math.hypot(ex - qx, ey - qy) > 10) { ctx.globalAlpha = A * .8; line(qx, qy, ex, ey, 'muted', 1); ctx.globalAlpha = 1; } }
      lines.forEach((l, i) => txt(l, cx + (q.al === 'right' ? w : q.al === 'center' ? w / 2 : 0), cy + i * 17, { s: glow ? 14 : 13, w: glow ? 700 : 600, al: q.al, a: A * (K && !K(j) ? .5 : 1), c: glow ? 'ink' : 'muted' })); }
    if (showC) { txt(t1, g.cx, yC, { s: fsC, w: 700, al: 'center', a }); txt(t2, g.cx, yC + 20, { s: 13, w: 500, mono: 1, al: 'center', c: 'muted', a }); }
    if (DAY.laundry < 0 && DAY.admin < 0 && !DAY.slot[0]) txt('The day is loading', g.cx, g.cy, { s: 13, al: 'center', c: 'muted', a }); },
  over(st, a, t, p, el) { othLook(YOU.x, YOU.y); othDraw(a); },
  hit(st, x, y) { const S = CY.S; if (!S) return null; const ph = pairHit(x, y); if (ph === 'you') return youHit('Your day, spinning like a load of laundry.'); if (ph === 'oth') return othHit();
    let i = nearDot(x, y, d => d.i < N, S.b > .5 ? 10 : 8);
    if (i < 0 && S.b >= 1) { const G = S.G, dx = x - G.cx, dy = y - G.cy, r = Math.hypot(dx, dy); if (r > G.R - 12 && r < G.R + 12) { const an = wrapPi(Math.atan2(dx, -dy) - S.phi); i = Math.round(an / TAU * N + G.mid); if (i < 0 || i >= N) i = -1; } }
    if (i < 0 || (i >= S.k && S.a0 > .5)) return null; const s = DAY.slot[i]; if (!s) return null; const key = s.r.key;
    return { id: 's' + key, dot: i, below: DOTS[i].y < st.y + 120, keep: j => j < N && DAY.slot[j] && DAY.slot[j].r.key === key, html: slotHTML(i) }; }
});

/* =====================================================================
   the bagel and the googly eye: one set of 700 dots (v1, kept)
   ===================================================================== */
const EYE_K_RGB = [21, 23, 26], EYE_W_RGB = [255, 255, 255];
const SEED = [], SEEDN = []; let N_SEED = 0; for (let i = 0; i < NB; i++) { let h = Math.imul(i ^ 61, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; const s = (h >>> 0) % 100 < 9; SEED.push(s); SEEDN.push(s ? N_SEED++ : -1); }
/* q 0 = bagel (dark ring, light center), 1 = googly eye (light disc, dark pupil). ox, oy = pupil offset; sy = blink squash */
/* the bagel's slow orbit: dots circle the hole, faster near it (about r^-1.5, like a disk round a black hole), and bob a little.
   BSW.ph only advances while the picture is a full bagel, and sw fades the offset out on the way to the googly eye,
   so scrubbing never spins the dots. Callers that pass no sw are unchanged. */
const BSW = { ph: 0, t: 0 };
/* the bagel as floating debris (Aaron, round 8: the golden-angle lattice read as strings, and the orbit's shear wound it into arms).
   Each dot gets its own seeded spot in the ring, scattered evenly but at random (best of 12 candidates, with the rims
   counted as neighbours so dots don't pile up on them; the seeds are scattered first so they never clump). The spots
   are handed out in angle order, so every dot's bagel angle sits next to its googly eye angle and the flip stays a
   radial squeeze. Each dot also gets its own orbit speed (about r^-1.5, give or take 12%), bob and arrival. Seeded:
   the same debris on every load, and nothing changes between frames but the orbit. In units of R. */
const BG = (() => { let s = 0x2545f491; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* a 20 by 20 grid (cells of .1, wider than the dots' spacing) keeps the search to the 3 by 3 cells round a candidate */
  const r0 = .4, px = [], py = [], grid = Array.from({ length: 400 }, () => []), cell = v => Math.min(19, Math.max(0, Math.floor((v + 1) * 10)));
  const near = (x, y) => { const r = Math.hypot(x, y), gx = cell(x), gy = cell(y); let m = Math.min(.01, Math.min(2 * (r - r0), 2 * (1 - r)) ** 2);
    for (let u = Math.max(0, gx - 1); u <= Math.min(19, gx + 1); u++) for (let v = Math.max(0, gy - 1); v <= Math.min(19, gy + 1); v++) for (const k of grid[v * 20 + u]) { const dx = px[k] - x, dy = py[k] - y, d = dx * dx + dy * dy; if (d < m) m = d; } return m; };
  const scatter = n => { const out = []; for (let j = 0; j < n; j++) { let bx = 0, by = 0, bd = -1; for (let c = 0; c < 12; c++) { const a = rnd() * TAU, r = Math.sqrt(r0 * r0 + (1 - r0 * r0) * rnd()), x = Math.cos(a) * r, y = Math.sin(a) * r, d = near(x, y); if (d > bd) { bd = d; bx = x; by = y; } } grid[cell(by) * 20 + cell(bx)].push(px.length); px.push(bx); py.push(by); out.push([Math.atan2(by, bx), Math.hypot(bx, by)]); } return out; };
  const A = new Float32Array(NB), Rr = new Float32Array(NB), D = new Float32Array(NB), Wv = new Float32Array(NB), BP = new Float32Array(NB), BF = new Float32Array(NB), DA = new Float32Array(NB), DP = new Float32Array(NB), DF = new Float32Array(NB), DL = new Float32Array(NB), FC = new Float32Array(NB), FS = new Float32Array(NB);
  const deal = (pts, ids) => { const ang = i => ((i * GA) % TAU + TAU) % TAU; pts.sort((a, b) => ((a[0] + TAU) % TAU) - ((b[0] + TAU) % TAU)); ids.sort((a, b) => ang(a) - ang(b)); ids.forEach((i, k) => { A[i] = pts[k][0]; Rr[i] = pts[k][1]; }); };
  const seeds = [], rest = []; for (let i = 0; i < NB; i++) (SEED[i] ? seeds : rest).push(i);
  deal(scatter(seeds.length), seeds); deal(scatter(rest.length), rest);
  for (let i = 0; i < NB; i++) { D[i] = wrapPi(A[i] - i * GA); Wv[i] = Math.pow(r0 / Rr[i], 1.5) * (.88 + .24 * rnd()); BP[i] = rnd() * TAU; BF[i] = .5 + .6 * rnd(); DL[i] = rnd();
    /* a slow wander in and out as well, never past the rims, so the shear can't keep lining up the same neighbours */
    DA[i] = Math.max(0, Math.min(.04, Rr[i] - r0 - .03, .985 - Rr[i])); DP[i] = rnd() * TAU; DF[i] = .07 + .1 * rnd();
    /* arrival: from a little further out and a little behind on its orbit, so the debris drifts in and settles */
    const b = .3 + .45 * rnd(), k = 1.04 + .14 * rnd(); FC[i] = Math.cos(-b) * k; FS[i] = Math.sin(-b) * k; }
  return { D, R: Rr, W: Wv, BP, BF, DA, DP, DF, DL, FC, FS }; })();
function eyeDot(i, cx, cy, R, q, ox, oy, sy, sw = 0) { const Rin = R * .4, Rp = R * .47, f = (i + .5) / NB, rb0 = BG.R[i] * R,
    a = i * GA + BG.D[i] * (1 - q) + (sw ? wrapPi(BSW.ph * BG.W[i]) * sw : 0),
    rb = sw ? cl(rb0 + (Math.sin(BSW.t * BG.BF[i] + BG.BP[i]) * .012 + Math.sin(BSW.t * BG.DF[i] + BG.DP[i]) * BG.DA[i]) * R * sw, Rin * 1.02, R) : rb0, tw2 = Math.sin(Math.PI * q) * .8 * (rb / R),
    px = cx + ox * q, py = cy + oy * q, rB = R * .0262 * Math.sqrt(720 / NB); let x, y, r, c;
  if (SEED[i]) { const s = SEEDN[i], Rh = Rp * .25, hr = Rh * Math.sqrt((s + .5) / N_SEED), ha = s * GA; x = lerp(cx + Math.cos(a + tw2) * rb, px - Rp * .34 + Math.cos(ha) * hr, q); y = lerp(cy + Math.sin(a + tw2) * rb, py - Rp * .34 + Math.sin(ha) * hr, q); r = lerp(rB * .8, Rh * .21, q); c = EYE_W_RGB; }
  else { const rr = lerp(rb, Rp * .95 * Math.sqrt(f), q), an = a + tw2; x = px + Math.cos(an) * rr; y = py + Math.sin(an) * rr; r = lerp(rB, Rp * .042, q); c = EYE_K_RGB; }
  return [x, cy + (y - cy) * sy, r, c]; }
function eyeUnder(cx, cy, R, q, ox, oy, sy, a, fade) { const Rin = R * .4, Rp = R * .47, qq = cl(q), rS = lerp(Rin * 1.02, R, qq);
  const rim = (1 - seg(qq, 0, .35)) * fade; if (rim > 0) { ctx.globalAlpha = a * rim; ctx.strokeStyle = C.bit; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R * 1.035 + 3, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = a;
  ctx.fillStyle = fade < 1 ? dither(EYE_W, fade) : EYE_W; ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(.5, rS), Math.max(.5, rS * sy), 0, 0, 7); ctx.fill();
  const o = seg(qq, .72, .28) * fade; if (o > 0) { ctx.strokeStyle = EYE_K; ctx.lineWidth = 3; ctx.globalAlpha = a * o; ctx.beginPath(); ctx.ellipse(cx, cy, R + 1.5, Math.max(.5, (R + 1.5) * sy), 0, 0, 7); ctx.stroke(); }
  const pd = seg(qq, .62, .38) * fade; if (pd > 0) { ctx.globalAlpha = a; ctx.fillStyle = dither(EYE_K, pd); ctx.beginPath(); ctx.ellipse(cx + ox * q, cy + oy * q * sy, Rp * 1.03, Math.max(.5, Rp * 1.03 * sy), 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; }
/* the pupil's glint: seeds gather there, and a solid disc on top keeps it crisp */
function eyeGlint(cx, cy, R, q, ox, oy, sy, a) { const k = seg(cl(q), .7, .3); if (k <= 0 || a <= 0) return; const Rp = R * .47, Rh = Rp * .25 * 1.3, x = cx + ox * q - Rp * .34, y = cy + (oy * q - Rp * .34) * sy;
  ctx.globalAlpha = a; ctx.fillStyle = k < 1 ? dither(EYE_W, k) : EYE_W; ctx.beginPath(); ctx.ellipse(x, y, Rh, Math.max(.5, Rh * sy), 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
/* a googly pupil: springs toward the pointer, falls with gravity, jiggles when you scroll */
const PUP = { ox: 0, oy: 0, vx: 0, vy: 0, ly: null,
  tick(dt, cx, cy, R, tx, ty) { const lim = R * .53 * .8; if (this.ly === null) this.ly = scrollY; const dy = scrollY - this.ly; this.ly = scrollY;
    if (RM.matches) { this.ox = tx === undefined ? 0 : tx; this.oy = ty === undefined ? 0 : ty; return; }
    if (tx === undefined) { if (PTR) { const dx = PTR.x - cx, dd = PTR.y - cy, m = Math.hypot(dx, dd) || 1, s = Math.min(lim, m * .4) / m; tx = dx * s; ty = dd * s; } else { tx = 0; ty = lim * .5; } }
    this.vy -= cl(dy, -80, 80) * 4;
    for (let s = dt; s > 0; s -= 16) { const h = Math.min(16, s) / 1000; this.vx += (95 * (tx - this.ox) - 5 * this.vx) * h; this.vy += (95 * (ty - this.oy) - 5 * this.vy) * h; this.ox += this.vx * h; this.oy += this.vy * h; }
    const m = Math.hypot(this.ox, this.oy); if (m > lim) { this.ox *= lim / m; this.oy *= lim / m; } } };

/* =====================================================================
   bagel, "It's all about perspective": scrub from bagel to googly eye (v1). The scale under it is a real slider:
   the scroll position is the one source of truth. Dragging the handle (or arrow keys on it, or the flip button,
   or a tap on the bagel) scrolls the page; the page's progress moves the handle and the picture.
   ===================================================================== */
const flipBtn = document.getElementById('flip-btn');
/* the bagel has the drum's radius, centered in its box above the scale's band; the scale stays at the foot of its own stage */
function bagGeo(st) { const L = launGeo(st, 'bagel'); return { cx: L.cx, cy: L.cy, R: L.R, sy: st.y + st.h - 14 }; }
const bagQ = p => { const q = ease(cl((p - .08) / .8)); return RM.matches ? (q < .5 ? 0 : 1) : q; };
function scaleGeo(st) { const g = bagGeo(st), f = FONT(14, 600), wl = tw('bagel', f), wr = tw('googly eye', f), L = Math.min(st.w - wl - wr - 40, 360); return { x0: g.cx - L / 2 + (wl - wr) / 2, x1: g.cx + L / 2 + (wl - wr) / 2, y: g.sy - 5 }; }
const BAG = { st: null, drag: false, id: -1, want: -1 };
const bagTo = (p, smooth) => { p = cl(p); BAG.want = p; const f = typeof scrollToP === 'function' ? scrollToP : null; if (f) f('bagel', p, smooth && !RM.matches ? 'smooth' : 'instant'); kick(); };
const bagText = p => { const q = bagQ(p); return q < .25 ? 'Bagel' : q > .75 ? 'Googly eye' : 'Halfway between'; };
/* the handle: a real slider element laid over the yellow dot on the scale (44px target, keyboard, aria) */
const bagThumb = (() => { const host = document.querySelector('.step[data-scene="bagel"]'); if (!host) return null; const t = document.createElement('div'), card = host.querySelector('.card'), fb = card && card.querySelector('#flip-btn');
  t.id = 'bagel-slider'; t.setAttribute('role', 'slider'); t.tabIndex = 0; t.setAttribute('aria-label', 'Perspective, from bagel to googly eye'); t.setAttribute('aria-valuemin', '0'); t.setAttribute('aria-valuemax', '100'); t.setAttribute('aria-valuenow', '0'); t.setAttribute('aria-valuetext', 'Bagel');
  if (document.getElementById('flip-help')) t.setAttribute('aria-describedby', 'flip-help');
  Object.assign(t.style, { position: 'fixed', left: '0px', top: '0px', width: '44px', height: '44px', margin: '-22px 0 0 -22px', borderRadius: '50%', zIndex: '5', pointerEvents: 'none', opacity: '0', touchAction: 'pan-y', cursor: 'grab', outlineOffset: '2px' });
  /* in the tab order where its card is, just before Flip it */
  if (fb) fb.parentNode.insertBefore(t, fb); else host.insertBefore(t, host.firstChild);
  t.addEventListener('focus', () => { if (scene !== 'bagel') bagTo(sp && scene === 'bagel' ? sp : 0); });
  const fromX = cx => { const s = scaleGeo(BAG.st || ST); return (cx - s.x0) / (s.x1 - s.x0); };
  t.addEventListener('pointerdown', e => { if (e.button > 0) return; BAG.drag = true; BAG.id = e.pointerId; try { t.setPointerCapture(e.pointerId); } catch (_) {} t.style.cursor = 'grabbing'; e.preventDefault(); });
  t.addEventListener('pointermove', e => { if (!BAG.drag || e.pointerId !== BAG.id) return; bagTo(fromX(e.clientX)); });
  const end = e => { if (!BAG.drag) return; BAG.drag = false; t.style.cursor = 'grab'; try { t.releasePointerCapture(BAG.id); } catch (_) {} };
  t.addEventListener('pointerup', end); t.addEventListener('pointercancel', end); t.addEventListener('lostpointercapture', end);
  t.addEventListener('keydown', e => { const p = BAG.want >= 0 && Math.abs(BAG.want - sp) < .02 ? BAG.want : sp, st = { ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1, PageUp: .25, PageDown: -.25 }[e.key];
    if (st !== undefined) { bagTo(p + st); e.preventDefault(); } else if (e.key === 'Home') { bagTo(0); e.preventDefault(); } else if (e.key === 'End') { bagTo(1); e.preventDefault(); } });
  const ring = on => { t.style.outline = on ? '3px solid ' + (C.onfield || '#fff') : ''; };
  t.addEventListener('focus', () => ring(t.matches(':focus-visible'))); t.addEventListener('blur', () => ring(false));
  return t; })();
function bagSync(p) { const v = String(Math.round(cl(p) * 100)), txt0 = bagText(p), on = bagQ(p) >= .5 ? 'true' : 'false';
  if (bagThumb) { if (bagThumb.getAttribute('aria-valuenow') !== v) bagThumb.setAttribute('aria-valuenow', v); if (bagThumb.getAttribute('aria-valuetext') !== txt0) bagThumb.setAttribute('aria-valuetext', txt0); }
  if (flipBtn && flipBtn.getAttribute('aria-pressed') !== on) flipBtn.setAttribute('aria-pressed', on); }
/* flip: go to the other end through the scroll, so the picture and the page always agree */
function flip() { const to = bagQ(sp) >= .5 ? 0 : 1; say('flip-out', to ? 'Googly eye.' : 'Bagel.'); bagTo(to, true); }
if (flipBtn) { flipBtn.setAttribute('aria-pressed', 'false'); flipBtn.addEventListener('click', flip); }
regB('bagel', { field: true, scrub: true, live: true, td: 1200, hand: true,
  circle(st, sub, c) { const n = c || launNom(st, true), ext = n.R * 1.035 + 3; return { cx: n.cx, cy: n.cy, R: n.R, up: ext, down: ext, kind: bagQ(sp) < .5 ? 'bagel' : 'eye', y0: st.y, y1: st.y + st.h }; },
  /* the drum's slots swing round the drum's own center on their way into the bagel, so none bulges up or down */
  polar: () => { const g = bagGeo(safeSt(ST)); return [g.cx, g.cy]; },
  /* into the bagel each dot sets off at its own random moment, so nothing arrives in rows; into the eye (from below) the old
     centre-out order stays */
  stagger(d, f) { return d.i < NB && bagQ(sp) < .5 ? 60 + BG.DL[d.i] * 700 : 100 + (d.i / NB) * 650; },
  enter() { PUP.ox = PUP.oy = PUP.vx = PUP.vy = 0; PUP.ly = null; if (bagThumb) { bagThumb.style.opacity = '1'; bagThumb.style.pointerEvents = 'auto'; } },
  leave() { BAG.drag = false; if (bagThumb) { bagThumb.style.opacity = '0'; bagThumb.style.pointerEvents = 'none'; } },
  tick(st, dt, el, p) { BAG.st = st; const g = bagGeo(st); PUP.tick(dt, g.cx, g.cy, g.R); bagSync(p);
    if (!RM.matches) { if (bagQ(p) < .05) BSW.ph += dt / 1000 * .38; BSW.t += dt / 1000; } },
  tap(st, x, y) { const g = bagGeo(st); if (Math.hypot(x - g.cx, y - g.cy) < g.R + 8) flip(); },
  layout(st, p) { const g = bagGeo(st), q = bagQ(p), sw = RM.matches ? 0 : 1 - ease(cl((q - .05) / .45)); for (let i = 0; i < NB; i++) { const [x, y, r, c] = eyeDot(i, g.cx, g.cy, g.R, q, PUP.ox, PUP.oy, 1, sw), dx = x - g.cx, dy = y - g.cy;
      put(i, x, y, r, c, { from: q < .5 ? [g.cx + dx * BG.FC[i] - dy * BG.FS[i], g.cy + dx * BG.FS[i] + dy * BG.FC[i]] : [g.cx, g.cy] }); }
    /* the handle is the yellow dot: its place on the scale is the step's progress */
    const s = scaleGeo(st), yx = lerp(s.x0, s.x1, cl(p)); you(yx, s.y, 7); put(OTH, yx, s.y - 17, 6, 'bit'); },
  under(st, a, t, p) { const g = bagGeo(st); eyeUnder(g.cx, g.cy, g.R, bagQ(p), PUP.ox, PUP.oy, 1, a, 1); },
  draw(st, a, t, p) { const g = bagGeo(st), q = bagQ(p); eyeGlint(g.cx, g.cy, g.R, q, PUP.ox, PUP.oy, 1, a); const s = scaleGeo(st), u = q; ctx.globalAlpha = a; line(s.x0, s.y, s.x1, s.y, 'onfield', 1.5); line(s.x0, s.y - 5, s.x0, s.y + 5, 'onfield', 1.5); line(s.x1, s.y - 5, s.x1, s.y + 5, 'onfield', 1.5); ctx.globalAlpha = 1;
    txt('bagel', s.x0 - 12, s.y + 5, { s: 14, w: u < .5 ? 700 : 500, al: 'right', c: u < .5 ? 'onfield' : 'bit', a });
    txt('googly eye', s.x1 + 12, s.y + 5, { s: 14, w: u >= .5 ? 700 : 500, c: u >= .5 ? 'onfield' : 'bit', a }); },
  over(st, a, t, p, el) { othLook(YOU.x, YOU.y); othDraw(a);
    /* keep the slider element on the yellow dot, and a soft ring round the dot so it reads as a handle */
    if (scene === 'bagel') { ctx.globalAlpha = a * (BAG.drag ? .9 : .5); ctx.strokeStyle = C.onfield; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(YOU.x, YOU.y, YOU.r + 5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
      if (bagThumb) { const l = Math.round(YOU.x) + 'px', tp = Math.round(YOU.y) + 'px'; if (bagThumb.style.left !== l) bagThumb.style.left = l; if (bagThumb.style.top !== tp) bagThumb.style.top = tp; } } },
  hit(st, x, y) { const g = bagGeo(st), q = bagQ(sp), ph = pairHit(x, y);
    if (ph === 'you') return youHit('The handle. Drag or scroll to change how you see it.'); if (ph === 'oth') return othHit();
    if (Math.hypot(x - g.cx, y - g.cy) > g.R + 6) return null;
    return q < .5 ? { id: 'bag', at: [g.cx, g.cy, g.R], keep: () => true, html: '<b>An everything bagel</b>It holds everything, so nothing matters. Tap to flip it.' }
      : { id: 'eye', at: [g.cx, g.cy, g.R], keep: () => true, html: '<b>A googly eye</b>Waymond sticks these on things. It\'s the bagel flipped, and it means seeing the good. Tap to flip it.' }; }
});

/* =====================================================================
   kind: eleven ink dots charge; each one that gets close gains a googly eye, turns bit and softens into orbit
   ===================================================================== */
const NK = 11, KW = Array.from({ length: NK }, () => ({ e: { x: 0, v: 0 }, w: { x: 0, v: 0 } }));
let K_HOV = -1;
function kindGeo(st) { const cx = st.x + st.w / 2, cy = st.y + st.h / 2, rx = st.w / 2 - 12, ry = st.h / 2 - 12, m = Math.min(st.w, st.h) / 2, rO = Math.max(48, m * .62); return { cx, cy, rx, ry, rO, r: st.wide ? 9 : 7.5 }; }
const kS = i => .04 + i * .056, kC = i => kS(i) + .12;
function kindPos(g, i, P, el) { const a0 = -Math.PI / 2 + (i + .5) * TAU / NK + .17 * Math.sin(i * 2.3), S = [g.cx + Math.cos(a0) * g.rx, g.cy + Math.sin(a0) * g.ry], ro = g.rO * (.6 + .4 * ((i * 7) % NK) / (NK - 1)), rr = ro + g.rO * .12;
  const u = cl((P - kS(i)) / (kC(i) - kS(i))), tau = seg(P, kC(i), .14);
  const dr = RM.matches ? 0 : el / 1000 * .22, ad = a0 + dr; /* one slow shared turn: they aim at a point that drifts with it */
  if (P < kC(i)) { const k = u * u; return { x: lerp(S[0], g.cx + Math.cos(ad) * rr, k), y: lerp(S[1], g.cy + Math.sin(ad) * rr, k), soft: 0 }; }
  /* the path bends sideways, then all of them share one slow turn, so no two orbits meet */
  const dir = i % 2 ? 1 : -1, an = ad + dir * .55 * Math.sin(Math.PI * tau), rad = lerp(rr, ro, tau);
  return { x: g.cx + Math.cos(an) * rad, y: g.cy + Math.sin(an) * rad, soft: tau }; }
regB('kind', { scrub: true, live: true, td: 1000,
  /* kind/0 has no circle yet (the eleven charge in from the edges); kind/1 is the ring of eyes, centered on its stage */
  circle(st, sub) { if (subOf(sub) < 1) return null; const g = kindGeo(st), e = g.rO + g.r * 1.25; return { cx: g.cx, cy: g.cy, R: g.rO, up: e, down: e, kind: 'eyes', y0: st.y, y1: st.y + st.h }; },
  enter() { K_HOV = -1; },
  tick(st, dt, el, p) { const P = subOf() > 0 || RM.matches ? 1 : p; const h = HOVD && HA > 0 && /^k\d/.test(HOVD.id) ? +HOVD.id.slice(1) : -1;
    if (h !== K_HOV) { if (h >= 0) KW[h].w.v += 26; K_HOV = h; }
    for (let i = 0; i < NK; i++) { spr(KW[i].e, P >= kC(i) ? 1 : 0, 170, 12); spr(KW[i].w, 0, 170, 7); } },
  layout(st, p, t, el, sub) { const g = kindGeo(st), P = subOf(sub) > 0 || RM.matches ? 1 : p;
    for (let i = 0; i < NK; i++) { const q = kindPos(g, i, P, el), wob = KW[i].w.x, e = Math.max(0, KW[i].e.x), tx = i === K_HOV && PTR ? PTR.x : YOU.x, ty = i === K_HOV && PTR ? PTR.y : YOU.y;
      put(i, q.x + wob * .4, q.y - wob * .25, g.r * (1 + wob * .02), mixRGB(RGB.ink, RGB.bit, q.soft), { eye: e * 1.25, look: lookAt(q.x, q.y, tx, ty) }); }
    you(g.cx - 9, g.cy, youRad(st)); put(OTH, g.cx + 9, g.cy, youRad(st), 'bit'); },
  draw(st, a, t, p, el) { const g = kindGeo(st), P = subOf() > 0 || RM.matches || el > 1e8 ? 1 : p;
    /* hard straight lines while they charge */
    ctx.lineCap = 'round'; for (let i = 0; i < NK; i++) { if (P < kS(i) || P >= kC(i)) continue; const d = DOTS[i], a0 = -Math.PI / 2 + (i + .5) * TAU / NK + .17 * Math.sin(i * 2.3), S = [g.cx + Math.cos(a0) * g.rx, g.cy + Math.sin(a0) * g.ry];
      ctx.globalAlpha = a * .35; line(S[0], S[1], d.x, d.y, 'ink', 1.5); } ctx.globalAlpha = 1; },
  over(st, a) { othLook(YOU.x, YOU.y); othDraw(a); },
  hit(st, x, y) { const ph = pairHit(x, y); if (ph === 'you') return youHit('Standing your ground.'); if (ph === 'oth') return othHit();
    const i = nearDot(x, y, d => d.i < NK, 12); if (i < 0) return null; const soft = KW[i].e.x > .5;
    return { id: 'k' + i, dot: i, keep: () => true, html: soft ? '<b>Softened</b>It came in swinging, got a googly eye and calmed down.' : '<b>Charging</b>Coming straight at you.' }; }
});

/* =====================================================================
   oscars: the eleven line up as the nominations, seven filled (won), four hollow (nominated)
   ===================================================================== */
const OSC = () => ((typeof DATA !== 'undefined' && DATA.oscars) || []).map(o => Array.isArray(o) ? { cat: o[0], who: '', won: o[1] } : o);
const OSC_SHORT = c => { const s = c.replace(/^Best /, ''); return { 'Picture': 'Picture', 'Director': 'Director', 'Actress': 'Actress', 'Supporting Actor': 'Supp. actor', 'Supporting Actress': 'Supp. actress', 'Original Screenplay': 'Screenplay', 'Film Editing': 'Editing', 'Original Score': 'Score', 'Original Song': 'Song', 'Costume Design': 'Costumes' }[s] || s; };
const isQuan = o => /supporting actor/i.test(o.cat) && !/actress/i.test(o.cat);
function oscGeo(st, n) { const wide = st.wide, per = wide ? n : 6, rows = Math.ceil(n / per), gap = wide ? Math.min(98, (st.w - 40) / per) : Math.min(56, (st.w - 24) / per), r = wide ? cl(gap * .22, 14, 22) : 12, rh = wide ? 0 : 58,
    cx = st.x + st.w / 2, y0 = st.y + st.h / 2 - (wide ? 19 : rh / 2 + 18);
  const pos = k => { const row = Math.floor(k / per), inRow = row < rows - 1 ? per : n - per * (rows - 1), c = k - row * per; return [cx + (c - (inRow - 1) / 2) * gap, y0 + row * rh]; };
  return { pos, r, gap, y0, cx, rows, rh, wide, by: y0 + (rows - 1) * rh }; }
function oscHTML(o) { return '<b>' + o.cat + '</b>' + (o.who ? o.who + '<br>' : '') + (o.won ? 'Won, March 2023' : 'Nominated') + (/actress/i.test(o.cat) && !o.won ? '<span class="m">Lost to her co-star Jamie Lee Curtis.</span>' : '') + (isQuan(o) ? '<span class="m">For playing Waymond.</span>' : '') + '<span class="m">95th Academy Awards.</span>'; }
regB('oscars', { td: 1000,
  tick() { const O = OSC(); for (let i = 0; i < NK; i++) spr(KW[i].e, O[i] && isQuan(O[i]) ? 1 : 0, 170, 12); },
  layout(st) { const O = OSC(), g = oscGeo(st, O.length || NK);
    O.forEach((o, k) => { if (k >= NK) return; const [x, y] = g.pos(k), e = Math.max(0, KW[k].e.x); put(k, x, y, g.r, o.won ? 'work' : 'ink', { h: o.won ? 0 : 1, eye: e * .9, look: lookAt(x, y, PTR ? PTR.x : YOU.x, PTR ? PTR.y : YOU.y) }); });
    /* desktop: the pair stands just under Quan's label; phones: under the row */
    const qi = O.findIndex(isQuan), [qx] = g.wide && qi >= 0 ? g.pos(qi) : [g.cx], py = g.by + (g.wide ? g.r + 84 : 62); you(qx - 9, py, youRad(st)); put(OTH, qx + 9, py, youRad(st), 'bit'); },
  draw(st, a) { const O = OSC(), g = oscGeo(st, O.length || NK), won = O.filter(o => o.won).length, nom = O.length - won;
    /* legend with counts, so filled against hollow never rests on colour alone */
    /* a headline count ("11 nominations, 7 wins"), then what filled and hollow mean */
    const items = [['Won', 1], ['Nominated, didn\'t win', 0]], f = FONT(13, 600); let tot = 0; items.forEach(([s]) => { tot += 18 + tw(s, f) + 20; }); let x = g.cx - (tot - 20) / 2; const y = g.y0 - g.r - (g.wide ? 40 : 30);
    txt(O.length + ' nominations, ' + won + ' wins', g.cx, y - 22, { s: 14, w: 700, al: 'center', a });
    for (const [s, w] of items) { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x + 6, y - 4.5, 6, 0, 7); if (w) { ctx.fillStyle = C.work; ctx.fill(); } else { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.globalAlpha = 1; txt(s, x + 18, y, { s: 13, w: 600, a }); x += 18 + tw(s, f) + 20; }
    if (g.wide) O.forEach((o, k) => { const [px, py] = g.pos(k), sh = o.short || OSC_SHORT(o.cat), L = fitLines(sh, g.gap - 8, FONT(14, 600));
      /* two nominees in one category: their surnames tell them apart */
      if (O.filter(q => (q.short || OSC_SHORT(q.cat)) === sh).length > 1 && o.who) L.push(o.who.split(' ').pop());
      L.forEach((l, i) => txt(l, px, py + g.r + 24 + i * 17, { s: 14, w: o.won ? 600 : 500, al: 'center', c: o.won ? 'ink' : 'muted', a })); }); },
  over(st, a) { othLook(YOU.x, YOU.y); othDraw(a); },
  hit(st, x, y) { const ph = pairHit(x, y); if (ph === 'you') return youHit('In the lineup.'); if (ph === 'oth') return othHit();
    const O = OSC(), i = nearDot(x, y, d => d.i < Math.min(NK, O.length), 14); if (i < 0) return null; return { id: 'o' + i, dot: i, html: oscHTML(O[i]) }; }
});

/* =====================================================================
   letgo: she starts tethered to you, straining toward the bagel's hole. The reader's press lets go: she falls in,
   circles once and comes back by herself. Pressing again (or tapping her) holds on again.
   ===================================================================== */
const LG = { rx: null, ry: null, st: 'held', t0: 0, x: 0, y: 0, rr: 0, an: 0, ax: 0, ay: 0, anc: true, touched: false, drag: false, moved: false, was: false, ign: 0, ys: { x: 0, v: 0 }, xs: { x: 0, v: 0 }, fx: 0, fy: 0, fr: 0, fa: 0, played: false };
const lgBtn = document.getElementById('letgo-btn');
/* centered in its box (center lab). Desktop: the bagel alone, since you rest beside it. Phones: the bagel plus the tether and
   the resting dots under it, as one group. The radius grows on the quote (that beat stays); the engine glides both. */
function lgNom(st) { const wide = st.wide, cx = st.x + st.w / 2, R = Math.max(46, Math.min(st.w * (wide ? .2 : .3), st.h * .27)), up = R * 1.035 + 3, mid = st.y + st.h / 2;
  if (wide) return { cx, cy: mid, R };
  /* the group runs from the rim to the resting dots, R + 84 under the center (or at the stage foot): its middle on the box's */
  const yr = youRad(st) + 1, bot = st.y + st.h - 20; let cy = mid - (R + 84 + yr - up) / 2; if (cy + R + 84 > bot) cy = 2 * mid - bot - yr + up;
  return { cx, cy, R }; }
const lgRest = (st, n) => [n.cx - (st.wide ? n.R + 110 : 12), st.wide ? n.cy + n.R * .5 : Math.min(st.y + st.h - 20, n.cy + n.R + 84)];
function lgGeo(st) { const n = liveGeo('letgo', lgNom(st)); return { cx: n.cx, cy: n.cy, R: n.R, rest: lgRest(st, n) }; }
/* one label ("Let go", C's markup); aria-pressed is true once you have let go */
function lgSync() { if (lgBtn) lgBtn.setAttribute('aria-pressed', LG.st === 'held' ? 'false' : 'true'); }
function lgHold() { if (LG.st === 'held') return; const d = DOTS[OTH]; LG.st = 'held'; LG.anc = false; LG.ax = d.x; LG.ay = d.y; LG.t0 = EL; LG.touched = true; lgSync(); say('letgo-out', 'Holding on again.'); kick(); }
function lgLet(auto) { if (LG.st !== 'held') return; const d = DOTS[OTH], st = safeSt(ST), g = lgGeo(st); LG.st = 'fall'; LG.t0 = EL; LG.fx = d.x; LG.fy = d.y; LG.fr = Math.hypot(d.x - g.cx, d.y - g.cy); LG.fa = Math.atan2(d.y - g.cy, d.x - g.cx); if (!auto) LG.touched = true;
  if (RM.matches) { LG.st = 'beside'; say('letgo-out', 'You let go. She came back by herself.'); } else say('letgo-out', 'You let go.'); lgSync(); kick(); }
const lgToggle = () => LG.st === 'held' ? lgLet() : lgHold();
if (lgBtn) { lgBtn.setAttribute('aria-pressed', 'false'); lgBtn.addEventListener('click', () => { LG.touched = true; lgToggle(); }); }
function lgOther(st, el) { const g = lgGeo(st), sub = subOf();
  if (sub > 0 || LG.st === 'beside') return [YOU.x + 17, YOU.y - 3, 0];
  if (LG.st === 'held') { if (LG.anc) { const an = Math.atan2(g.rest[1] - g.cy, g.rest[0] - g.cx); LG.ax = g.cx + Math.cos(an) * g.R * 1.08; LG.ay = g.cy + Math.sin(an) * g.R * 1.08; } /* at the rim, pulled toward the hole, held by you */
    if (RM.matches) return [LG.ax, LG.ay, 0]; const d = Math.hypot(YOU.x - LG.ax, YOU.y - LG.ay), strain = cl((d - 60) / 170), t = el / 1000, sh = strain * 5;
    return [LG.ax + Math.sin(t * 61) * sh + Math.sin(t * 37) * sh * .5, LG.ay + Math.cos(t * 53) * sh, strain]; }
  if (LG.st === 'fall') { const u = (el - LG.t0) / 1000, g2 = g, rIn = g2.R * .22;
    if (u < .8) { const k = ease(u / .8), an = LG.fa + k * 1.2, r = lerp(LG.fr, rIn, k * k); return [g2.cx + Math.cos(an) * r, g2.cy + Math.sin(an) * r, 0]; }
    if (u < 2.2) { const an = LG.fa + 1.2 + TAU * ease((u - .8) / 1.4); return [g2.cx + Math.cos(an) * rIn, g2.cy + Math.sin(an) * rIn, 0]; }
    const k = ease(cl((u - 2.2) / 1.2)), an = LG.fa + 1.2, s0 = [g2.cx + Math.cos(an) * rIn, g2.cy + Math.sin(an) * rIn], e = [YOU.x + 17, YOU.y - 3], h = Math.sin(Math.PI * k) * 40;
    if (u >= 3.4) { LG.st = 'beside'; say('letgo-out', 'She came back by herself.'); lgSync(); }
    return [lerp(s0[0], e[0], k), lerp(s0[1], e[1], k) - h, 0]; }
  /* drift: the bagel's slow pull */
  LG.rr = RM.matches ? g.R * 1.25 : approach(LG.rr, g.R * 1.22, 2600, .2); LG.an += RM.matches ? 0 : DT / 1000 * .35; return [g.cx + Math.cos(LG.an) * LG.rr, g.cy + Math.sin(LG.an) * LG.rr, 0]; }
regB('letgo', { field: true, live: true, td: 1100, hand: true,
  /* the dots swing round the bagel only on a gliding handover (from here); from any other scene they travel straight, so
     none swings wide into the nav or the arriving card (round 2) */
  polar: () => { if (!CEN.hand) return null; const g = lgGeo(safeSt(ST)); return [g.cx, g.cy]; },
  circle(st, sub, c) { const n = c || lgNom(st), up = n.R * 1.035 + 3, down = st.wide ? up : Math.max(up, lgRest(st, n)[1] + youRad(st) + 1 - n.cy);
    return { cx: n.cx, cy: n.cy, R: n.R, up, down, kind: st.wide ? 'bagel' : 'bagel+dots', y0: st.y, y1: st.y + st.h }; },
  stagger(d, f) { return d.i < NB ? 100 + (d.i / NB) * 600 : 0; },
  enter() { LG.rx = LG.ry = null; LG.st = 'held'; LG.anc = true; LG.touched = false; LG.played = false; LG.xs.x = YOU.x; LG.ys.x = YOU.y; LG.xs.v = LG.ys.v = 0; lgSync(); say('letgo-out', ''); },
  tick(st, dt, el) { const g = lgGeo(st), sub = subOf();
    /* you follow the pointer, for the first time on the page (sub 1: still) */
    let tx = g.rest[0], ty = g.rest[1]; if (sub === 0 && PTR && (PTR.type === 'mouse' || LG.drag) && !inCTL(PTR.x, PTR.y)) { tx = cl(PTR.x, st.x + 8, st.x + st.w - 8); ty = cl(PTR.y, st.y + 8, st.y + st.h - 8); }
    /* center lab, round 2: when the box changes, the resting spot moves with the gliding group, and so do you (rigidly, the
       same offset from it): the spring is only for following the pointer, letting go and holding on, never for a box change */
    const atRest = tx === g.rest[0] && ty === g.rest[1]; if (atRest && LG.rx !== null) { LG.xs.x += g.rest[0] - LG.rx; LG.ys.x += g.rest[1] - LG.ry; } LG.rx = g.rest[0]; LG.ry = g.rest[1];
    YOU.free = true; YOU.a = Math.min(1, YOU.a + dt / 300); YOU.r = youRad(st); if (RM.matches) { YOU.x = g.rest[0]; YOU.y = g.rest[1]; } else { YOU.x = spr(LG.xs, tx, 120, 16); YOU.y = spr(LG.ys, ty, 120, 16); }
    /* scroll plays the story once if nobody touches anything */
    /* it lets go once the card has been at rest for 55% of its stay, never under reduced motion, and never once the reader has touched anything */
    if (PTR && el > 300) LG.touched = true;
    if (!RM.matches && !LG.touched && !LG.played && sub === 0) { const s = LG.step || (LG.step = document.querySelector('.step[data-scene="letgo"]')), c = s && s.querySelector('.card');
      if (c) { if (LG.cm === undefined) LG.cm = parseFloat(getComputedStyle(c).marginTop) || 0; const r = s.getBoundingClientRect(), T = parseFloat(c.style.top) || H * .6, q = (T - (r.top + LG.cm)) / Math.max(1, r.height - LG.cm - c.offsetHeight);
        if (q > .55 && LG.st === 'held' && el > 1600) { lgLet(true); LG.played = true; } } }
    if (sub > 0 && LG.st !== 'beside') { LG.st = 'beside'; lgSync(); } },
  drag(st, phase, x, y) { const d = DOTS[OTH];
    if (phase === 'start') { if (Math.hypot(x - d.x, y - d.y) > d.r + 22) return false; LG.drag = true; LG.moved = false; LG.was = LG.st === 'held'; LG.dx = x; LG.dy = y; if (!LG.was) lgHold(); return true; }
    if (phase === 'move') { if (Math.hypot(x - LG.dx, y - LG.dy) > 6) LG.moved = true; PTR = { x, y, type: 'drag' }; return; }
    if (phase === 'end') { LG.drag = false; LG.ign = performance.now() + 450; if (LG.moved || LG.was) lgLet(); } },
  tap(st, x, y) { if (performance.now() < LG.ign) return; const d = DOTS[OTH]; LG.touched = true; if (LG.st === 'held' || Math.hypot(x - d.x, y - d.y) < d.r + 22) lgToggle(); },
  layout(st, p, t, el) { const g = lgGeo(st), rot = RM.matches ? 0 : el / 1000 * .12, c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < NB; i++) { const [x, y, r, col] = eyeDot(i, g.cx, g.cy, g.R, 0, 0, 0, 1), dx = x - g.cx, dy = y - g.cy; put(i, g.cx + dx * c - dy * s, g.cy + dx * s + dy * c, r, col); }
    const [ox, oy] = lgOther(st, el); put(OTH, ox, oy, youRad(st), 'bit'); },
  under(st, a) { const g = lgGeo(st); eyeUnder(g.cx, g.cy, g.R, 0, 0, 0, 1, a, 1); },
  draw(st, a, t, p, el) { if (LG.st !== 'held') return; const d = DOTS[OTH], dist = Math.hypot(YOU.x - d.x, YOU.y - d.y), strain = cl((dist - 60) / 170), mx = (YOU.x + d.x) / 2, my = (YOU.y + d.y) / 2 + 26 * (1 - strain);
    ctx.globalAlpha = a; ctx.strokeStyle = C.onfield; ctx.lineWidth = 1.5 + strain * 1.5; ctx.beginPath(); ctx.moveTo(YOU.x, YOU.y); ctx.quadraticCurveTo(mx, my, d.x, d.y); ctx.stroke(); ctx.globalAlpha = 1; },
  over(st, a) { const g = lgGeo(st); othLook(LG.st === 'held' ? g.cx : YOU.x, LG.st === 'held' ? g.cy : YOU.y); othDraw(a); }, /* held, she looks at the hole; free, at you */
  hit(st, x, y) { const ph = pairHit(x, y), g = lgGeo(st);
    if (ph === 'oth') return { id: 'oth', at: [DOTS[OTH].x, DOTS[OTH].y, DOTS[OTH].r], keep: () => false, html: LG.st === 'held' ? '<b>Holding on</b>She pulls toward the hole but can\'t go anywhere. Tap her or press Let go.' : '<b>The other dot</b>You let go, and she found her way back. Tap her to hold on again.' };
    if (ph === 'you') return youHit('Following your pointer.');
    if (Math.hypot(x - g.cx, y - g.cy) < g.R + 4) return { id: 'bag', at: [g.cx, g.cy, g.R], keep: () => true, html: '<b>The bagel</b>Despair and defeat also have a gravitational pull.' };
    return null; }
});

/* =====================================================================
   here: the six tasks swirl back; press and hold and they go still; at 3 s the day closes round the two of you
   ===================================================================== */
const HOLD = { on: false, s: .6, t0: 0, last: 0, best: 0, n: 0, iv: 0, pend: 0, ring: 0, clk: 0 };
const holdBtn = document.getElementById('hold-btn');
/* a long press on the picture must not raise a text or image callout on iOS */
cv.style.webkitTouchCallout = 'none'; cv.style.userSelect = cv.style.webkitUserSelect = 'none';
const holdNow = () => HOLD.on ? (performance.now() - HOLD.t0) / 1000 : HOLD.last;
const fmtS = v => v.toFixed(1) + ' s';
function holdSync() { if (!holdBtn) return; holdBtn.setAttribute('aria-pressed', HOLD.on ? 'true' : 'false'); const t = RM.matches ? 'Stay here' : 'Hold to stay here'; /* one label each way; aria-pressed carries the state */ if (holdBtn.textContent !== t) holdBtn.textContent = t;
  if (HOLD.on) document.body.dataset.hold = '1'; else delete document.body.dataset.hold; }
const holdSay = t => say('hold-out', t);
function holdStart() { if (scene !== 'here' || HOLD.on) return; HOLD.on = true; HOLD.t0 = performance.now(); HOLD.n++; holdSync(); if (RM.matches) holdSay('Staying here.'); clearInterval(HOLD.iv); HOLD.iv = setInterval(kick, 100); kick(); }
function holdEnd() { clearTimeout(HOLD.pend); if (!HOLD.on) return; HOLD.last = holdNow(); HOLD.on = false; HOLD.best = Math.max(HOLD.best, HOLD.last); clearInterval(HOLD.iv); holdSync(); kick(); holdSay('You stayed ' + fmtS(HOLD.last) + '.'); }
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
cv.addEventListener('pointerdown', e => { if (scene !== 'here' || RM.matches) return; if (e.pointerType === 'mouse') { if (e.button === 0 && !inCTL(e.offsetX, e.offsetY)) holdStart(); } else { clearTimeout(HOLD.pend); HOLD.pend = setTimeout(holdStart, 160); } });
cv.addEventListener('pointercancel', holdEnd);
addEventListener('pointerup', () => { if (!RM.matches) holdEnd(); });
addEventListener('scroll', () => { clearTimeout(HOLD.pend); }, { passive: true });
function onField(fn) { const i = C.ink, m = C.muted; C.ink = C.onfield; C.muted = C.bit; try { fn(); } finally { C.ink = i; C.muted = m; } }
function hereNom(st) { const g = PULL.geo(st); return { cx: g.cx, cy: g.cy, R: Math.max(40, Math.min(g.R, Math.min(g.rx, g.ry) - 52)) }; }
const hereEye = st => liveGeo('here', hereNom(st));
/* the six tasks swirl round the eye wherever it is: their stage moves with it while it glides */
function hereSt(st) { const e = hereEye(st), dy = e.cy - (st.y + st.h / 2); return Math.abs(dy) < .01 ? st : Object.assign({}, st, { y: st.y + dy }); }
/* the readout: a sticker on the eye's lower rim with your hold time */
function holdPill(st, a) { const e = hereEye(st), h = holdNow(), t = HOLD.n || HOLD.on ? 'here for ' + fmtS(h) : RM.matches ? 'tap to stay here' : 'press and hold', fs = st.narrow && st.h < 320 ? 13 : st.narrow ? 14 : 15, f = FONT(fs, 600, 'mono'),
    w = tw(t, f) + 24, hh = fs + 14, x = e.cx - w / 2, y = e.cy + e.R - hh / 2 + 4; ctx.globalAlpha = a; ctx.fillStyle = C.card; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, hh, hh / 2); else ctx.rect(x, y, w, hh); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
  txt(t, e.cx, y + hh / 2 + fs * .36, { s: fs, w: 600, mono: 1, al: 'center', a, c: 'ink', halo: false });
}
/* after three seconds of holding, the ring of 144 slots closes around the eye */
function holdRing(st, a) { const k = HOLD.on ? seg(holdNow(), 3, 2.5) : subOf() > 0 ? 1 : 0; HOLD.ring = RM.matches ? (HOLD.on || subOf() > 0 ? 1 : 0) : HOLD.ring + (k - HOLD.ring) * (HOLD.on ? 1 : .04); const q = HOLD.ring; if (q < .01) return;
  const e = hereEye(st), R = e.R + 13, n = Math.round(N * q); ctx.globalAlpha = a * .9; ctx.fillStyle = C.bit; for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + i / N * TAU; ctx.beginPath(); ctx.arc(e.cx + Math.cos(an) * R, e.cy + Math.sin(an) * R, 1.8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
const HO = { xs: { x: 0, v: 0 }, ys: { x: 0, v: 0 } };
regB('here', { field: true, live: true, td: 1000, hand: true,
  polar: () => { const e = hereEye(safeSt(ST)); return [e.cx, e.cy]; },
  /* coming back from the end, the ring's dots fold into the eye (the story's own morph, not a glide): the hook says so */
  circle(st, sub, c) { const n = c || hereNom(st), ext = c && HOLD.ring > .01 ? n.R + 15 : n.R + 3, back = c && prev === 'end' && CEN.hand && CEN.c0 && EL < 1300, k = back ? ease(cl(EL / 1300)) : 1;
    return { cx: n.cx, cy: n.cy, R: n.R, pR: back ? lerp(CEN.c0.R2, n.R, k) : n.R, up: ext, down: ext, kind: back ? 'ring>eye' : 'eye', y0: st.y, y1: st.y + st.h }; },
  stagger(d, f) { return d.i === OTH ? 0 : f * STAG; },
  enter() { PULL.reset(0); HOLD.s = .6; HOLD.ring = 0; HOLD.n = 0; HOLD.last = HOLD.best = 0; HOLD.clk = 0; const d = DOTS[OTH]; HO.xs.x = d.x; HO.ys.x = d.y; HO.xs.v = HO.ys.v = 0; holdSync(); },
  leave() { holdEnd(); delete document.body.dataset.hold; },
  tick(st, dt, el) { const tgt = HOLD.on || subOf() > 0 ? 0 : .6; HOLD.s += (tgt - HOLD.s) * (1 - Math.exp(-dt / (HOLD.on ? 400 : 1700)));
    /* the swirl's own clock slows to a stop while you hold */
    HOLD.clk += dt * (RM.matches ? 0 : HOLD.s / .6); PULL.tick(hereSt(st), dt, HOLD.clk, HOLD.s * seg(el, 300, 700));
    const e = hereEye(st), dx = YOU.x - e.cx, dy = YOU.y - e.cy, m = Math.hypot(dx, dy) || 1, lim = e.R * .53 * .8, k = Math.min(1, lim / m) * .9; PUP.tick(dt, e.cx, e.cy, e.R, dx * k, dy * k); },
  tap() { if (RM.matches) holdToggle(); },
  layout(st, p, t, el, sub) { const e = hereEye(st); for (let i = 0; i < NB; i++) { const [x, y, r, c] = eyeDot(i, e.cx, e.cy, e.R, 1, PUP.ox, PUP.oy, 1); put(i, x, y, r, c); }
    /* the other stays close: a lag behind you while you are pulled, beside you when you stay */
    const tx = YOU.x + 15, ty = YOU.y - 4; put(OTH, RM.matches ? tx : spr(HO.xs, tx, 90, 13), RM.matches ? ty : spr(HO.ys, ty, 90, 13), youRad(st), 'bit'); },
  under(st, a) { const e = hereEye(st); eyeUnder(e.cx, e.cy, e.R, 1, PUP.ox, PUP.oy, 1, a, 1); },
  draw(st, a, t, p, el) { const ee = hereEye(st); eyeGlint(ee.cx, ee.cy, ee.R, 1, PUP.ox, PUP.oy, 1, a); holdRing(st, a); const still = 1 - HOLD.s / .6;
    onField(() => PULL.draw(hereSt(st), a * seg(el, 300, 500) * (1 - .8 * Math.max(still, HOLD.ring)), HOLD.clk)); },
  over(st, a) { othLook(YOU.x, YOU.y - 30); othDraw(a); holdPill(st, a); },
  hit(st, x, y) { if (HOLD.on) return null; const ph = pairHit(x, y); if (ph === 'you') return youHit('Getting pulled around. Press and hold to stay.'); if (ph === 'oth') return othHit();
    const d = PULL.hit(hereSt(st), x, y, HOLD.clk); if (d) return d; const e = hereEye(st);
    if (Math.hypot(x - e.cx, y - e.cy) < e.R) return { id: 'eye', at: [e.cx, e.cy, e.R], keep: () => true, html: '<b>The googly eye</b>It looks wherever your attention goes. Hold, and it settles on you.' };
    return null; }
});

/* =====================================================================
   end: the eye blinks once, then the 144 slots return to the hero drum; the two of you stay at the centre
   ===================================================================== */
const endBlink = el => RM.matches || el > 1e8 ? 1 : 1 - .95 * Math.sin(Math.PI * cl((el - 650) / 420));
const endM = el => RM.matches || el > 1e8 ? 1 : ease(cl((el - 1250) / 1700));
/* center lab, round 2: from here the eye is the same eye, so it does not cross-fade: the end draws it at full alpha from its
   first frame, over the here eye fading out underneath, and its pupil eases from where here left it to the middle as the dots
   travel (td 600). Only here's own things (pill, ring of slots, tasks) fade. */
const END = { fh: false, ox: 0, oy: 0 };
const endPup = el => { const k = END.fh && el < 1e8 ? 1 - ease(cl(el / 600)) : 0; return [END.ox * k, END.oy * k]; };
/* the last ring is the first ring (Aaron, round 9: they differed because each sized itself from its own stage, and the end
   cards are short, so the end ring came back up to half again as big, with fatter dots, and changed size between its two
   steps). It has the hero's radius, dot size and slow breathing; only on a screen where it would not fit does it shrink.
   Center lab: its center is per step, the middle of its own box (it was pinned to the hero's, so it sat high), and the
   eye it blinks out of sits there too. R = the eye's radius, R2 = the ring's; the engine glides both and the center. */
function endNom(st) { const k = steps.findIndex(s => s.dataset.scene === 'hero'), pad = st.wide ? 26 : 18, g = ringGeo(k >= 0 ? stageFor(k) : st, pad); /* the hero's ring already keeps clear of the rail */
  return { cx: g.cx, cy: st.y + st.h / 2, R: hereNom(st).R, R2: Math.max(40, Math.min(g.R, st.h / 2 - pad)) }; }
function endGeo(st) { const n = liveGeo('end', endNom(st)); return { eye: { cx: n.cx, cy: n.cy, R: n.R }, ring: { cx: n.cx, cy: n.cy, R: n.R2 } }; }
regB('end', { field: true, live: true, td: 600, dur: 3000, hand: true,
  enter(prev) { END.fh = prev === 'here'; END.ox = PUP.ox; END.oy = PUP.oy; },
  /* the hook's picture: the eye, then the ring it turns into (pR, the radius drawn; the target is the ring) */
  circle(st, sub, c) { const n = c || endNom(st), m = scene === 'end' ? endM(EL) : 1, ext = lerp(n.R + 3, n.R2 + ringDotR(n.R2, N) * 1.08 * 1.1, m);
    /* fading out after the scene changed, the end draws nothing of its own (its ring is dots, and they fold into the eye) */
    return { cx: n.cx, cy: n.cy, R: n.R, R2: n.R2, pR: c ? lerp(n.R, n.R2, m) : m > 0 ? n.R2 : n.R, fades: scene === 'end', up: ext, down: ext, kind: m <= 0 ? 'eye' : m >= 1 ? 'ring' : 'eye>ring', y0: st.y, y1: st.y + st.h }; },
  stagger() { return 0; },
  layout(st, p, t, el) { const G = endGeo(st), e = G.eye, g = G.ring, sy = endBlink(el), m = endM(el), rot = RM.matches ? 0 : el / 1000 * (TAU / 120), rr = ringDotR(g.R, N) * 1.08;
    for (let i = 0; i < NB; i++) { const [x0, y0, r0, c0] = eyeDot(i, e.cx, e.cy, e.R, 1, 0, 0, sy);
      if (i < N) { const [x1, y1] = ringXY(g, i, N, rot), a0 = Math.atan2(y0 - g.cy, x0 - g.cx), a1 = Math.atan2(y1 - g.cy, x1 - g.cx), da = ((a1 - a0 + Math.PI * 3) % TAU) - Math.PI, an = a0 + da * m, wob = RM.matches ? 0 : Math.sin(el / 900 + i * .45) * g.R * .008 * cl(g.R / 320, .3, 1), rad = lerp(Math.hypot(x0 - g.cx, y0 - g.cy), g.R + wob, m);
        put(i, g.cx + Math.cos(an) * rad, g.cy + Math.sin(an) * rad, lerp(r0, rr, m), mixRGB(c0, RGB.bit, m)); }
      else if (m < .6) put(i, x0, y0, r0 * (1 - m / .6), c0); }
    const r0 = youRad(st), px = lerp(e.cx, g.cx, m), py = lerp(e.cy, g.cy, m); /* in the eye while it blinks, then up with the ring */
    you(px - 9, py, r0); put(OTH, px + 9, py, r0, 'bit'); },
  under(st, a, t, p, el) { const e = endGeo(st).eye, m = endM(el), [ox, oy] = endPup(el); if (m >= 1) return; eyeUnder(e.cx, e.cy, e.R, 1, ox, oy, endBlink(el), END.fh && el < 1e8 ? 1 : a, 1 - cl(m / .7)); },
  draw(st, a, t, p, el) { const e = endGeo(st).eye, m = endM(el), [ox, oy] = endPup(el); if (m < .5) eyeGlint(e.cx, e.cy, e.R, 1, ox, oy, endBlink(el), (END.fh && el < 1e8 ? 1 : a) * (1 - m / .5)); },
  over(st, a) { othLook(YOU.x, YOU.y); othDraw(a); },
  hit(st, x, y) { if (endM(EL) < .9) return null; const ph = pairHit(x, y); if (ph === 'you') return youHit('Still here.'); if (ph === 'oth') return { id: 'oth', at: [DOTS[OTH].x, DOTS[OTH].y, DOTS[OTH].r], keep: () => false, html: '<b>The other dot</b>Still here too.' };
    const i = nearDot(x, y, d => d.i < N); if (i < 0) return null; const h = slotHTML(i); return h ? { id: 'e' + i, dot: i, html: h } : null; }
});
}
