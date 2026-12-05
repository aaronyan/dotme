/* node flow.js --cell 25 --re 180 --wind 22 --steps 30000 --tag A : run the flow, save vorticity pictures and the final state */
const fs = require('fs'), PNG = require('./png.js'), C = require('./common.js');
const cell = C.arg('cell', 25), re = C.arg('re', 180), wind = C.arg('wind', 22), steps = C.arg('steps', 30000), tag = C.arg('tag', 'A'), every = C.arg('every', 2000);
const wdeg = C.arg('wdeg', 3), tdir = C.arg('tdir', 700), tspd = C.arg('tspd', 1100);
const gust = C.arg('gust', 0), tgust = C.arg('tgust', 300);
const sim = C.make({ cell, re, windDeg: wind, wanderDeg: wdeg, tDirSteps: tdir, tSpdSteps: tspd, gust, tGust: tgust });
sim.warm(1e9);
fs.mkdirSync('out', { recursive: true });
console.log('grid', sim.grid, 'info', JSON.stringify(sim.info).slice(0, 200));
let t0 = Date.now();
for (let s = 0; s < steps; s += 100) {
  sim.step(100);
  if ((s + 100) % every === 0) {
    const t = PNG.tile(sim, 'vort', 2, C.D.x1 - C.D.x0, C.D.y1 - C.D.y0); PNG.write(`out/${tag}-vort-${s + 100}.png`, t.w, t.h, t.rgb);
    const st = sim.stats(); console.log(s + 100, ((Date.now() - t0) / (s + 100)).toFixed(2), 'ms/step', st.maxU.toFixed(3), st.minRho.toFixed(3), st.maxRho.toFixed(3), st.nan);
  }
}
const d = sim.dump();
fs.writeFileSync(`out/${tag}-state.bin`, Buffer.concat([...d.f, d.ux, d.uy]));
fs.writeFileSync(`out/${tag}-state.json`, JSON.stringify({ cell, re, wind, wdeg, tdir, tspd, gust, tgust, time: d.time, steps }));
