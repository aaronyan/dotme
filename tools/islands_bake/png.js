/* A tiny PNG writer and a few field painters, for looking at the solver from node. */
const zlib = require('zlib'), fs = require('fs');
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = crcT[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4); data.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + data.length)), 8 + data.length); return b; }
function write(file, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
/* paint one field of a sim into an RGB tile, z pixels per cell. kind: vort | speed | mask */
function tile(sim, kind, z, W, H) {
  const g = sim.grid, nx = g.nx, ny = g.ny, w = nx * z, h = ny * z, out = new Uint8Array(w * h * 3);
  const solid = sim.field('solid'), ux = sim.field('ux'), uy = sim.field('uy'), nu = sim.field('drive'), vo = kind === 'vort' ? sim.field('vort') : null;
  const half = g.cell / sim.cell, u0 = half > 1 ? 0.13 : sim.uInf / sim.cell;   // the warm-up grid runs at 0.13
  
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; let r, gr, b;
    if (solid[k]) { r = 60; gr = 110; b = 70; }
    else if (kind === 'vort') { const v = Math.max(-1, Math.min(1, vo[k] / (u0 * 0.35) * half)); r = 255 * (1 - Math.max(0, -v)); b = 255 * (1 - Math.max(0, v)); gr = 255 * (1 - Math.abs(v)); }
    else if (kind === 'speed') { const s = Math.hypot(ux[k], uy[k]) / u0; const t = Math.min(1, s / 1.8); r = 255 * Math.min(1, 2 * t); gr = 255 * Math.min(1, 2 * t) * (1 - Math.max(0, 2 * t - 1)); b = 255 * (1 - t) * 0.6 + 40; if (s < 0.4) { r = 20; gr = 20; b = 90 + 300 * s; } }
    else { const t = Math.min(1, nu[k] / 0.03 / (half > 1 ? 2.6 : 1)); r = 235; gr = 235 - 110 * t; b = 235 - 190 * t; }
    for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) { const p = ((j * z + y) * w + i * z + x) * 3; out[p] = r; out[p + 1] = gr; out[p + 2] = b; }
  }
  /* the edge of the picture box, in grey */
  const x0 = Math.round(g.padL / g.cell * z), y0 = Math.round(g.padT / g.cell * z), x1 = Math.min(w - 1, Math.round((g.padL + W) / g.cell * z)), y1 = Math.min(h - 1, Math.round((g.padT + H) / g.cell * z));
  const dot = (x, y) => { const p = (y * w + x) * 3; out[p] = out[p + 1] = out[p + 2] = 120; };
  for (let x = x0; x <= x1; x++) { dot(x, y0); dot(x, y1); } for (let y = y0; y <= y1; y++) { dot(x0, y); dot(x1, y); }
  return { w, h, rgb: out };
}
/* lay tiles out in a grid with a white gutter */
function sheet(tiles, cols) {
  const tw = tiles[0].w, th = tiles[0].h, rows = Math.ceil(tiles.length / cols), gap = 6, w = cols * tw + (cols + 1) * gap, h = rows * th + (rows + 1) * gap;
  const out = new Uint8Array(w * h * 3).fill(255);
  tiles.forEach((t, q) => { const ox = gap + (q % cols) * (tw + gap), oy = gap + Math.floor(q / cols) * (th + gap);
    for (let y = 0; y < th; y++) out.set(t.rgb.subarray(y * tw * 3, (y + 1) * tw * 3), ((oy + y) * w + ox) * 3); });
  return { w, h, rgb: out };
}
/* Smoke wires: tracers let go from fixed points upwind, one stream every `across` px, carried by the flow.
   Since round 2 each stream is a chain, kept continuous the way the page keeps it: where two neighbours drift more than
   1.5 spacings apart a mark goes in between them, where they come closer than half a spacing one goes; a gap over
   6 spacings (or across land) is left as a break. Marks leave at the box edge or at 75 s of age (sooner when the count nears `cap`).
   streaks() returns an object; run(n) advances the sim n steps with the tracers; paint(z) draws the box at z px per CSS px. */
function streaks(sim, W, H, across, along, cap) {
  const a = 17 * Math.PI / 180, wx = -Math.cos(a), wy = Math.sin(a), nx = wy, ny = -wx, o = [0, 0], span = W + H, oldest = 75 * sim.stepsPerSec; let old = oldest;
  const em = []; let count = 0, tick = 0; cap = cap || 3000;
  for (let j = Math.floor(-span / across); j * across < span; j++) {
    /* where this stream's straight line enters the box grown by 12 px */
    let best = null;
    for (let u = -span; u < span; u += 2) { const x = W + u * wx + j * across * nx, y = u * wy + j * across * ny; if (x > -12 && x < W + 12 && y > -12 && y < H + 12) { best = [x, y]; break; } }
    if (best) em.push({ x: best[0], y: best[1], kind: j & 1, t: (j * 7919 % 100) / 100, pts: [] });
  }
  const every = along / sim.uInf, g = sim.grid, solid = sim.field('solid');
  const wet = (x, y) => { const i = Math.floor((x + g.padL) / g.cell), j = Math.floor((y + g.padT) / g.cell); return !solid[j * g.nx + i]; };
  function run(n) {
    for (let s = 0; s < n; s += 2) {
      sim.step(2); tick += 2; old = count > 0.95 * cap ? old * 0.998 : Math.min(oldest, old * 1.001);   // near the cap the oldest marks retire first
      for (const e of em) {
        const P = e.pts;
        for (let i = P.length - 1; i >= 0; i--) {
          const p = P[i]; sim.sample(p.x, p.y, o); sim.sample(p.x + o[0], p.y + o[1], o); p.x += 2 * o[0]; p.y += 2 * o[1];
          if (p.x < -14 || p.x > W + 14 || p.y < -14 || p.y > H + 14 || tick - p.born > old) { P.splice(i, 1); count--; }
        }
        e.t += 2 / every; if (e.t >= 1) { e.t -= 1; P.push({ x: e.x, y: e.y, born: tick }); count++; }
        if (tick % 4) continue;
        for (let i = P.length - 1; i > 0; i--) {
          const p = P[i], q = P[i - 1], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d > 1.5 * along && d < 6 * along && count < cap && wet((p.x + q.x) / 2, (p.y + q.y) / 2)) { P.splice(i, 0, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, born: Math.max(p.born, q.born) }); count++; }
          else if (d < 0.5 * along && i > 1) { P.splice(i - 1, 1); count--; }
        }
      }
    }
  }
  function paint(z) {
    const w = Math.round(W * z), h = Math.round(H * z), out = new Uint8Array(w * h * 3).fill(250);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!wet(x / z, y / z)) { const p = (y * w + x) * 3; out[p] = 150; out[p + 1] = 190; out[p + 2] = 150; }
    for (const e of em) for (const pt of e.pts) {
      const cx = Math.round(pt.x * z), cy = Math.round(pt.y * z), r = e.kind ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (e.kind && dx * dx + dy * dy > 4) continue;
        const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const p = (y * w + x) * 3; out[p] = e.kind ? 40 : 110; out[p + 1] = e.kind ? 90 : 110; out[p + 2] = e.kind ? 160 : 110;
      }
    }
    return { w, h, rgb: out };
  }
  return { run, paint, count: () => count };
}
module.exports = { write, tile, sheet, streaks };
