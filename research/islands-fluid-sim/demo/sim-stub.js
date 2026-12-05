/* sim-stub.js: a stand in for sim.js with the same API and an analytic flow, so the picture can be built and
   tested before the real solver lands. Load it with ?sim=stub. It defines window.IslesFlowStub only, never
   IslesFlow, so it can sit next to sim.js on the page.
   The flow: uniform trade wind, plus the textbook bend around a cylinder for each island (sized by how tall the
   island is), plus a fake wake behind the tall ones that slows the water and wobbles slowly from side to side.
   Land is zero. Nothing here is physics; it only has to look plausible and keep the same units as sim.js. */
(function () {
  'use strict';
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const x1 = p[j], y1 = p[j + 1], x2 = p[i], y2 = p[i + 1];
      if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) ins = !ins;
    }
    return ins;
  }

  function create(o) {
    const W = o.width, H = o.height, wind = (o.windDeg == null ? 17 : o.windDeg) * Math.PI / 180;
    const nvis = W >= 400 ? 15000 : 9000;
    const c = Math.max(1, Math.round(Math.sqrt(W * H / nvis) * 4) / 4);
    const PL = 30, PT = 20, PR = 40, PB = 30;
    const nx = Math.ceil(W / c) + PL + PR, ny = Math.ceil(H / c) + PT + PB, padL = PL * c, padT = PT * c;
    const U = 0.1 * c, stepsPerSec = (o.speed || 26) / U;
    const ex = -Math.cos(wind), ey = Math.sin(wind);          // downwind unit vector, screen coordinates
    /* each island as a rock: centre, radius, how tall (0..1) */
    const rocks = o.islands.map(I => {
      const p = I.p; let a = 1e9, b = 1e9, cc = -1e9, d = -1e9, sx = 0, sy = 0;
      for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); cc = Math.max(cc, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); sx += p[i]; sy += p[i + 1]; }
      const h = Math.max(0, Math.min(1, (I.peak - 1000) / 1200));
      return { x: sx / (p.length / 2), y: sy / (p.length / 2), r: Math.sqrt((cc - a) * (d - b)) * 0.5, h, p };
    });
    /* steady part on the grid: wind plus a doublet per island, zero on land */
    const N = nx * ny, ux = new Float32Array(N), uy = new Float32Array(N), solid = new Uint8Array(N);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) * c - padL, y = (j + 0.5) * c - padT, q = j * nx + i;
      let land = false;
      for (const R of rocks) if (Math.abs(x - R.x) < R.r * 2.5 && Math.abs(y - R.y) < R.r * 2.5 && inPoly(R.p, x, y)) { land = true; break; }
      if (land) { solid[q] = 1; continue; }
      let u = U * ex, v = U * ey;
      for (const R of rocks) {
        const a = R.r * (0.55 + 0.35 * R.h), dx = x - R.x, dy = y - R.y;
        const al = dx * ex + dy * ey, cr = -dx * ey + dy * ex, r2 = Math.max(al * al + cr * cr, a * a);
        const c2 = (al * al - cr * cr) / r2, s2 = 2 * al * cr / r2, f = U * a * a / r2;
        const pu = -f * c2, pv = -f * s2;                       // perturbation in the wind frame
        u += pu * ex - pv * ey; v += pu * ey + pv * ex;
      }
      ux[q] = u; uy[q] = v;
    }
    const rock = { x: 0, y: 0, vx: 0, vy: 0, r: 1, k: 0 };
    const S = {
      cell: c, stepsPerSec, uInf: U, time: 0,
      grid: { nx, ny, padL, padT, cell: c },
      warm(budget) { const s = Math.min(300, 2100 - S._w); S._w += s; S.time += s; return { done: S._w >= 2100, steps: s }; },
      _w: 0,
      step(n) { S.time += n; },
      reset() { S.time = 2100; },
      push(x, y, vx, vy, r, k) { rock.x = x; rock.y = y; rock.vx = vx; rock.vy = vy; rock.r = r; rock.k = k; },
      sample(x, y, out) {
        const fx = (x + padL) / c - 0.5, fy = (y + padT) / c - 0.5;
        if (fx < 0 || fy < 0 || fx >= nx - 1 || fy >= ny - 1) { out[0] = U * ex; out[1] = U * ey; return out; }
        const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, q = j * nx + i;
        const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        let u = ux[q] * w00 + ux[q + 1] * w10 + ux[q + nx] * w01 + ux[q + nx + 1] * w11;
        let v = uy[q] * w00 + uy[q + 1] * w10 + uy[q + nx] * w01 + uy[q + nx + 1] * w11;
        const wet = 1 - (solid[q] * w00 + solid[q + 1] * w10 + solid[q + nx] * w01 + solid[q + nx + 1] * w11);
        if (wet <= 0) { out[0] = out[1] = 0; return out; }
        /* the fake wakes: slower water behind tall islands, swaying slowly across the wind */
        const t = S.time / stepsPerSec;
        for (let k = 0; k < rocks.length; k++) {
          const R = rocks[k]; if (R.h < 0.4) continue;
          const dx = x - R.x, dy = y - R.y, al = dx * ex + dy * ey;
          if (al < R.r * 0.3) continue;
          const cr = -dx * ey + dy * ex, g = Math.exp(-(cr * cr) / (R.r * R.r * 0.8)), env = Math.exp(-al / (R.r * 4 * R.h));
          const slow = 0.75 * R.h * g * env, sway = U * 0.6 * R.h * g * Math.min(1, al / R.r) * env * Math.sin(al / (R.r * 1.1) - t * 0.6 + k);
          u = u * (1 - slow) - sway * ey; v = v * (1 - slow) + sway * ex;
        }
        if (rock.k > 0) {
          const dx = x - rock.x, dy = y - rock.y, w = Math.min(1, rock.k * 4) * Math.exp(-(dx * dx + dy * dy) / (rock.r * rock.r));
          u += (rock.vx - u) * w; v += (rock.vy - v) * w;
        }
        out[0] = u * wet; out[1] = v * wet; return out;
      },
      field(name) { return name === 'ux' ? ux : name === 'uy' ? uy : name === 'solid' ? solid : null; },
      stats() { return { maxU: U * 2, minRho: 1, maxRho: 1, nan: false }; }
    };
    return S;
  }
  window.IslesFlowStub = { create };
})();
