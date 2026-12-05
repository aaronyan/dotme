/* Shared by check.js and the image scripts: load the solver, lay the islands out the way the page does. */
const fs = require('fs'), path = require('path');
require(path.join(__dirname, '..', 'sim.js'));
const tpl = fs.readFileSync('/home/claude/pkg/aaron-site/src/home/index.tpl.html', 'utf8');
const MAP = JSON.parse(tpl.match(/class="isles-data">(.*?)<\/script>/s)[1]);
const NAMES = ['Niihau', 'Kauai', 'Oahu', 'Molokai', 'Lanai', 'Kahoolawe', 'Maui', 'Hawaii'];
const SIZES = { desktop: [500, 486, 26], phone: [358, 215, 20], band: [944, 410, 26] };
function inside(p, x, y) {
  let ins = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const x1 = p[j], y1 = p[j + 1], x2 = p[i], y2 = p[i + 1];
    if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) ins = !ins;
  }
  return ins;
}
/* the same fit as the page script: the biggest map that fits the box, a little above the middle */
function layout(W, H) {
  const s = Math.min(0.128, (W - 30) / MAP.w, (H - 64) / MAP.h);
  const ox = (W - MAP.w * s) / 2, oy = Math.max(30, (H - MAP.h * s) * 0.42);
  const islands = MAP.isles.map(r => { const p = new Float32Array(r.length); for (let i = 0; i < r.length; i += 2) { p[i] = ox + r[i] * s; p[i + 1] = oy + r[i + 1] * s; } return { p, peak: 0 }; });
  for (const pk of MAP.peaks) islands.forEach(I => { if (inside(I.p, ox + pk[0] * s, oy + pk[1] * s)) I.peak = Math.max(I.peak, pk[2]); });
  return { s, ox, oy, islands };
}
function make(size, extra) {
  const [W, H, speed] = SIZES[size] || size, L = layout(W, H);
  const sim = IslesFlow.create(Object.assign({ width: W, height: H, islands: L.islands, windDeg: 17, speed }, extra || {}));
  return { sim, W, H, L };
}
module.exports = { MAP, NAMES, SIZES, layout, make, inside };
/* wind frame for a layout: for each island its centre, its width across the wind (D) and a point `k` D downwind */
function frame(L, deg) {
  const a = (deg === undefined ? 17 : deg) * Math.PI / 180, wx = -Math.cos(a), wy = Math.sin(a), nx = Math.sin(a), ny = Math.cos(a);
  return L.islands.map(I => {
    let lo = 1e9, hi = -1e9, l2 = 1e9, h2 = -1e9;
    for (let i = 0; i < I.p.length; i += 2) { const v = I.p[i] * nx + I.p[i + 1] * ny, u = I.p[i] * wx + I.p[i + 1] * wy; lo = Math.min(lo, v); hi = Math.max(hi, v); l2 = Math.min(l2, u); h2 = Math.max(h2, u); }
    const cu = (l2 + h2) / 2, cv = (lo + hi) / 2, D = hi - lo, len = h2 - l2;
    const at = (du, dv) => [(cu + du) * wx + (cv + dv) * nx, (cu + du) * wy + (cv + dv) * ny];
    return { D, len, lee: h2 - cu, at, wx, wy, nx, ny };
  });
}
/* amplitude and period of a signal from its upward crossings of the mean. Since round 2 a crossing only counts once
   the signal has been a third of its rms below the mean and then gets a third above it, so a double hump in one
   swing (the probe sees two eddies pass) is not read as two short periods. */
function wave(sig, dt) {
  const n = sig.length; let m = 0; for (const v of sig) m += v; m /= n;
  let rms = 0; for (const v of sig) rms += (v - m) * (v - m); rms = Math.sqrt(rms / n);
  let lo = 1e9, hi = -1e9, armed = false, last = -1; const ups = [], h = rms / 3;
  for (let i = 1; i < n; i++) {
    lo = Math.min(lo, sig[i]); hi = Math.max(hi, sig[i]);
    if (sig[i - 1] < m && sig[i] >= m) last = i - 1 + (m - sig[i - 1]) / (sig[i] - sig[i - 1]);
    if (sig[i] < m - h) armed = true; else if (armed && sig[i] > m + h && last >= 0) { ups.push(last); armed = false; }
  }
  const per = []; for (let i = 1; i < ups.length; i++) per.push((ups[i] - ups[i - 1]) * dt);
  const mean = per.reduce((a, b) => a + b, 0) / (per.length || 1), sd = Math.sqrt(per.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (per.length || 1));
  return { mean: m, amp: (hi - lo) / 2, rms, period: mean, sd, cycles: per.length, ups };
}
module.exports.frame = frame; module.exports.wave = wave;
